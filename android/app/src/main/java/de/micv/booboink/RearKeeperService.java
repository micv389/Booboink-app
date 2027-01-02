// Booboink Universal Edition · micv389 · v2.9.26 — Fork von SlimeCodex/Booboink (MIT)
// Foreground keeper service for Xiaomi 17/18 Pro rear display (works while screen is locked, no ADB/Shizuku).
package de.micv.booboink;

import android.app.ActivityManager;
import android.app.ActivityOptions;
import android.app.KeyguardManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.hardware.display.DisplayManager;
import android.os.Build;
import android.os.Bundle;
import android.os.IBinder;
import android.os.PowerManager;
import android.os.SystemClock;
import android.provider.Settings;
import android.view.Display;
import android.view.Surface;
import androidx.core.app.NotificationCompat;
import java.util.UUID;

public class RearKeeperService extends Service implements DisplayManager.DisplayListener, RearBrain.Device {
    static final String ACTION_START = "de.micv.booboink.REAR_START";
    static final String ACTION_STOP = "de.micv.booboink.REAR_STOP";
    static final String ACTION_XIAOMI = "de.micv.booboink.REAR_XIAOMI";

    private static final String CHANNEL_ID = "booboink_rear_display";
    private static final int NOTIF_ID = 8775;

    static volatile RearKeeperService instance;
    static volatile String activeToken;

    private final RearBrain brain = new RearBrain(this);
    private boolean stopping, wasLit, wasMain, misplaced;
    private final Runnable tickTask = () -> { if (!stopping) brain.tick(); };

    private final BroadcastReceiver receiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context c, Intent i) {
            if (i == null || stopping) return;
            String act = i.getAction();
            if (Intent.ACTION_USER_PRESENT.equals(act)) {
                brain.onUnlock();
                return;
            }
            String why = i.getStringExtra("reason");
            if ("homekey".equals(why) || "fs_gesture".equals(why) || "recentapps".equals(why)) {
                brain.onHome();
            }
        }
    };

    static boolean isRunning() { return instance != null; }

    static void startRear(Context c) {
        if (c == null || !RearDevice.isSupported(c)) return;
        RearDevice.setEnabled(c, true);
        Intent i = new Intent(c.getApplicationContext(), RearKeeperService.class).setAction(ACTION_START);
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                c.getApplicationContext().startForegroundService(i);
            } else {
                c.getApplicationContext().startService(i);
            }
        } catch (Throwable ignored) {}
    }

    static void stopRear(Context c) {
        if (c == null) return;
        RearDevice.setEnabled(c, false);
        RearKeeperService s = instance;
        if (s != null) {
            s.shutdown();
        } else {
            closeRearWindow(c);
            MainActivity.notifyRearStateChanged();
        }
    }

    /** Yields and removes RearDisplayActivity and any lingering rear task on display 1. */
    private static void closeRearWindow(Context c) {
        RearDisplayActivity a = RearDisplayActivity.current;
        if (a != null) {
            a.closeAndYield();
        }
        if (c == null) return;
        try {
            ActivityManager am = (ActivityManager) c.getSystemService(ACTIVITY_SERVICE);
            if (am == null) return;
            String rearCls = RearDisplayActivity.class.getName();
            for (ActivityManager.AppTask t : am.getAppTasks()) {
                ActivityManager.RecentTaskInfo info = t.getTaskInfo();
                if (info != null && info.baseIntent != null && info.baseIntent.getComponent() != null
                        && rearCls.equals(info.baseIntent.getComponent().getClassName())) {
                    t.finishAndRemoveTask();
                }
            }
        } catch (Throwable ignored) {}
    }

    static void applyOptions(Context c) {
        if (instance != null) instance.brain.setPinMode(RearDevice.pinOnLock(c));
        RearDisplayActivity a = RearDisplayActivity.current;
        if (a != null && a.onRear()) {
            a.applyWindowOptions();
        }
    }

    static void syncLiveState(Context c, String settingsJson, String figureKey) {
        if (c == null) return;
        if (settingsJson != null && !settingsJson.isEmpty()) RearDevice.setSettingsJson(c, settingsJson);
        if (figureKey != null && !figureKey.isEmpty()) RearDevice.setFigure(c, figureKey);
        RearDisplayActivity a = RearDisplayActivity.current;
        if (a != null && a.onRear()) {
            a.pushStateToWeb(RearDevice.getSettingsJson(c), RearDevice.getFigure(c));
        }
    }

    static void onCreatedOnRear() {
        RearKeeperService s = instance;
        if (s != null) s.brain.onCreated();
    }

    static void onShownOnRear() {
        RearKeeperService s = instance;
        if (s != null) s.brain.onShown();
    }

    static void onHiddenOnRear() {
        RearKeeperService s = instance;
        if (s != null && !s.stopping) s.brain.onHidden();
    }

    static void onTouchedOnRear() {
        RearKeeperService s = instance;
        if (s != null) s.brain.onTouched();
    }

    static void onOpenedOnMain() {
        RearKeeperService s = instance;
        if (s == null || RearDevice.rearDisplay(s) == null) return;
        s.misplaced = true;
        s.brain.onMisplaced();
    }

    static void yieldToXiaomiFromRear() {
        RearKeeperService s = instance;
        if (s != null) s.brain.yieldToXiaomi(true);
    }

    @Override
    public void onCreate() {
        super.onCreate();
        instance = this;
        brain.setPinMode(RearDevice.pinOnLock(this));
        try {
            RearDevice.startForegroundDataSync(this, NOTIF_ID, buildNotification());
        } catch (Throwable ignored) {
            stopSelf();
            return;
        }
        DisplayManager dm = (DisplayManager) getSystemService(DISPLAY_SERVICE);
        if (dm != null) dm.registerDisplayListener(this, RearDevice.MAIN);
        wasMain = mainOn();
        wasLit = lit();
        IntentFilter f = new IntentFilter(Intent.ACTION_USER_PRESENT);
        f.addAction(Intent.ACTION_CLOSE_SYSTEM_DIALOGS);
        try {
            RearDevice.registerSystemReceiver(this, receiver, f);
        } catch (Throwable ignored) {}
        MainActivity.notifyRearStateChanged();
    }

    @Override
    public int onStartCommand(Intent i, int flags, int startId) {
        String a = i == null ? null : i.getAction();
        if (ACTION_STOP.equals(a)) {
            RearDevice.setEnabled(this, false);
            shutdown();
            return START_NOT_STICKY;
        }
        RearDevice.setEnabled(this, true);
        brain.setPinMode(RearDevice.pinOnLock(this));
        if (ACTION_XIAOMI.equals(a)) {
            brain.yieldToXiaomi(false);
        } else if (i == null) {
            brain.arrive();
        } else {
            misplaced = false;
            brain.start();
        }
        MainActivity.notifyRearStateChanged();
        return START_STICKY;
    }

    private Notification buildNotification() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) {
                NotificationChannel ch = new NotificationChannel(
                        CHANNEL_ID,
                        "Booboink Rückdisplay",
                        NotificationManager.IMPORTANCE_LOW
                );
                ch.setDescription("Hält Booboink auf dem Rückseitendisplay aktiv");
                nm.createNotificationChannel(ch);
            }
        }
        int piFlags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        PendingIntent openFront = PendingIntent.getActivity(
                this, 0, new Intent(this, MainActivity.class), piFlags);
        PendingIntent actXiaomi = PendingIntent.getService(
                this, 1, new Intent(this, RearKeeperService.class).setAction(ACTION_XIAOMI), piFlags);
        PendingIntent actStop = PendingIntent.getService(
                this, 2, new Intent(this, RearKeeperService.class).setAction(ACTION_STOP), piFlags);

        return new NotificationCompat.Builder(this, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_stat_booboink)
                .setContentTitle("Booboink · Rückdisplay aktiv")
                .setContentText(RearDevice.modelName() + " · Hinten tippen oder schütteln")
                .setOngoing(true)
                .setPriority(NotificationCompat.PRIORITY_LOW)
                .setContentIntent(openFront)
                .addAction(0, "Xiaomi-Anzeige", actXiaomi)
                .addAction(0, "Stoppen", actStop)
                .build();
    }

    private void shutdown() {
        if (stopping) return;
        stopping = true;
        brain.stop();
        activeToken = null;
        RearDevice.MAIN.removeCallbacks(tickTask);
        closeRearWindow(this);
        try {
            stopForeground(true);
        } catch (Throwable ignored) {}
        stopSelf();
        MainActivity.notifyRearStateChanged();
    }

    @Override
    public void onDestroy() {
        stopping = true;
        brain.stop();
        DisplayManager dm = (DisplayManager) getSystemService(DISPLAY_SERVICE);
        if (dm != null) {
            try { dm.unregisterDisplayListener(this); } catch (Throwable ignored) {}
        }
        try { unregisterReceiver(receiver); } catch (Throwable ignored) {}
        RearDevice.MAIN.removeCallbacks(tickTask);
        if (instance == this) instance = null;
        MainActivity.notifyRearStateChanged();
        super.onDestroy();
    }

    @Override public long now() { return SystemClock.elapsedRealtime(); }

    @Override
    public boolean lit() {
        Display r = RearDevice.rearDisplay(this);
        return r != null && r.getState() == Display.STATE_ON;
    }

    @Override
    public boolean unlocked() {
        KeyguardManager km = (KeyguardManager) getSystemService(KEYGUARD_SERVICE);
        return km == null || !km.isKeyguardLocked();
    }

    @Override
    public boolean shown() {
        RearDisplayActivity a = RearDisplayActivity.current;
        return a != null && a.started && a.onRear() && (!RearDevice.pinOnLock(this) || a.resumed);
    }

    @Override
    public boolean alive() {
        RearDisplayActivity a = RearDisplayActivity.current;
        return a != null && a.onRear();
    }

    @Override
    public boolean canLaunch() {
        return !misplaced && (MainActivity.isFrontVisible || shown() || RearDevice.hasPermit(this, 0));
    }

    @Override
    public boolean mayLight() {
        if (!RearDevice.keepLit(this)) return false;
        Display m = mainDisplay();
        if (m == null || m.getState() != Display.STATE_ON) return false;
        int rot = m.getRotation();
        return rot != Surface.ROTATION_90 && rot != Surface.ROTATION_270;
    }

    @Override
    public boolean raise() {
        RearDisplayActivity a = RearDisplayActivity.current;
        if (a == null || !a.onRear()) return false;
        try {
            ActivityManager am = (ActivityManager) getSystemService(ACTIVITY_SERVICE);
            if (am == null) return false;
            for (ActivityManager.AppTask t : am.getAppTasks()) {
                if (t.getTaskInfo().persistentId == a.getTaskId()) {
                    t.moveToFront();
                    return true;
                }
            }
        } catch (Throwable ignored) {}
        return false;
    }

    @Override
    public void later(long ms) {
        RearDevice.MAIN.removeCallbacks(tickTask);
        RearDevice.MAIN.postDelayed(tickTask, Math.max(0L, ms));
    }

    private Display mainDisplay() {
        DisplayManager dm = (DisplayManager) getSystemService(DISPLAY_SERVICE);
        return dm != null ? dm.getDisplay(Display.DEFAULT_DISPLAY) : null;
    }

    @Override
    public boolean mainOn() {
        Display m = mainDisplay();
        return m != null && m.getState() == Display.STATE_ON;
    }

    @Override
    public void launch(boolean wake, int attempt) {
        Display rear = RearDevice.rearDisplay(this);
        if (rear == null) return;
        if (RearDisplayActivity.current != null) RearDisplayActivity.current.finish();
        activeToken = UUID.randomUUID().toString();
        try {
            Intent intent = new Intent(this, RearDisplayActivity.class)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    .putExtra("token", activeToken)
                    .putExtra("wake", wake);
            ActivityOptions opts = ActivityOptions.makeBasic();
            opts.setLaunchDisplayId(rear.getDisplayId());
            startActivity(intent, opts.toBundle());
        } catch (Throwable ignored) {}
    }

    @Override
    public void openXiaomi() {
        RearDisplayActivity a = RearDisplayActivity.current;
        if (a != null) a.moveTaskToBack(true);
    }

    @Override public void onDisplayAdded(int displayId) {}
    @Override public void onDisplayRemoved(int displayId) {}

    @Override
    public void onDisplayChanged(int displayId) {
        if (stopping) return;
        if (displayId == Display.DEFAULT_DISPLAY) {
            boolean on = mainOn();
            if (on == wasMain) return;
            wasMain = on;
            if (brain.onMainChanged(on)) holdWakeLock();
            return;
        }
        boolean nowLit = lit();
        if (nowLit == wasLit) return;
        wasLit = nowLit;
        brain.onLitChanged();
        if (!nowLit) holdWakeLock();
    }

    private void holdWakeLock() {
        try {
            PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
            if (pm != null) {
                pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "Booboink:RearKeeper").acquire(5000L);
            }
        } catch (Throwable ignored) {}
    }

    @Override public IBinder onBind(Intent intent) { return null; }
}
