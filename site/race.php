<?php
// Booboink Universal Edition · micv389 · v2.7.6 — Fork von SlimeCodex/Booboink (MIT)
// High-concurrency global counter & 24-hour country race backend:
// - Automatic SQLite WAL mode (zero config, hundreds of parallel readers + safe atomic writes, auto-migrates race_data.json)
// - Hardened atomic JSON fallback (.tmp + rename, separate lock/rates files, 2s lock-free public snapshot cache)
// - ETag + 304 Not Modified (If-None-Match header & ?etag= query param) + CORS preflight caching + flood protection.
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-cache, must-revalidate');
header('Vary: Accept-Encoding');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Requested-With, If-None-Match');
header('Access-Control-Expose-Headers: ETag, Retry-After');
header('Access-Control-Max-Age: 86400');

$method = strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET'));
if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

const SQLITE_FILE = __DIR__ . '/race.sqlite';
const DATA_FILE = __DIR__ . '/race_data.json';
const RATES_FILE = __DIR__ . '/race_rates.json';
const PUBLIC_CACHE_FILE = __DIR__ . '/race_public.json';
const LOCK_FILE = __DIR__ . '/race.lock';

const PUBLIC_CACHE_TTL = 2;
const MAX_BOINKS_PER_REQ = 80;
const MAX_JIGGLES_PER_REQ = 160;
const RATE_WINDOW_SEC = 10;
const RATE_MAX_BOINKS = 180;
const RATE_MAX_JIGGLES = 360;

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

function get_client_etag(): string {
    $raw = (string)($_SERVER['HTTP_IF_NONE_MATCH'] ?? '');
    if ($raw === '' && function_exists('getallheaders')) {
        $hdrs = getallheaders();
        if (is_array($hdrs)) {
            foreach ($hdrs as $k => $v) {
                if (strtolower((string)$k) === 'if-none-match') {
                    $raw = (string)$v;
                    break;
                }
            }
        }
    }
    if ($raw === '' && isset($_GET['etag']) && is_string($_GET['etag'])) {
        $raw = (string)$_GET['etag'];
    }
    return trim($raw);
}

function make_etag(string $day, int $rev, string $country): string {
    return 'W/"' . $day . '-' . $rev . '-' . $country . '"';
}

function etag_matches(string $clientEtag, string $serverEtag): bool {
    if ($clientEtag === '') return false;
    $norm = static function (string $s): string {
        $s = trim($s);
        if (stripos($s, 'W/') === 0) $s = substr($s, 2);
        return trim($s, " \t\n\r\0\x0B\"");
    };
    $target = $norm($serverEtag);
    foreach (explode(',', $clientEtag) as $part) {
        if ($norm($part) === $target) return true;
    }
    return false;
}

function build_ranked_countries(array $rawCountries): array {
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
    return $ranked;
}

function send_json_response(array $payload, string $etag, int $status = 200): void {
    header('ETag: ' . $etag);
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function send_not_modified(string $etag): void {
    header('ETag: ' . $etag);
    http_response_code(304);
    exit;
}

function atomic_write_json(string $path, array $data): bool {
    $json = json_encode($data, JSON_UNESCAPED_SLASHES);
    if (!is_string($json)) return false;
    $tmp = $path . '.' . getmypid() . '.' . mt_rand(1000, 9999) . '.tmp';
    $written = @file_put_contents($tmp, $json, LOCK_EX);
    if ($written === false) {
        @unlink($tmp);
        return false;
    }
    if (!@rename($tmp, $path)) {
        @unlink($tmp);
        return false;
    }
    return true;
}

function read_json_file(string $path): ?array {
    if (!is_file($path)) return null;
    $raw = @file_get_contents($path);
    if (!is_string($raw) || $raw === '') return null;
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : null;
}

function client_ip_hash(string $today): string {
    return substr(hash('sha256', (string)($_SERVER['REMOTE_ADDR'] ?? 'anon') . '|' . $today), 0, 16);
}

// ============================================================
// ENGINE A: SQLite WAL Mode (lock-free parallel reads + safe atomic writes)
// ============================================================
function handle_with_sqlite(string $method, array $body, string $myCountry, string $today, int $resetIn, int $now, string $clientEtag): void {
    $pdo = new PDO('sqlite:' . SQLITE_FILE, null, null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_TIMEOUT => 5,
    ]);
    $pdo->exec('PRAGMA journal_mode = WAL;');
    $pdo->exec('PRAGMA synchronous = NORMAL;');
    $pdo->exec('PRAGMA busy_timeout = 4000;');
    $pdo->exec('PRAGMA temp_store = MEMORY;');

    // Initialize schema once
    $hasTotals = $pdo->query("SELECT name FROM sqlite_master WHERE type='table' AND name='totals'")->fetchColumn();
    if (!$hasTotals) {
        $pdo->exec('
            CREATE TABLE IF NOT EXISTS totals (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                boinks INTEGER NOT NULL DEFAULT 0,
                jiggles INTEGER NOT NULL DEFAULT 0,
                day TEXT NOT NULL,
                rev INTEGER NOT NULL DEFAULT 1
            );
            CREATE TABLE IF NOT EXISTS countries (
                day TEXT NOT NULL,
                code TEXT NOT NULL,
                score INTEGER NOT NULL DEFAULT 0,
                PRIMARY KEY (day, code)
            );
            CREATE TABLE IF NOT EXISTS rates (
                ip_key TEXT PRIMARY KEY,
                win_ts INTEGER NOT NULL,
                b INTEGER NOT NULL DEFAULT 0,
                j INTEGER NOT NULL DEFAULT 0
            );
        ');
    }

    // Ensure singleton totals row exists (seamlessly migrating legacy race_data.json if present!)
    $row = $pdo->query('SELECT boinks, jiggles, day, rev FROM totals WHERE id = 1')->fetch();
    if (!$row) {
        $pdo->beginTransaction();
        try {
            $row = $pdo->query('SELECT boinks, jiggles, day, rev FROM totals WHERE id = 1')->fetch();
            if (!$row) {
                $legacy = read_json_file(DATA_FILE);
                $initB = is_array($legacy) ? max(0, (int)($legacy['boinks'] ?? 0)) : 0;
                $initJ = is_array($legacy) ? max(0, (int)($legacy['jiggles'] ?? 0)) : 0;
                $initDay = is_array($legacy) && !empty($legacy['day']) ? (string)$legacy['day'] : $today;
                $initRev = is_array($legacy) ? max(1, (int)($legacy['rev'] ?? 1)) : 1;

                $ins = $pdo->prepare('INSERT OR IGNORE INTO totals (id, boinks, jiggles, day, rev) VALUES (1, ?, ?, ?, ?)');
                $ins->execute([$initB, $initJ, $today, $initRev]);

                if (is_array($legacy) && $initDay === $today && is_array($legacy['countries'] ?? null)) {
                    $insC = $pdo->prepare('INSERT OR IGNORE INTO countries (day, code, score) VALUES (?, ?, ?)');
                    foreach ($legacy['countries'] as $cc => $sc) {
                        $cleanCc = sanitize_cc((string)$cc);
                        $sVal = (int)$sc;
                        if ($cleanCc !== '' && $sVal > 0) {
                            $insC->execute([$today, $cleanCc, $sVal]);
                        }
                    }
                }
            }
            $pdo->commit();
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            throw $e;
        }
        $row = $pdo->query('SELECT boinks, jiggles, day, rev FROM totals WHERE id = 1')->fetch();
    }

    $boinks = (int)($row['boinks'] ?? 0);
    $jiggles = (int)($row['jiggles'] ?? 0);
    $storeDay = (string)($row['day'] ?? $today);
    $rev = (int)($row['rev'] ?? 1);

    // Fast lock-free GET path with ETag / 304 Not Modified!
    if ($method !== 'POST') {
        $effRev = ($storeDay === $today) ? $rev : 0;
        $etag = make_etag($today, $effRev, $myCountry);
        if (etag_matches($clientEtag, $etag)) {
            send_not_modified($etag);
        }

        $ranked = [];
        if ($storeDay === $today) {
            $stmt = $pdo->prepare('SELECT code, score FROM countries WHERE day = ? AND score > 0 ORDER BY score DESC, code ASC');
            $stmt->execute([$today]);
            $rank = 1;
            foreach ($stmt->fetchAll() as $cr) {
                $ranked[] = [
                    'code' => (string)$cr['code'],
                    'score' => (int)$cr['score'],
                    'rank' => $rank++,
                ];
            }
        }

        send_json_response([
            'ok' => true,
            'boinks' => $boinks,
            'jiggles' => $jiggles,
            'day' => $today,
            'reset_in' => $resetIn,
            'server_ts' => $now,
            'country' => $myCountry,
            'countries' => $ranked,
            'total_countries' => count($ranked),
            'etag' => $etag,
        ], $etag, 200);
    }

    // POST path: atomic IMMEDIATE transaction with flood protection
    $addB = max(0, min(MAX_BOINKS_PER_REQ, (int)($body['boinks'] ?? 0)));
    $addJ = max(0, min(MAX_JIGGLES_PER_REQ, (int)($body['jiggles'] ?? 0)));

    if ($addB > 0 || $addJ > 0) {
        $ipKey = client_ip_hash($today);
        $pdo->exec('BEGIN IMMEDIATE;');
        try {
            $row = $pdo->query('SELECT boinks, jiggles, day, rev FROM totals WHERE id = 1')->fetch();
            $boinks = (int)($row['boinks'] ?? 0);
            $jiggles = (int)($row['jiggles'] ?? 0);
            $storeDay = (string)($row['day'] ?? $today);
            $rev = (int)($row['rev'] ?? 1);

            if ($storeDay !== $today) {
                $updDay = $pdo->prepare('UPDATE totals SET day = ?, rev = rev + 1 WHERE id = 1');
                $updDay->execute([$today]);
                $delOld = $pdo->prepare('DELETE FROM countries WHERE day != ?');
                $delOld->execute([$today]);
                $pdo->exec('DELETE FROM rates;');
                $rev++;
                $storeDay = $today;
            }

            // Probabilistic cleanup of stale rate windows (5% of POSTs -> near-zero overhead)
            if (mt_rand(1, 20) === 1) {
                $prune = $pdo->prepare('DELETE FROM rates WHERE win_ts < ?');
                $prune->execute([$now - RATE_WINDOW_SEC * 3]);
            }

            $rStmt = $pdo->prepare('SELECT win_ts, b, j FROM rates WHERE ip_key = ?');
            $rStmt->execute([$ipKey]);
            $rRow = $rStmt->fetch();
            if (!$rRow || ($now - (int)$rRow['win_ts']) >= RATE_WINDOW_SEC) {
                $winTs = $now;
                $curB = 0;
                $curJ = 0;
            } else {
                $winTs = (int)$rRow['win_ts'];
                $curB = (int)$rRow['b'];
                $curJ = (int)$rRow['j'];
            }

            $allowB = max(0, min($addB, RATE_MAX_BOINKS - $curB));
            $allowJ = max(0, min($addJ, RATE_MAX_JIGGLES - $curJ));

            if ($allowB === 0 && $allowJ === 0) {
                $pdo->exec('COMMIT;');
                $retry = max(2, RATE_WINDOW_SEC - ($now - $winTs));
                header('Retry-After: ' . $retry);
                http_response_code(429);
                echo json_encode(['ok' => false, 'error' => 'Rate limit exceeded', 'retry_after' => $retry]);
                exit;
            }

            $upRate = $pdo->prepare('
                INSERT INTO rates (ip_key, win_ts, b, j) VALUES (?, ?, ?, ?)
                ON CONFLICT(ip_key) DO UPDATE SET win_ts = excluded.win_ts, b = excluded.b, j = excluded.j
            ');
            $upRate->execute([$ipKey, $winTs, $curB + $allowB, $curJ + $allowJ]);

            $upTot = $pdo->prepare('UPDATE totals SET boinks = boinks + ?, jiggles = jiggles + ?, rev = rev + 1 WHERE id = 1');
            $upTot->execute([$allowB, $allowJ]);

            $points = $allowB + $allowJ;
            $upC = $pdo->prepare('
                INSERT INTO countries (day, code, score) VALUES (?, ?, ?)
                ON CONFLICT(day, code) DO UPDATE SET score = score + excluded.score
            ');
            $upC->execute([$today, $myCountry, $points]);

            $boinks += $allowB;
            $jiggles += $allowJ;
            $rev++;

            $pdo->exec('COMMIT;');
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->exec('ROLLBACK;');
            throw $e;
        }
    }

    $stmt = $pdo->prepare('SELECT code, score FROM countries WHERE day = ? AND score > 0 ORDER BY score DESC, code ASC');
    $stmt->execute([$today]);
    $ranked = [];
    $rank = 1;
    foreach ($stmt->fetchAll() as $cr) {
        $ranked[] = [
            'code' => (string)$cr['code'],
            'score' => (int)$cr['score'],
            'rank' => $rank++,
        ];
    }

    $etag = make_etag($today, $rev, $myCountry);
    send_json_response([
        'ok' => true,
        'boinks' => $boinks,
        'jiggles' => $jiggles,
        'day' => $today,
        'reset_in' => $resetIn,
        'server_ts' => $now,
        'country' => $myCountry,
        'countries' => $ranked,
        'total_countries' => count($ranked),
        'etag' => $etag,
    ], $etag, 200);
}

// ============================================================
// ENGINE B: Hardened Atomic JSON Fallback (separate lock, rates & 2s lock-free snapshot)
// ============================================================
function handle_with_json(string $method, array $body, string $myCountry, string $today, int $resetIn, int $now, string $clientEtag): void {
    // Fast lock-free GET path via 2-second public snapshot cache!
    if ($method !== 'POST' && is_file(PUBLIC_CACHE_FILE)) {
        $mtime = @filemtime(PUBLIC_CACHE_FILE);
        if ($mtime !== false && ($now - $mtime) <= PUBLIC_CACHE_TTL) {
            $snap = read_json_file(PUBLIC_CACHE_FILE);
            if (is_array($snap) && ($snap['day'] ?? '') === $today) {
                $rev = (int)($snap['rev'] ?? 1);
                $etag = make_etag($today, $rev, $myCountry);
                if (etag_matches($clientEtag, $etag)) {
                    send_not_modified($etag);
                }
                $ranked = is_array($snap['ranked'] ?? null) ? $snap['ranked'] : [];
                send_json_response([
                    'ok' => true,
                    'boinks' => (int)($snap['boinks'] ?? 0),
                    'jiggles' => (int)($snap['jiggles'] ?? 0),
                    'day' => $today,
                    'reset_in' => $resetIn,
                    'server_ts' => $now,
                    'country' => $myCountry,
                    'countries' => $ranked,
                    'total_countries' => count($ranked),
                    'etag' => $etag,
                ], $etag, 200);
            }
        }
    }

    $lockFp = @fopen(LOCK_FILE, 'c+');
    if ($lockFp === false) {
        header('Retry-After: 3');
        http_response_code(503);
        echo json_encode(['ok' => false, 'error' => 'Cannot open lock file']);
        exit;
    }

    $lockMode = ($method === 'POST') ? LOCK_EX : LOCK_SH;
    if (!flock($lockFp, $lockMode)) {
        fclose($lockFp);
        header('Retry-After: 3');
        http_response_code(503);
        echo json_encode(['ok' => false, 'error' => 'Lock busy']);
        exit;
    }

    $store = read_json_file(DATA_FILE);
    if (!is_array($store)) {
        $store = ['boinks' => 0, 'jiggles' => 0, 'day' => $today, 'rev' => 1, 'countries' => []];
    }
    if (!isset($store['countries']) || !is_array($store['countries'])) {
        $store['countries'] = [];
    }
    if (!isset($store['rev'])) {
        $store['rev'] = 1;
    }
    // Strip legacy embedded rates array from race_data.json
    $dirtyData = false;
    if (isset($store['rates'])) {
        unset($store['rates']);
        $dirtyData = true;
    }

    if (($store['day'] ?? '') !== $today) {
        $store['day'] = $today;
        $store['countries'] = [];
        $store['rev'] = (int)$store['rev'] + 1;
        $dirtyData = true;
    }

    if ($method === 'POST') {
        $addB = max(0, min(MAX_BOINKS_PER_REQ, (int)($body['boinks'] ?? 0)));
        $addJ = max(0, min(MAX_JIGGLES_PER_REQ, (int)($body['jiggles'] ?? 0)));

        if ($addB > 0 || $addJ > 0) {
            $rates = read_json_file(RATES_FILE);
            if (!is_array($rates) || ($rates['_day'] ?? '') !== $today) {
                $rates = ['_day' => $today];
            }
            foreach ($rates as $k => $entry) {
                if ($k === '_day') continue;
                if (!is_array($entry) || ($now - (int)($entry['t'] ?? 0)) > RATE_WINDOW_SEC * 3) {
                    unset($rates[$k]);
                }
            }

            $ipKey = client_ip_hash($today);
            $rate = is_array($rates[$ipKey] ?? null) ? $rates[$ipKey] : ['t' => $now, 'b' => 0, 'j' => 0];
            if (($now - (int)$rate['t']) >= RATE_WINDOW_SEC) {
                $rate = ['t' => $now, 'b' => 0, 'j' => 0];
            }

            $allowB = max(0, min($addB, RATE_MAX_BOINKS - (int)$rate['b']));
            $allowJ = max(0, min($addJ, RATE_MAX_JIGGLES - (int)$rate['j']));

            if ($allowB === 0 && $allowJ === 0) {
                flock($lockFp, LOCK_UN);
                fclose($lockFp);
                $retry = max(2, RATE_WINDOW_SEC - ($now - (int)$rate['t']));
                header('Retry-After: ' . $retry);
                http_response_code(429);
                echo json_encode(['ok' => false, 'error' => 'Rate limit exceeded', 'retry_after' => $retry]);
                exit;
            }

            $rate['b'] = (int)$rate['b'] + $allowB;
            $rate['j'] = (int)$rate['j'] + $allowJ;
            $rates[$ipKey] = $rate;
            atomic_write_json(RATES_FILE, $rates);

            $store['boinks'] = (int)($store['boinks'] ?? 0) + $allowB;
            $store['jiggles'] = (int)($store['jiggles'] ?? 0) + $allowJ;
            $store['rev'] = (int)$store['rev'] + 1;
            $store['countries'][$myCountry] = (int)($store['countries'][$myCountry] ?? 0) + $allowB + $allowJ;
            $dirtyData = true;
        }
    }

    $ranked = build_ranked_countries($store['countries']);
    $rev = (int)$store['rev'];

    if ($method === 'POST' && ($dirtyData || !is_file(DATA_FILE))) {
        atomic_write_json(DATA_FILE, $store);
        atomic_write_json(PUBLIC_CACHE_FILE, [
            'boinks' => (int)$store['boinks'],
            'jiggles' => (int)$store['jiggles'],
            'day' => $today,
            'rev' => $rev,
            'ranked' => $ranked,
        ]);
    } elseif ($method !== 'POST') {
        // Refresh 2s lock-free public snapshot atomically
        atomic_write_json(PUBLIC_CACHE_FILE, [
            'boinks' => (int)$store['boinks'],
            'jiggles' => (int)$store['jiggles'],
            'day' => $today,
            'rev' => $rev,
            'ranked' => $ranked,
        ]);
    }

    flock($lockFp, LOCK_UN);
    fclose($lockFp);

    $etag = make_etag($today, $rev, $myCountry);
    if ($method !== 'POST' && etag_matches($clientEtag, $etag)) {
        send_not_modified($etag);
    }

    send_json_response([
        'ok' => true,
        'boinks' => (int)$store['boinks'],
        'jiggles' => (int)$store['jiggles'],
        'day' => $today,
        'reset_in' => $resetIn,
        'server_ts' => $now,
        'country' => $myCountry,
        'countries' => $ranked,
        'total_countries' => count($ranked),
        'etag' => $etag,
    ], $etag, 200);
}

// ============================================================
// ENTRY POINT
// ============================================================
[$today, $resetIn, $now] = utc_day_info();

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
$clientEtag = get_client_etag();

if (extension_loaded('pdo_sqlite') && class_exists('PDO')) {
    try {
        handle_with_sqlite($method, $body, $myCountry, $today, $resetIn, $now, $clientEtag);
        exit;
    } catch (Throwable $e) {
        // Seamless fallback to hardened atomic JSON engine if SQLite directory/driver fails
    }
}

handle_with_json($method, $body, $myCountry, $today, $resetIn, $now, $clientEtag);
