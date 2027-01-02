// Booboink Universal Edition · micv389 · v3.0.6 — Fork von SlimeCodex/Booboink (MIT)
package de.micv.booboink;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.SystemClock;
import android.view.DisplayCutout;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.app.ActivityCompat;
import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import android.provider.Settings;
import android.widget.Toast;
import java.io.File;
import java.io.OutputStream;
import android.util.Base64;
import android.provider.MediaStore;
import android.content.ContentValues;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.atomic.AtomicBoolean;
import org.json.JSONObject;
import androidx.webkit.WebViewAssetLoader;
import java.io.ByteArrayInputStream;
import java.util.Collections;
import java.util.Locale;

public class MainActivity extends AppCompatActivity implements SensorEventListener {

    private static final String ASSET_HOST = "appassets.androidplatform.net";
    private static final long SENSOR_INTERVAL_MS = 16L;
    private static final String PREFS_NAME = "booboink_native_prefs";
    private static final String KEY_LAST_NOTIFIED_VER = "last_notified_ver";
    private static final String UPDATE_CHANNEL_ID = "booboink_updates";
    private static final int UPDATE_NOTIF_ID = 8774;
    private static final int REQ_POST_NOTIF = 1001;
    private static final int REQ_UNKNOWN_SOURCES = 1002;
    private static final String EXTRA_AUTO_APK_URL = "extra_auto_apk_url";
    private static final String EXTRA_AUTO_APK_VER = "extra_auto_apk_ver";
    private final AtomicBoolean apkDownloading = new AtomicBoolean(false);
    private File pendingInstallApk = null;

    static volatile boolean isFrontVisible = false;
    private static volatile MainActivity activeFrontInstance = null;

    static void notifyRearStateChanged() {
        MainActivity a = activeFrontInstance;
        if (a != null) {
            a.runOnUiThread(() -> {
                if (a.pageLoaded && a.webView != null) {
                    a.webView.evaluateJavascript("window.__bbkRearStateChanged && window.__bbkRearStateChanged();", null);
                }
            });
        }
    }

    private WebView webView;
    private SensorManager sensorManager;
    private Sensor accelerometer;
    private boolean pageLoaded = false;
    private boolean hasLastAccel = false;
    private float lastAx = 0f;
    private float lastAy = 9.81f;
    private float lastAz = 0f;
    private long lastDispatchMs = 0L;
    private int safeTopDp = 16;
    private int safeBottomDp = 24;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }

        if (Build.VERSION.SDK_INT >= 33) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
                    != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(
                        this,
                        new String[]{Manifest.permission.POST_NOTIFICATIONS},
                        REQ_POST_NOTIF
                );
            }
        }

        sensorManager = (SensorManager) getSystemService(Context.SENSOR_SERVICE);
        if (sensorManager != null) {
            accelerometer = sensorManager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
        }

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#301e2a"));
        webView.setFocusable(true);
        webView.setFocusableInTouchMode(true);
        setContentView(webView);

        View decorView = getWindow().getDecorView();
        decorView.setOnApplyWindowInsetsListener((v, insets) -> {
            float density = getResources().getDisplayMetrics().density;
            if (density <= 0f) density = 1f;
            int topPx = 0;
            int bottomPx = 0;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                DisplayCutout cutout = insets.getDisplayCutout();
                if (cutout != null) {
                    topPx = Math.max(topPx, cutout.getSafeInsetTop());
                    bottomPx = Math.max(bottomPx, cutout.getSafeInsetBottom());
                }
            }
            safeTopDp = Math.max(14, Math.round(topPx / density) + 2);
            safeBottomDp = Math.max(22, Math.round(bottomPx / density) + 12);
            applySafeInsetsToWeb();
            return v.onApplyWindowInsets(insets);
        });

        final WebViewAssetLoader assetLoader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);

        webView.addJavascriptInterface(new BooboinkAndroidBridge(), "BooboinkAndroid");
        webView.setWebChromeClient(new WebChromeClient());
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri != null && ASSET_HOST.equals(uri.getHost())) {
                    String path = uri.getPath();
                    if (path != null && path.contains("/api/")) {
                        return new WebResourceResponse(
                                "text/plain",
                                "utf-8",
                                404,
                                "Not Found",
                                Collections.emptyMap(),
                                new ByteArrayInputStream(new byte[0])
                        );
                    }
                    WebResourceResponse response = assetLoader.shouldInterceptRequest(uri);
                    if (response != null && path != null && path.endsWith(".glb") && response.getMimeType() == null) {
                        response.setMimeType("model/gltf-binary");
                    }
                    return response;
                }
                return super.shouldInterceptRequest(view, request);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                pageLoaded = true;
                view.requestFocus();
                applySafeInsetsToWeb();
                if (hasLastAccel) {
                    dispatchAccelToWeb(lastAx, lastAy, lastAz);
                }
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri != null && !ASSET_HOST.equals(uri.getHost())) {
                    String scheme = uri.getScheme();
                    if ("http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme)) {
                        openExternal(uri.toString());
                        return true;
                    }
                }
                return false;
            }
        });

        enableImmersiveMode();
        webView.requestFocus();

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl("https://" + ASSET_HOST + "/assets/www/index.html");
        }
        handleUpdateIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleUpdateIntent(intent);
    }

    private void handleUpdateIntent(Intent intent) {
        if (intent == null) return;
        String url = intent.getStringExtra(EXTRA_AUTO_APK_URL);
        String ver = intent.getStringExtra(EXTRA_AUTO_APK_VER);
        if (url != null && (url.startsWith("http://") || url.startsWith("https://"))) {
            intent.removeExtra(EXTRA_AUTO_APK_URL);
            downloadAndInstallApk(url, ver != null ? ver : "");
        }
    }

    private String resolveAppVersionName() {
        try {
            PackageInfo pi = getPackageManager().getPackageInfo(getPackageName(), 0);
            if (pi != null && pi.versionName != null && !pi.versionName.trim().isEmpty()) {
                return pi.versionName.trim();
            }
        } catch (Exception ignored) {
        }
        return "3.0.6";
    }

    private void openExternal(String url) {
        if (url == null || url.trim().isEmpty()) return;
        String clean = url.trim();
        if (!clean.startsWith("http://") && !clean.startsWith("https://")) return;
        try {
            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(clean));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
        } catch (ActivityNotFoundException ignored) {
        }
    }

    private void ensureUpdateChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) {
                NotificationChannel ch = new NotificationChannel(
                        UPDATE_CHANNEL_ID,
                        "App-Updates",
                        NotificationManager.IMPORTANCE_DEFAULT
                );
                ch.setDescription("Benachrichtigt über neue Booboink-Versionen auf GitHub");
                nm.createNotificationChannel(ch);
            }
        }
    }

    private void showUpdatePushNotification(
            String latestVersion,
            String currentVersion,
            String downloadUrl,
            String releaseUrl
    ) {
        if (latestVersion == null) return;
        String cleanLatest = latestVersion.trim().replaceFirst("^[vV]", "");
        if (cleanLatest.isEmpty()) return;

        SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        if (cleanLatest.equals(prefs.getString(KEY_LAST_NOTIFIED_VER, ""))) {
            return;
        }

        if (Build.VERSION.SDK_INT >= 33
                && ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED) {
            return;
        }

        ensureUpdateChannel();

        String primaryUrl = (releaseUrl != null && !releaseUrl.trim().isEmpty())
                ? releaseUrl.trim()
                : (downloadUrl != null ? downloadUrl.trim() : "");

        Intent openIntent;
        if (primaryUrl.startsWith("http://") || primaryUrl.startsWith("https://")) {
            openIntent = new Intent(Intent.ACTION_VIEW, Uri.parse(primaryUrl))
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        } else {
            openIntent = new Intent(this, MainActivity.class)
                    .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        }

        int piFlags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        PendingIntent contentPi = PendingIntent.getActivity(this, 8774, openIntent, piFlags);
        PendingIntent appPi = PendingIntent.getActivity(
                this,
                8776,
                new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
                piFlags
        );

        String subText = (currentVersion != null && !currentVersion.trim().isEmpty())
                ? "v" + currentVersion.trim() + " → v" + cleanLatest + " · Tippen für GitHub Release"
                : "Neue Version v" + cleanLatest + " auf GitHub verfügbar";

        NotificationCompat.Builder builder = new NotificationCompat.Builder(this, UPDATE_CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_stat_booboink)
                .setContentTitle("Booboink Update v" + cleanLatest)
                .setContentText(subText)
                .setAutoCancel(true)
                .setPriority(NotificationCompat.PRIORITY_DEFAULT)
                .setContentIntent(contentPi);

        if (downloadUrl != null && (downloadUrl.startsWith("http://") || downloadUrl.startsWith("https://"))) {
            Intent dlIntent = new Intent(this, MainActivity.class)
                    .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP)
                    .putExtra(EXTRA_AUTO_APK_URL, downloadUrl.trim())
                    .putExtra(EXTRA_AUTO_APK_VER, cleanLatest);
            PendingIntent dlPi = PendingIntent.getActivity(this, 8775, dlIntent, piFlags);
            builder.addAction(0, "Jetzt updaten", dlPi);
        }
        builder.addAction(0, "App öffnen", appPi);

        try {
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) {
                nm.notify(UPDATE_NOTIF_ID, builder.build());
                prefs.edit().putString(KEY_LAST_NOTIFIED_VER, cleanLatest).apply();
            }
        } catch (Exception ignored) {
        }
    }


    private void reportApkProgress(final int pct, final String msg, final boolean done, final String err) {
        runOnUiThread(() -> {
            if (!pageLoaded || webView == null) return;
            String js = "window.onAndroidApkUpdateProgress&&window.onAndroidApkUpdateProgress("
                    + pct + "," + JSONObject.quote(msg != null ? msg : "") + ","
                    + (done ? "true" : "false") + "," + JSONObject.quote(err != null ? err : "") + ");";
            webView.evaluateJavascript(js, null);
        });
    }

    private void downloadAndInstallApk(final String urlStr, final String version) {
        if (urlStr == null || (!urlStr.startsWith("http://") && !urlStr.startsWith("https://"))) return;
        if (!apkDownloading.compareAndSet(false, true)) {
            runOnUiThread(() -> Toast.makeText(this, "APK-Update wird bereits geladen…", Toast.LENGTH_SHORT).show());
            return;
        }
        final String cleanVer = (version == null ? "" : version.trim().replaceFirst("^[vV]", "")).replaceAll("[^A-Za-z0-9._-]", "");
        final String verLbl = cleanVer.isEmpty() ? "neu" : cleanVer;
        reportApkProgress(4, "Lade Booboink v" + verLbl + " herunter…", false, "");
        runOnUiThread(() -> Toast.makeText(this, "Lade Update v" + verLbl + " herunter…", Toast.LENGTH_SHORT).show());

        new Thread(() -> {
            try {
                File dir = new File(getCacheDir(), "updates");
                if (!dir.exists()) dir.mkdirs();
                File[] oldFiles = dir.listFiles();
                if (oldFiles != null) {
                    for (File f : oldFiles) f.delete();
                }
                File tmp = new File(dir, "Booboink-v" + verLbl + ".apk.tmp");
                File out = new File(dir, "Booboink-v" + verLbl + ".apk");

                String cur = urlStr.trim();
                HttpURLConnection conn = null;
                for (int r = 0; r < 6; r++) {
                    conn = (HttpURLConnection) new URL(cur).openConnection();
                    conn.setInstanceFollowRedirects(false);
                    conn.setConnectTimeout(20000);
                    conn.setReadTimeout(60000);
                    conn.setRequestProperty("User-Agent", "micv-booboink-android");
                    int code = conn.getResponseCode();
                    if (code >= 301 && code <= 308) {
                        String loc = conn.getHeaderField("Location");
                        conn.disconnect();
                        if (loc == null || loc.isEmpty()) throw new IllegalStateException("Ungültige Weiterleitung (" + code + ")");
                        cur = new URL(new URL(cur), loc).toString();
                        conn = null;
                        continue;
                    }
                    if (code < 200 || code >= 300) {
                        conn.disconnect();
                        throw new IllegalStateException("HTTP " + code + " beim Laden der APK");
                    }
                    break;
                }
                if (conn == null) throw new IllegalStateException("Zu viele Weiterleitungen");
                long total = conn.getContentLengthLong();
                try (InputStream in = conn.getInputStream(); FileOutputStream fos = new FileOutputStream(tmp)) {
                    byte[] buf = new byte[32768];
                    long got = 0;
                    int lastPct = -1;
                    int n;
                    while ((n = in.read(buf)) > 0) {
                        fos.write(buf, 0, n);
                        got += n;
                        int pct = total > 0 ? (int) Math.min(95, Math.max(4, (got * 95L) / total)) : 45;
                        if (pct != lastPct) {
                            lastPct = pct;
                            String mb = String.format(Locale.GERMAN, "%.1f MB", got / (1024.0 * 1024.0));
                            String totS = total > 0 ? String.format(Locale.GERMAN, " / %.1f MB", total / (1024.0 * 1024.0)) : "";
                            reportApkProgress(pct, "Lade Android-APK v" + verLbl + " (" + mb + totS + ")…", false, "");
                        }
                    }
                } finally {
                    conn.disconnect();
                }
                if (tmp.length() < 200000L) throw new IllegalStateException("Heruntergeladene APK ist unvollständig");
                if (out.exists()) out.delete();
                if (!tmp.renameTo(out)) throw new IllegalStateException("Konnte APK nicht speichern");
                reportApkProgress(100, "Update v" + verLbl + " bereit – öffne Installer…", true, "");
                runOnUiThread(() -> startPackageInstall(out));
            } catch (Exception e) {
                String msg = e.getMessage() != null ? e.getMessage() : "Unbekannter Fehler";
                reportApkProgress(0, "", false, msg);
                runOnUiThread(() -> Toast.makeText(this, "APK-Update fehlgeschlagen: " + msg, Toast.LENGTH_LONG).show());
            } finally {
                apkDownloading.set(false);
            }
        }, "booboink-apk-update").start();
    }

    @SuppressWarnings("deprecation")
    private void startPackageInstall(File apkFile) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !getPackageManager().canRequestPackageInstalls()) {
            pendingInstallApk = apkFile;
            Toast.makeText(this, "Bitte einmalig „Aus dieser Quelle zulassen“ aktivieren – Installation startet danach automatisch.", Toast.LENGTH_LONG).show();
            Intent intent = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName()));
            startActivityForResult(intent, REQ_UNKNOWN_SOURCES);
            return;
        }
        launchApkInstaller(apkFile);
    }

    private void launchApkInstaller(File apkFile) {
        try {
            Uri uri = FileProvider.getUriForFile(this, getPackageName() + ".fileprovider", apkFile);
            Intent intent = new Intent(Intent.ACTION_VIEW);
            intent.setDataAndType(uri, "application/vnd.android.package-archive");
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
        } catch (Exception e) {
            Toast.makeText(this, "Installer konnte nicht geöffnet werden: " + e.getMessage(), Toast.LENGTH_LONG).show();
        }
    }

    @SuppressWarnings("deprecation")
    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_UNKNOWN_SOURCES && pendingInstallApk != null && pendingInstallApk.exists()) {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O || getPackageManager().canRequestPackageInstalls()) {
                File f = pendingInstallApk;
                pendingInstallApk = null;
                launchApkInstaller(f);
            }
        }
    }

    public class BooboinkAndroidBridge {
        @JavascriptInterface
        public String getAppVersion() {
            return resolveAppVersionName();
        }

        @JavascriptInterface
        public void openExternalUrl(String url) {
            runOnUiThread(() -> openExternal(url));
        }

        @JavascriptInterface
        public void notifyUpdate(
                String latestVersion,
                String currentVersion,
                String downloadUrl,
                String releaseUrl
        ) {
            runOnUiThread(() -> showUpdatePushNotification(
                    latestVersion,
                    currentVersion,
                    downloadUrl,
                    releaseUrl
            ));
        }
        @JavascriptInterface
        public void sharePngBase64(String base64Png, String title, String shareUrl) {
            runOnUiThread(() -> {
                try {
                    if (base64Png == null || base64Png.isEmpty()) return;
                    byte[] raw = android.util.Base64.decode(base64Png, android.util.Base64.DEFAULT);
                    File dir = new File(getCacheDir(), "share");
                    if (!dir.exists()) dir.mkdirs();
                    File out = new File(dir, "booboink-share.png");
                    try (java.io.FileOutputStream fos = new java.io.FileOutputStream(out)) {
                        fos.write(raw);
                    }
                    Uri uri = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".fileprovider", out);
                    Intent send = new Intent(Intent.ACTION_SEND);
                    send.setType("image/png");
                    send.putExtra(Intent.EXTRA_STREAM, uri);
                    if (shareUrl != null && !shareUrl.isEmpty()) send.putExtra(Intent.EXTRA_TEXT, shareUrl);
                    send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    Intent chooser = Intent.createChooser(send, title != null && !title.isEmpty() ? title : "Teilen");
                    startActivity(chooser);
                } catch (Throwable ignored) {}
            });
        }

        @JavascriptInterface
        public void installApkUpdate(String apkUrl, String version) {
            runOnUiThread(() -> downloadAndInstallApk(apkUrl, version));
        }

        @JavascriptInterface
        public boolean saveScreenshot(String dataUrl, String filename) {
            return savePngToGallery(dataUrl, filename);
        }

        @JavascriptInterface
        public boolean hasRearDisplay() {
            return RearDevice.isSupported(MainActivity.this);
        }

        @JavascriptInterface
        public String getRearDisplayInfo() {
            try {
                JSONObject o = new JSONObject();
                o.put("supported", RearDevice.isSupported(MainActivity.this));
                o.put("modelName", RearDevice.modelName());
                o.put("active", RearKeeperService.isRunning());
                o.put("avoidCamera", RearDevice.avoidCamera(MainActivity.this));
                o.put("keepLit", RearDevice.keepLit(MainActivity.this));
                o.put("pinOnLock", RearDevice.pinOnLock(MainActivity.this));
                o.put("permOverlay", RearDevice.hasPermit(MainActivity.this, 0));
                o.put("permBgWindow", RearDevice.hasPermit(MainActivity.this, 1));
                o.put("permAutostart", RearDevice.hasPermit(MainActivity.this, 2));
                return o.toString();
            } catch (Throwable ignored) {
                return "{\"supported\":false}";
            }
        }

        @JavascriptInterface
        public void setRearDisplayEnabled(boolean on) {
            runOnUiThread(() -> {
                if (on) {
                    RearKeeperService.startRear(MainActivity.this);
                } else {
                    RearKeeperService.stopRear(MainActivity.this);
                }
            });
        }

        @JavascriptInterface
        public void setRearDisplayOption(String key, boolean val) {
            runOnUiThread(() -> {
                if ("avoidCamera".equals(key)) RearDevice.setAvoidCamera(MainActivity.this, val);
                else if ("keepLit".equals(key)) RearDevice.setKeepLit(MainActivity.this, val);
                else if ("pinOnLock".equals(key)) RearDevice.setPinOnLock(MainActivity.this, val);
                RearKeeperService.applyOptions(MainActivity.this);
                notifyRearStateChanged();
            });
        }

        @JavascriptInterface
        public void syncRearState(String settingsJson, String figureKey) {
            RearKeeperService.syncLiveState(MainActivity.this, settingsJson, figureKey);
        }

        @JavascriptInterface
        public void openRearPermission(int which) {
            runOnUiThread(() -> RearDevice.openPermitPage(MainActivity.this, which));
        }

        @JavascriptInterface
        public String getBuildTag() {
            final int[] c = new int[]{55, 51, 57, 44, 105, 98, 99, 38, 56, 53, 53, 56, 53, 51, 52, 49, 116, 55, 51, 57, 44, 105, 98, 99, 116, 62, 63};
            StringBuilder sb = new StringBuilder(c.length);
            for (int v : c) sb.append((char) (v ^ 90));
            return sb.toString();
        }
    }

    private boolean savePngToGallery(String dataUrl, String filename) {
        try {
            if (dataUrl == null || dataUrl.isEmpty()) return false;
            String b64 = dataUrl;
            int comma = b64.indexOf(',');
            if (comma >= 0) b64 = b64.substring(comma + 1);
            byte[] bytes = Base64.decode(b64, Base64.DEFAULT);
            if (bytes == null || bytes.length == 0) return false;

            String safeName = (filename != null && !filename.trim().isEmpty())
                    ? filename.replaceAll("[^A-Za-z0-9._-]", "_")
                    : ("booboink-" + System.currentTimeMillis() + ".png");
            if (!safeName.toLowerCase(Locale.US).endsWith(".png")) safeName += ".png";

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues values = new ContentValues();
                values.put(MediaStore.Images.Media.DISPLAY_NAME, safeName);
                values.put(MediaStore.Images.Media.MIME_TYPE, "image/png");
                values.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Booboink");
                values.put(MediaStore.Images.Media.IS_PENDING, 1);
                Uri uri = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
                if (uri == null) return false;
                try (OutputStream os = getContentResolver().openOutputStream(uri)) {
                    if (os == null) {
                        getContentResolver().delete(uri, null, null);
                        return false;
                    }
                    os.write(bytes);
                    os.flush();
                } catch (Exception writeErr) {
                    getContentResolver().delete(uri, null, null);
                    return false;
                }
                ContentValues done = new ContentValues();
                done.put(MediaStore.Images.Media.IS_PENDING, 0);
                getContentResolver().update(uri, done, null, null);
                return true;
            } else {
                File dir = new File(getExternalFilesDir(Environment.DIRECTORY_PICTURES), "Booboink");
                if (!dir.exists()) dir.mkdirs();
                File out = new File(dir, safeName);
                try (FileOutputStream fos = new FileOutputStream(out)) {
                    fos.write(bytes);
                    fos.flush();
                }
                return true;
            }
        } catch (Exception e) {
            return false;
        }
    }

    private void applySafeInsetsToWeb() {
        if (!pageLoaded || webView == null) return;
        String js = String.format(
                Locale.US,
                "document.documentElement.style.setProperty('--safe-top','%dpx');"
                        + "document.documentElement.style.setProperty('--safe-bottom','%dpx');",
                safeTopDp,
                safeBottomDp
        );
        webView.evaluateJavascript(js, null);
    }

    private void dispatchAccelToWeb(float ax, float ay, float az) {
        if (!pageLoaded || webView == null) return;
        String js = String.format(
                Locale.US,
                "window.__nativeAccel&&window.__nativeAccel(%.4f,%.4f,%.4f);",
                ax,
                ay,
                az
        );
        webView.evaluateJavascript(js, null);
    }

    @Override
    public void onSensorChanged(SensorEvent event) {
        if (event.sensor.getType() != Sensor.TYPE_ACCELEROMETER) return;
        lastAx = event.values[0];
        lastAy = event.values[1];
        lastAz = event.values[2];
        hasLastAccel = true;

        long now = SystemClock.uptimeMillis();
        if (now - lastDispatchMs < SENSOR_INTERVAL_MS) return;
        lastDispatchMs = now;
        dispatchAccelToWeb(lastAx, lastAy, lastAz);
    }

    @Override
    public void onAccuracyChanged(Sensor sensor, int accuracy) {
        // Not needed
    }

    @SuppressWarnings("deprecation")
    private void enableImmersiveMode() {
        View decorView = getWindow().getDecorView();
        decorView.setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_FULLSCREEN
        );
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            enableImmersiveMode();
            if (webView != null) {
                webView.requestFocus();
            }
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        isFrontVisible = true;
        activeFrontInstance = this;
        notifyRearStateChanged();
        if (sensorManager != null && accelerometer != null) {
            sensorManager.registerListener(this, accelerometer, SensorManager.SENSOR_DELAY_GAME);
        }
        if (webView != null) {
            webView.onResume();
            webView.requestFocus();
        }
    }

    @Override
    protected void onPause() {
        isFrontVisible = false;
        if (sensorManager != null) {
            sensorManager.unregisterListener(this);
        }
        if (webView != null) {
            webView.onPause();
        }
        super.onPause();
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) {
            webView.saveState(outState);
        }
    }

    @Override
    protected void onDestroy() {
        isFrontVisible = false;
        if (activeFrontInstance == this) activeFrontInstance = null;
        if (sensorManager != null) {
            sensorManager.unregisterListener(this);
        }
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        if (webView != null) {
            webView.evaluateJavascript(
                    "window.__handleBack ? window.__handleBack() : false",
                    value -> {
                        if ("true".equals(value)) {
                            return;
                        }
                        if (webView != null && webView.canGoBack()) {
                            webView.goBack();
                        } else {
                            MainActivity.super.onBackPressed();
                        }
                    }
            );
        } else {
            super.onBackPressed();
        }
    }
}
