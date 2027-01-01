<?php
// Booboink Universal Edition · micv389 · v2.4.0 — Fork von SlimeCodex/Booboink (MIT)
// Zero-database global counter & 24-hour country race backend (UTC daily reset).
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Requested-With');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

const DATA_FILE = __DIR__ . '/race_data.json';
const MAX_BOINKS_PER_REQ = 45;
const MAX_JIGGLES_PER_REQ = 90;
const RATE_WINDOW_SEC = 10;
const RATE_MAX_BOINKS = 160;
const RATE_MAX_JIGGLES = 320;

function sanitize_cc(?string $raw): string {
    if (!$raw) return '';
    $cc = strtoupper(trim($raw));
    if (preg_match('/^[A-Z]{2}$/', $cc) && $cc !== 'XX' && $cc !== 'T1') {
        return $cc;
    }
    return '';
}

function detect_country(?string $clientHint = null): string {
    $serverHeaders = [
        'HTTP_CF_IPCOUNTRY',
        'HTTP_X_COUNTRY_CODE',
        'GEOIP_COUNTRY_CODE',
        'HTTP_X_VERCEL_IP_COUNTRY',
        'HTTP_X_APPENGINE_COUNTRY',
        'HTTP_FASTLY_CLIENT_COUNTRY',
    ];
    foreach ($serverHeaders as $h) {
        $cc = sanitize_cc($_SERVER[$h] ?? null);
        if ($cc !== '') return $cc;
    }
    $hint = sanitize_cc($clientHint);
    if ($hint !== '') return $hint;

    $lang = (string)($_SERVER['HTTP_ACCEPT_LANGUAGE'] ?? '');
    if (preg_match('/[a-z]{2,3}[-_]([A-Z]{2})/i', $lang, $m)) {
        $cc = sanitize_cc($m[1]);
        if ($cc !== '') return $cc;
    }
    if (preg_match('/^([a-z]{2})\b/i', $lang, $m)) {
        $map = [
            'de' => 'DE', 'en' => 'US', 'fr' => 'FR', 'es' => 'ES',
            'it' => 'IT', 'nl' => 'NL', 'pl' => 'PL', 'pt' => 'BR',
            'ja' => 'JP', 'ko' => 'KR', 'zh' => 'CN', 'tr' => 'TR',
            'ru' => 'RU', 'sv' => 'SE', 'no' => 'NO', 'da' => 'DK',
            'fi' => 'FI', 'cs' => 'CZ', 'uk' => 'UA', 'id' => 'ID',
        ];
        $k = strtolower($m[1]);
        if (isset($map[$k])) return $map[$k];
    }
    return 'DE';
}

function utc_day_info(): array {
    $now = time();
    $day = gmdate('Y-m-d', $now);
    $nextMidnight = gmmktime(0, 0, 0, (int)gmdate('n', $now), (int)gmdate('j', $now) + 1, (int)gmdate('Y', $now));
    return [$day, max(0, $nextMidnight - $now), $now];
}

function default_store(string $day): array {
    return [
        'boinks' => 0,
        'jiggles' => 0,
        'day' => $day,
        'countries' => [],
        'rates' => [],
    ];
}

function build_response(array $store, string $myCountry, int $resetIn, int $now): array {
    $rawCountries = is_array($store['countries'] ?? null) ? $store['countries'] : [];
    arsort($rawCountries, SORT_NUMERIC);
    $ranked = [];
    $rank = 1;
    foreach ($rawCountries as $cc => $score) {
        $s = (int)$score;
        if ($s <= 0) continue;
        $ranked[] = [
            'code' => (string)$cc,
            'score' => $s,
            'rank' => $rank++,
        ];
    }
    return [
        'ok' => true,
        'boinks' => (int)($store['boinks'] ?? 0),
        'jiggles' => (int)($store['jiggles'] ?? 0),
        'day' => (string)($store['day'] ?? gmdate('Y-m-d', $now)),
        'reset_in' => $resetIn,
        'server_ts' => $now,
        'country' => $myCountry,
        'countries' => $ranked,
        'total_countries' => count($ranked),
    ];
}

[$today, $resetIn, $now] = utc_day_info();
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

$body = [];
if ($method === 'POST') {
    $raw = file_get_contents('php://input');
    if (is_string($raw) && $raw !== '') {
        $decoded = json_decode($raw, true);
        if (is_array($decoded)) $body = $decoded;
    }
}

$clientHint = is_string($body['country'] ?? null)
    ? $body['country']
    : (is_string($_GET['country'] ?? null) ? $_GET['country'] : null);
$myCountry = detect_country($clientHint);

$fp = @fopen(DATA_FILE, 'c+');
if ($fp === false) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Cannot open race_data.json for writing']);
    exit;
}

if (!flock($fp, LOCK_EX)) {
    fclose($fp);
    http_response_code(503);
    echo json_encode(['ok' => false, 'error' => 'Lock timeout']);
    exit;
}

$rawJson = stream_get_contents($fp);
$store = is_string($rawJson) && $rawJson !== '' ? json_decode($rawJson, true) : null;
if (!is_array($store)) {
    $store = default_store($today);
}

$dirty = false;
if (($store['day'] ?? '') !== $today) {
    $store['day'] = $today;
    $store['countries'] = [];
    $store['rates'] = [];
    $dirty = true;
}
if (!isset($store['countries']) || !is_array($store['countries'])) {
    $store['countries'] = [];
}
if (!isset($store['rates']) || !is_array($store['rates'])) {
    $store['rates'] = [];
}

if ($method === 'POST') {
    $addB = max(0, min(MAX_BOINKS_PER_REQ, (int)($body['boinks'] ?? 0)));
    $addJ = max(0, min(MAX_JIGGLES_PER_REQ, (int)($body['jiggles'] ?? 0)));

    if ($addB > 0 || $addJ > 0) {
        $ipKey = substr(hash('sha256', (string)($_SERVER['REMOTE_ADDR'] ?? 'anon') . '|' . $today), 0, 16);
        foreach ($store['rates'] as $k => $entry) {
            if (($now - (int)($entry['t'] ?? 0)) > RATE_WINDOW_SEC * 3) {
                unset($store['rates'][$k]);
            }
        }
        $rate = $store['rates'][$ipKey] ?? ['t' => $now, 'b' => 0, 'j' => 0];
        if (($now - (int)$rate['t']) >= RATE_WINDOW_SEC) {
            $rate = ['t' => $now, 'b' => 0, 'j' => 0];
        }
        $allowB = max(0, min($addB, RATE_MAX_BOINKS - (int)$rate['b']));
        $allowJ = max(0, min($addJ, RATE_MAX_JIGGLES - (int)$rate['j']));

        if ($allowB > 0 || $allowJ > 0) {
            $rate['b'] = (int)$rate['b'] + $allowB;
            $rate['j'] = (int)$rate['j'] + $allowJ;
            $store['rates'][$ipKey] = $rate;

            $store['boinks'] = (int)($store['boinks'] ?? 0) + $allowB;
            $store['jiggles'] = (int)($store['jiggles'] ?? 0) + $allowJ;
            $points = $allowB + $allowJ;
            $store['countries'][$myCountry] = (int)($store['countries'][$myCountry] ?? 0) + $points;
            $dirty = true;
        }
    }
}

if ($dirty || !file_exists(DATA_FILE) || filesize(DATA_FILE) === 0) {
    rewind($fp);
    ftruncate($fp, 0);
    fwrite($fp, json_encode($store, JSON_UNESCAPED_SLASHES));
    fflush($fp);
}

flock($fp, LOCK_UN);
fclose($fp);

echo json_encode(build_response($store, $myCountry, $resetIn, $now), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
