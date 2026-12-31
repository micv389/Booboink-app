// Booboink Universal Edition · micv389 · v2.1.0 — Fork von SlimeCodex/Booboink (MIT)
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

    private WebView webView;
    private SensorManager sensorManager;
    private Sensor accelerometer;
    private boolean pageLoaded = false;
    private boolean hasLastAccel = false;
    private float lastAx = 0f;
    private float lastAy = 9.81f;
    private float lastAz = 0f;
    private long lastDispatchMs = 0L;
    private int safeTopDp = 28;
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
            safeTopDp = Math.max(24, Math.round(topPx / density) + 10);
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
    }

    private String resolveAppVersionName() {
        try {
            PackageInfo pi = getPackageManager().getPackageInfo(getPackageName(), 0);
            if (pi != null && pi.versionName != null && !pi.versionName.trim().isEmpty()) {
                return pi.versionName.trim();
            }
        } catch (Exception ignored) {
        }
        return "2.1.0";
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
            Intent dlIntent = new Intent(Intent.ACTION_VIEW, Uri.parse(downloadUrl.trim()))
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            PendingIntent dlPi = PendingIntent.getActivity(this, 8775, dlIntent, piFlags);
            builder.addAction(0, "APK laden", dlPi);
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
