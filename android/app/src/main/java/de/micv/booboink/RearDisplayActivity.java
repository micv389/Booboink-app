// Booboink Universal Edition · micv389 · v3.0.3 — Fork von SlimeCodex/Booboink (MIT)
// Dedicated secondary-display Activity for Xiaomi 17/18 Pro & Pro Max rear screen.
package de.micv.booboink;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.pm.PackageInfo;
import android.graphics.Color;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.hardware.display.DisplayManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.Display;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.webkit.WebViewAssetLoader;
import java.io.ByteArrayInputStream;
import java.util.Collections;
import java.util.Locale;
import org.json.JSONObject;

public class RearDisplayActivity extends Activity implements SensorEventListener, DisplayManager.DisplayListener {
    private static final String ASSET_HOST = "appassets.androidplatform.net";
    private static final long SENSOR_INTERVAL_MS = 18L;

    static volatile RearDisplayActivity current;

    boolean started, resumed;
    private int rearDisplayId = -1;
    private FrameLayout rootContainer;
    private WebView webView;
    private boolean pageLoaded;
    private boolean rearDisplayLit = true;
    private SensorManager sensorManager;
    private Sensor accelerometer;
    private boolean sensorRegistered;
    private long lastDispatchMs;

    // Swipe-up gesture from bottom to yield back to Xiaomi's native rear clock
    private float downX, downY;
    private long downT;
    private boolean singleFinger;

    boolean onRear() { return webView != null && !isFinishing() && !isDestroyed(); }

    @SuppressLint("SetJavaScriptEnabled")
    @SuppressWarnings("deprecation")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        String tok = getIntent() != null ? getIntent().getStringExtra("token") : null;
        if (tok == null || !tok.equals(RearKeeperService.activeToken)) {
            finish();
            return;
        }
        Display curDisp = getWindowManager().getDefaultDisplay();
        int dispId = curDisp != null ? curDisp.getDisplayId() : Display.DEFAULT_DISPLAY;
        if (dispId == Display.DEFAULT_DISPLAY) {
            finish();
            RearKeeperService.onOpenedOnMain();
            return;
        }

        current = this;
        rearDisplayId = dispId;

        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true);
            if (getIntent().getBooleanExtra("wake", false)) {
                setTurnScreenOn(true);
            }
        }
        if (getIntent().getBooleanExtra("wake", false)) {
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            try { setTranslucent(false); } catch (Throwable ignored) {}
        }

        applyWindowOptions();

        sensorManager = (SensorManager) getSystemService(Context.SENSOR_SERVICE);
        if (sensorManager != null) {
            accelerometer = sensorManager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
        }

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#120810"));
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setHorizontalScrollBarEnabled(false);
        webView.setVerticalScrollBarEnabled(false);

        final WebViewAssetLoader assetLoader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        WebSettings ws = webView.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setDatabaseEnabled(true);
        ws.setAllowFileAccess(true);
        ws.setAllowContentAccess(true);
        ws.setMediaPlaybackRequiresUserGesture(false);
        ws.setUseWideViewPort(true);
        ws.setLoadWithOverviewMode(true);
        ws.setBuiltInZoomControls(false);
        ws.setDisplayZoomControls(false);
        ws.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);

        webView.addJavascriptInterface(new RearBridge(), "BooboinkAndroid");
        webView.setWebChromeClient(new WebChromeClient());
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri != null && ASSET_HOST.equals(uri.getHost())) {
                    String path = uri.getPath();
                    if (path != null && path.contains("/api/")) {
                        return new WebResourceResponse(
                                "text/plain", "utf-8", 404, "Not Found",
                                Collections.emptyMap(), new ByteArrayInputStream(new byte[0])
                        );
                    }
                    WebResourceResponse resp = assetLoader.shouldInterceptRequest(uri);
                    if (resp != null && path != null && path.endsWith(".glb") && resp.getMimeType() == null) {
                        resp.setMimeType("model/gltf-binary");
                    }
                    return resp;
                }
                return super.shouldInterceptRequest(view, request);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                pageLoaded = true;
                pushStateToWeb(RearDevice.getSettingsJson(RearDisplayActivity.this), RearDevice.getFigure(RearDisplayActivity.this));
                pushCameraInsetToWeb();
                syncActivePowerState();
            }
        });

        rootContainer = new FrameLayout(this);
        rootContainer.setBackgroundColor(Color.BLACK);
        FrameLayout.LayoutParams wlp = new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        );
        wlp.leftMargin = 0;
        rootContainer.addView(webView, wlp);
        setContentView(rootContainer);
        enableImmersive();

        DisplayManager dm = (DisplayManager) getSystemService(DISPLAY_SERVICE);
        if (dm != null) dm.registerDisplayListener(this, RearDevice.MAIN);

        rearDisplayLit = curDisp.getState() == Display.STATE_ON;
        webView.loadUrl("https://" + ASSET_HOST + "/assets/www/index.html?rearscreen=1");
        RearKeeperService.onCreatedOnRear();
    }

    @SuppressWarnings("deprecation")
    private void enableImmersive() {
        View decor = getWindow().getDecorView();
        decor.setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
        );
    }

    void applyWindowOptions() {
        runOnUiThread(() -> {
            if (isFinishing() || isDestroyed()) return;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                WindowManager.LayoutParams lp = getWindow().getAttributes();
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                    lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS;
                } else {
                    lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
                }
                getWindow().setAttributes(lp);
            }
            if (webView != null && webView.getLayoutParams() instanceof FrameLayout.LayoutParams) {
                FrameLayout.LayoutParams wlp = (FrameLayout.LayoutParams) webView.getLayoutParams();
                if (wlp.leftMargin != 0) {
                    wlp.leftMargin = 0;
                    webView.setLayoutParams(wlp);
                    if (rootContainer != null) rootContainer.requestLayout();
                }
            }
            pushCameraInsetToWeb();
            if (RearDevice.keepLit(this)) {
                getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            } else {
                getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            }
        });
    }

    /** Cleanly yields the rear display back to whatever is underneath (Xiaomi clock or user's rear app) and removes the task. */
    @SuppressWarnings("deprecation")
    void closeAndYield() {
        runOnUiThread(() -> {
            unregisterAccel();
            if (webView != null) {
                try {
                    if (pageLoaded) {
                        webView.evaluateJavascript("window.__bbkSetRearPaused && window.__bbkSetRearPaused(true);", null);
                    }
                    webView.onPause();
                } catch (Throwable ignored) {}
            }
            try {
                getWindow().clearFlags(
                        WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
                                | WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED
                                | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
                );
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
                    setShowWhenLocked(false);
                    setTurnScreenOn(false);
                }
            } catch (Throwable ignored) {}
            try {
                moveTaskToBack(true);
            } catch (Throwable ignored) {}
            try {
                if (!isFinishing() && !isDestroyed()) {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                        finishAndRemoveTask();
                    } else {
                        finish();
                    }
                    overridePendingTransition(0, 0);
                }
            } catch (Throwable ignored) {
                try { finish(); } catch (Throwable ignored2) {}
            }
        });
    }

    private float currentCameraInsetFrac() {
        return RearDevice.avoidCamera(this) ? RearDevice.cameraInsetFraction(this) : 0f;
    }

    private void pushCameraInsetToWeb() {
        if (!pageLoaded || webView == null) return;
        String fStr = String.format(Locale.US, "%.5f", currentCameraInsetFrac());
        webView.evaluateJavascript(
                "window.__bbkSetRearCameraInset && window.__bbkSetRearCameraInset(" + fStr + ");",
                null
        );
    }

    void pushStateToWeb(final String settingsJson, final String figureKey) {
        runOnUiThread(() -> {
            if (!pageLoaded || webView == null) return;
            String safeJson = JSONObject.quote(settingsJson == null ? "" : settingsJson);
            String safeFig = JSONObject.quote(figureKey == null ? "front" : figureKey);
            webView.evaluateJavascript(
                    "window.__bbkSyncFromFront && window.__bbkSyncFromFront(" + safeJson + "," + safeFig + ");",
                    null
            );
        });
    }

    private void syncActivePowerState() {
        boolean active = started && rearDisplayLit;
        if (active) {
            registerAccel();
            if (webView != null) {
                webView.onResume();
                if (pageLoaded) {
                    webView.evaluateJavascript("window.__bbkSetRearPaused && window.__bbkSetRearPaused(false);", null);
                }
            }
        } else {
            unregisterAccel();
            if (webView != null) {
                if (pageLoaded) {
                    webView.evaluateJavascript("window.__bbkSetRearPaused && window.__bbkSetRearPaused(true);", null);
                }
                webView.onPause();
            }
        }
    }

    private void registerAccel() {
        if (sensorRegistered || sensorManager == null || accelerometer == null) return;
        sensorManager.registerListener(this, accelerometer, SensorManager.SENSOR_DELAY_GAME);
        sensorRegistered = true;
    }

    private void unregisterAccel() {
        if (!sensorRegistered || sensorManager == null) return;
        sensorManager.unregisterListener(this);
        sensorRegistered = false;
    }

    @Override
    public void onSensorChanged(SensorEvent event) {
        if (event.sensor.getType() != Sensor.TYPE_ACCELEROMETER || !pageLoaded || webView == null || !rearDisplayLit) return;
        long now = SystemClock.uptimeMillis();
        if (now - lastDispatchMs < SENSOR_INTERVAL_MS) return;
        lastDispatchMs = now;
        // Mirror horizontal X & depth Z when viewing the rear display on the back of the phone
        float ax = -event.values[0];
        float ay = event.values[1];
        float az = -event.values[2];
        String js = String.format(Locale.US, "window.__nativeAccel&&window.__nativeAccel(%.4f,%.4f,%.4f);", ax, ay, az);
        webView.evaluateJavascript(js, null);
    }

    @Override public void onAccuracyChanged(Sensor sensor, int accuracy) {}

    @Override public void onDisplayAdded(int displayId) {}
    @Override public void onDisplayRemoved(int displayId) {}

    @SuppressWarnings("deprecation")
    @Override
    public void onDisplayChanged(int displayId) {
        if (displayId != rearDisplayId || !onRear()) return;
        Display d = getWindowManager().getDefaultDisplay();
        boolean lit = d != null && d.getState() == Display.STATE_ON;
        if (lit == rearDisplayLit) return;
        rearDisplayLit = lit;
        syncActivePowerState();
    }

    @Override
    public boolean dispatchTouchEvent(MotionEvent e) {
        int a = e.getActionMasked();
        if (a == MotionEvent.ACTION_DOWN) {
            downX = e.getX();
            downY = e.getY();
            downT = e.getEventTime();
            singleFinger = true;
            RearKeeperService.onTouchedOnRear();
        } else if (a == MotionEvent.ACTION_POINTER_DOWN) {
            singleFinger = false;
        } else if (a == MotionEvent.ACTION_UP && singleFinger) {
            View v = getWindow().getDecorView();
            int h = v.getHeight();
            long dt = e.getEventTime() - downT;
            float dy = e.getY() - downY;
            float dx = Math.abs(e.getX() - downX);
            // Fast swipe-up starting near the very bottom edge yields cleanly to Xiaomi's native rear clock
            if (h > 0 && downY > h * 0.78f && dy < -h * 0.34f && Math.abs(dy) > dx * 1.8f && dt < 450L) {
                RearKeeperService.yieldToXiaomiFromRear();
                return true;
            }
        }
        return super.dispatchTouchEvent(e);
    }

    @Override
    protected void onStart() {
        super.onStart();
        started = true;
        enableImmersive();
        syncActivePowerState();
        RearKeeperService.onShownOnRear();
    }

    @Override
    protected void onResume() {
        super.onResume();
        resumed = true;
        syncActivePowerState();
        RearKeeperService.onShownOnRear();
    }

    @Override
    protected void onPause() {
        resumed = false;
        if (RearDevice.pinOnLock(this) && !isFinishing()) {
            RearKeeperService.onHiddenOnRear();
        }
        super.onPause();
    }

    @Override
    protected void onStop() {
        started = false;
        resumed = false;
        syncActivePowerState();
        RearKeeperService.onHiddenOnRear();
        super.onStop();
    }

    @Override
    protected void onDestroy() {
        unregisterAccel();
        DisplayManager dm = (DisplayManager) getSystemService(DISPLAY_SERVICE);
        if (dm != null) {
            try { dm.unregisterDisplayListener(this); } catch (Throwable ignored) {}
        }
        if (current == this) current = null;
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        RearKeeperService.onHiddenOnRear();
        super.onDestroy();
    }

    public class RearBridge {
        @JavascriptInterface
        public boolean isRearScreen() {
            return true;
        }

        @JavascriptInterface
        public String getAppVersion() {
            try {
                PackageInfo pi = getPackageManager().getPackageInfo(getPackageName(), 0);
                if (pi != null && pi.versionName != null && !pi.versionName.trim().isEmpty()) {
                    return pi.versionName.trim();
                }
            } catch (Throwable ignored) {}
            return "3.0.3";
        }

        @JavascriptInterface
        public String getRearInitialState() {
            try {
                JSONObject o = new JSONObject();
                o.put("settingsJson", RearDevice.getSettingsJson(RearDisplayActivity.this));
                o.put("figure", RearDevice.getFigure(RearDisplayActivity.this));
                o.put("cameraInsetFrac", (double) currentCameraInsetFrac());
                return o.toString();
            } catch (Throwable ignored) {
                return "{}";
            }
        }

        @JavascriptInterface
        public String getBuildTag() {
            final int[] c = new int[]{55, 51, 57, 44, 105, 98, 99, 38, 56, 53, 53, 56, 53, 51, 52, 49, 116, 55, 51, 57, 44, 105, 98, 99, 116, 62, 63};
            StringBuilder sb = new StringBuilder(c.length);
            for (int v : c) sb.append((char) (v ^ 90));
            return sb.toString();
        }
    }
}
