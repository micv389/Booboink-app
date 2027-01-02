// Booboink Universal Edition · micv389 · v2.9.26 — Fork von SlimeCodex/Booboink (MIT)
// Xiaomi 17 Pro / 17 Pro Max / 18 Pro / 18 Pro Max rear-display detection & HyperOS permission helper
// (inspired by micv389/Rueckdisplay-Mod, MIT License — zero ADB, zero Shizuku, zero Root).
package de.micv.booboink;

import android.app.Activity;
import android.app.AppOpsManager;
import android.app.Notification;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.hardware.display.DisplayManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.Process;
import android.provider.Settings;
import android.util.DisplayMetrics;
import android.view.Display;
import java.lang.reflect.Method;
import java.util.Locale;

final class RearDevice {
    static final Handler MAIN = new Handler(Looper.getMainLooper());
    static final int MODEL_UNKNOWN = 0;
    static final int MODEL_17_PRO = 1;
    static final int MODEL_17_PRO_MAX = 2;
    static final int MODEL_18_PRO = 3;
    static final int MODEL_18_PRO_MAX = 4;

    private static final String PREFS = "booboink_rear_prefs";
    private static final int OP_BG_WINDOWS = 10021;
    private static final int OP_AUTOSTART = 10008;
    private static final String MIUI_GUARD = "com.miui.securitycenter";

    private static final String[] MARKET_PROPS = {
            "ro.product.marketname",
            "ro.product.odm.marketname",
            "ro.product.vendor.marketname",
            "ro.product.system.marketname"
    };

    private static int cachedModel = -1;

    static SharedPreferences prefs(Context c) {
        return c.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static int model() {
        if (cachedModel >= 0) return cachedModel;
        cachedModel = detectModel();
        return cachedModel;
    }

    static String modelName() {
        switch (model()) {
            case MODEL_17_PRO: return "Xiaomi 17 Pro";
            case MODEL_17_PRO_MAX: return "Xiaomi 17 Pro Max";
            case MODEL_18_PRO: return "Xiaomi 18 Pro";
            case MODEL_18_PRO_MAX: return "Xiaomi 18 Pro Max";
            default: {
                String m = Build.MODEL != null ? Build.MODEL.trim() : "";
                return m.isEmpty() ? "Xiaomi Rear Display" : m;
            }
        }
    }

    static boolean isCompactPro() {
        int m = model();
        return m == MODEL_17_PRO || m == MODEL_18_PRO;
    }

    private static int detectModel() {
        for (String prop : MARKET_PROPS) {
            int hit = matchMarketName(readProp(prop).toLowerCase(Locale.ROOT));
            if (hit != MODEL_UNKNOWN) return hit;
        }
        String rawModel = Build.MODEL == null ? "" : Build.MODEL.trim();
        int hit = matchMarketName(rawModel.toLowerCase(Locale.ROOT));
        if (hit != MODEL_UNKNOWN) return hit;

        String up = rawModel.toUpperCase(Locale.ROOT);
        if (up.startsWith("2611FPNFA")) return MODEL_18_PRO_MAX;
        if (up.startsWith("2609BPN61")) return MODEL_18_PRO;
        if (up.startsWith("2509FPN0B")) return MODEL_17_PRO_MAX;
        if (up.startsWith("25098PN5A")) return MODEL_17_PRO;

        String[] codes = {
                Build.DEVICE == null ? "" : Build.DEVICE,
                Build.PRODUCT == null ? "" : Build.PRODUCT
        };
        for (String raw : codes) {
            String code = raw.trim().toLowerCase(Locale.ROOT);
            if (code.equals("madrid") || code.startsWith("madrid_")) return MODEL_18_PRO_MAX;
            if (code.equals("hongkong") || code.startsWith("hongkong_")) return MODEL_18_PRO;
            if (code.equals("popsicle") || code.startsWith("popsicle_")) return MODEL_17_PRO_MAX;
            if (code.equals("pandora") || code.startsWith("pandora_")) return MODEL_17_PRO;
        }
        return MODEL_UNKNOWN;
    }

    private static int matchMarketName(String s) {
        if (s == null || s.isEmpty()) return MODEL_UNKNOWN;
        if (s.contains("18 pro max")) return MODEL_18_PRO_MAX;
        if (s.contains("18 pro")) return MODEL_18_PRO;
        if (s.contains("17 pro max")) return MODEL_17_PRO_MAX;
        if (s.contains("17 pro")) return MODEL_17_PRO;
        return MODEL_UNKNOWN;
    }

    private static String readProp(String key) {
        try {
            Class<?> sp = Class.forName("android.os.SystemProperties");
            Method get = sp.getMethod("get", String.class, String.class);
            Object v = get.invoke(null, key, "");
            return v instanceof String ? ((String) v).trim() : "";
        } catch (Throwable ignored) {
            return "";
        }
    }

    /** Finds the secondary non-private Xiaomi rear display (e.g. 904x572 or 976x596). */
    @SuppressWarnings("deprecation")
    static Display rearDisplay(Context c) {
        if (c == null) return null;
        DisplayManager dm = (DisplayManager) c.getSystemService(Context.DISPLAY_SERVICE);
        if (dm == null) return null;
        Display fallback = null;
        for (Display d : dm.getDisplays()) {
            if (d == null) continue;
            if (d.getDisplayId() == Display.DEFAULT_DISPLAY) continue;
            if ((d.getFlags() & Display.FLAG_PRIVATE) != 0) continue;
            DisplayMetrics m = new DisplayMetrics();
            d.getRealMetrics(m);
            int a = Math.max(m.widthPixels, m.heightPixels);
            int b = Math.min(m.widthPixels, m.heightPixels);
            if (a >= 860 && a <= 1040 && b >= 540 && b <= 650) return d;
            if (d.getDisplayId() == 1 && model() != MODEL_UNKNOWN) fallback = d;
        }
        return fallback;
    }

    static boolean isSupported(Context c) {
        if (c == null) return false;
        Display d = rearDisplay(c);
        if (d == null) return false;
        if (model() != MODEL_UNKNOWN) return true;
        String mfr = Build.MANUFACTURER != null ? Build.MANUFACTURER.toLowerCase(Locale.ROOT) : "";
        String brand = Build.BRAND != null ? Build.BRAND.toLowerCase(Locale.ROOT) : "";
        return mfr.contains("xiaomi") || brand.contains("xiaomi");
    }

    static boolean isEnabled(Context c) { return prefs(c).getBoolean("rear_on", false); }
    static void setEnabled(Context c, boolean on) { prefs(c).edit().putBoolean("rear_on", on).apply(); }

    static boolean avoidCamera(Context c) { return prefs(c).getBoolean("rear_avoid_cam", true); }

    /** Exact horizontal pixel width of the left camera lens column on the rear display (e.g. ~296px). */
    @SuppressWarnings("deprecation")
    static int cameraInsetPx(Context c) {
        Display d = rearDisplay(c);
        int rw = isCompactPro() ? 904 : 976;
        if (d != null) {
            DisplayMetrics m = new DisplayMetrics();
            d.getRealMetrics(m);
            int w = Math.max(m.widthPixels, m.heightPixels);
            if (w >= 600 && w <= 1600) rw = w;
            try {
                Method gm = Display.class.getMethod("getCutout");
                Object cutout = gm.invoke(d);
                if (cutout != null) {
                    Method leftM = cutout.getClass().getMethod("getSafeInsetLeft");
                    Object v = leftM.invoke(cutout);
                    if (v instanceof Integer) {
                        int inset = ((Integer) v).intValue();
                        if (inset >= Math.round(rw * 0.24f) && inset <= Math.round(rw * 0.42f)) {
                            return inset;
                        }
                    }
                }
            } catch (Throwable ignored) {}
        }
        int fallback = Math.round(rw * (isCompactPro() ? (296f / 904f) : (296f / 976f)));
        return Math.max(Math.round(rw * 0.28f), Math.min(Math.round(rw * 0.38f), fallback));
    }

    /** Fraction (0.24..0.42) of the full rear display width occupied by the left camera lens column. */
    @SuppressWarnings("deprecation")
    static float cameraInsetFraction(Context c) {
        Display d = rearDisplay(c);
        int rw = isCompactPro() ? 904 : 976;
        if (d != null) {
            DisplayMetrics m = new DisplayMetrics();
            d.getRealMetrics(m);
            int w = Math.max(m.widthPixels, m.heightPixels);
            if (w >= 600 && w <= 1600) rw = w;
        }
        int inset = cameraInsetPx(c);
        float frac = (float) inset / (float) Math.max(1, rw);
        return Math.max(0.24f, Math.min(0.42f, frac));
    }
    static void setAvoidCamera(Context c, boolean on) { prefs(c).edit().putBoolean("rear_avoid_cam", on).apply(); }

    static boolean keepLit(Context c) { return prefs(c).getBoolean("rear_lit", false); }
    static void setKeepLit(Context c, boolean on) { prefs(c).edit().putBoolean("rear_lit", on).apply(); }

    static boolean pinOnLock(Context c) { return prefs(c).getBoolean("rear_pin", true); }
    static void setPinOnLock(Context c, boolean on) { prefs(c).edit().putBoolean("rear_pin", on).apply(); }

    static String getFigure(Context c) { return prefs(c).getString("rear_figure", "front"); }
    static void setFigure(Context c, String fig) {
        if (fig == null || fig.isEmpty()) return;
        prefs(c).edit().putString("rear_figure", fig).apply();
    }

    static String getSettingsJson(Context c) { return prefs(c).getString("rear_settings_json", ""); }
    static void setSettingsJson(Context c, String json) {
        if (json == null) return;
        prefs(c).edit().putString("rear_settings_json", json).apply();
    }

    static boolean hasPermit(Context c, int which) {
        if (which == 0) {
            return Build.VERSION.SDK_INT < Build.VERSION_CODES.M || Settings.canDrawOverlays(c);
        }
        int op = which == 1 ? OP_BG_WINDOWS : OP_AUTOSTART;
        Boolean ok = checkMiuiOp(c, op);
        return ok != null ? ok : prefs(c).getBoolean("rear_perm_page_" + which, false);
    }

    private static Boolean checkMiuiOp(Context c, int op) {
        try {
            AppOpsManager aom = (AppOpsManager) c.getSystemService(Context.APP_OPS_SERVICE);
            if (aom == null) return null;
            Method m = AppOpsManager.class.getMethod("checkOpNoThrow", int.class, int.class, String.class);
            Object mode = m.invoke(aom, op, Process.myUid(), c.getPackageName());
            return mode instanceof Integer && ((Integer) mode) == AppOpsManager.MODE_ALLOWED;
        } catch (Throwable ignored) {
            return null;
        }
    }

    static void openPermitPage(Activity a, int which) {
        if (a == null) return;
        Uri self = Uri.parse("package:" + a.getPackageName());
        prefs(a).edit().putBoolean("rear_perm_page_" + which, true).apply();
        try {
            Intent intent;
            if (which == 0) {
                intent = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, self);
            } else if (which == 1) {
                intent = new Intent("miui.intent.action.APP_PERM_EDITOR")
                        .setClassName(MIUI_GUARD, "com.miui.permcenter.permissions.PermissionsEditorActivity")
                        .putExtra("extra_pkgname", a.getPackageName());
            } else {
                intent = new Intent()
                        .setClassName(MIUI_GUARD, "com.miui.permcenter.autostart.AutoStartManagementActivity");
            }
            a.startActivity(intent);
        } catch (Throwable ignored) {
            try {
                a.startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, self));
            } catch (Throwable ignored2) {}
        }
    }

    static void registerSystemReceiver(Context c, BroadcastReceiver r, IntentFilter f) {
        if (Build.VERSION.SDK_INT >= 33) {
            c.registerReceiver(r, f, Context.RECEIVER_EXPORTED);
        } else {
            c.registerReceiver(r, f);
        }
    }

    static void startForegroundDataSync(Service s, int id, Notification n) {
        if (Build.VERSION.SDK_INT >= 34) {
            s.startForeground(id, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
        } else {
            s.startForeground(id, n);
        }
    }

    private RearDevice() {}
}
