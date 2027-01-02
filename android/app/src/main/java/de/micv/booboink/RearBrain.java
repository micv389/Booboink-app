// Booboink Universal Edition · micv389 · v2.9.26 — Fork von SlimeCodex/Booboink (MIT)
// Rear-display window arbitration & lockscreen reclamation state machine (inspired by Rueckdisplay-Mod, MIT).
package de.micv.booboink;

final class RearBrain {
    private static final int MAX_FAILS = 4, MAX_LOSSES = 3, MAX_STARTS = 6, MAX_RAISES = 60, LIFTS = 3;
    private static final long LAUNCH_MS = 3500, DARK_MS = 150, LOOK_MS = 2500, UNLOCK_MS = 500, TOUCH_MS = 2500;
    private static final long NEVER = -1000000L;

    interface Device {
        long now();
        boolean lit();
        boolean unlocked();
        boolean mainOn();
        boolean shown();
        boolean alive();
        boolean canLaunch();
        boolean mayLight();
        boolean raise();
        void launch(boolean wake, int attempt);
        void openXiaomi();
        void later(long ms);
    }

    private final Device d;
    private boolean yielding, byUser, seenLit, launching, launchWake, stopped;
    private boolean blind, owed, doubt, asked, lockedStart, pinMode;
    private long yieldAt, darkAt = -1, lastLaunch, shownAt, claimUntil = -1, freeUntil = NEVER, pauseUntil = NEVER;
    private long touchedAt = NEVER, pinBurstAt = NEVER;
    private int fails, losses, darkTries, lifts, pinBurst;
    private final Brake starts = new Brake(MAX_STARTS);
    private final Brake raises = new Brake(MAX_RAISES);

    RearBrain(Device d) { this.d = d; }

    void setPinMode(boolean on) { pinMode = on; }
    void stop() { stopped = true; }

    void start() {
        reset();
        asked = true;
        pauseUntil = NEVER;
        starts.count = 0;
        launch(true);
    }

    void arrive() {
        reset();
        owed = true;
        d.later(0);
    }

    private void reset() {
        fails = 0;
        losses = 0;
        yielding = false;
        launching = false;
        darkTries = 0;
        asked = false;
    }

    void yieldToXiaomi(boolean touched) {
        if (stopped) return;
        if (yielding && byUser && d.now() - yieldAt < 2500) return;
        if (touched && !d.lit()) blind = true;
        yieldTo(true);
        d.openXiaomi();
        d.later(1500);
    }

    void onCreated() { launching = false; asked = false; fails = 0; }

    void onShown() {
        launching = false;
        yielding = false;
        shownAt = d.now();
        if (d.lit()) {
            darkTries = 0;
            lifts = 0;
            owed = false;
            doubt = false;
            losses = 0;
        }
    }

    void onTouched() {
        touchedAt = d.now();
        if (pinMode) freeUntil = Math.max(freeUntil, touchedAt + 6000);
    }

    void onHidden() {
        if (!stopped) d.later(pinMode && !yielding && d.lit() ? 220 : 900);
    }

    void onLitChanged() {
        if (stopped) return;
        boolean lit = d.lit();
        long now = d.now();
        lifts = 0;
        if (lit) {
            freeUntil = now + LOOK_MS;
            if (pinMode && !yielding) doubt = true;
        } else {
            doubt = true;
            freeUntil = now - touchedAt < TOUCH_MS ? now + TOUCH_MS : NEVER;
        }
        d.later(lit && (owed || doubt) ? 0 : 300);
    }

    boolean onMainChanged(boolean on) {
        if (stopped || on) return false;
        if (pinMode) doubt = true;
        if (!owed && !doubt) return false;
        d.later(350);
        return true;
    }

    void onUnlock() {
        if (stopped) return;
        reset();
        doubt = true;
        claimUntil = d.now() + 4000;
        if (owed) freeUntil = Math.max(freeUntil, d.now() + UNLOCK_MS);
        d.later(owed ? 50 : 700);
    }

    void onHome() {
        if (stopped) return;
        doubt = true;
        claimUntil = d.now() + 2500;
        if (!yielding) d.later(900);
    }

    void onMisplaced() {
        launching = false;
        asked = false;
        owed = true;
        fails = MAX_FAILS;
    }

    private void yieldTo(boolean user) {
        yielding = true;
        byUser = user;
        seenLit = false;
        darkAt = -1;
        launching = false;
        asked = false;
        darkTries = 0;
        yieldAt = d.now();
    }

    void tick() {
        if (stopped) return;
        long now = d.now();
        if (launching) {
            long left = LAUNCH_MS - (now - lastLaunch);
            if (left > 0) { d.later(left); return; }
            launching = false;
            if (lockedStart) { owed = true; return; }
            if (++fails >= MAX_FAILS) { asked = false; return; }
            fetch(launchWake);
            return;
        }
        if (yielding) { yieldTick(now); return; }
        if (d.shown()) {
            if (d.lit()) { owed = false; doubt = false; }
            return;
        }
        if (fails >= MAX_FAILS || losses >= MAX_LOSSES) return;
        if (d.lit()) { darkTries = 0; covered(now); }
        else if (!d.alive() || doubt || owed) fetch(false);
    }

    private void covered(long now) {
        if (owed || doubt || now < claimUntil) { fetch(false); return; }
        if (pinMode) {
            if (now - pinBurstAt > 15000) { pinBurst = 0; pinBurstAt = now; }
            if (pinBurst < 6) {
                pinBurst++;
                freeUntil = Math.max(freeUntil, now + 2500);
                fetch(false);
                return;
            }
        }
        losses = now - shownAt < 5000 ? losses + 1 : 0;
        if (losses >= MAX_LOSSES) return;
        yieldTo(false);
        d.later(2000);
    }

    private void yieldTick(long now) {
        if (d.shown()) {
            if (now - yieldAt < 4000) { d.later(1000); return; }
            yielding = false;
            return;
        }
        if (blind || d.lit()) { seenLit = true; darkAt = -1; d.later(2000); return; }
        if (!seenLit && now - yieldAt < 5000) { d.later(700); return; }
        if (darkAt < 0) darkAt = now;
        long wait = DARK_MS - (now - darkAt);
        if (wait > 0) d.later(wait); else comeBack();
    }

    private void comeBack() {
        yielding = false;
        if (byUser && d.unlocked() && d.mayLight()) {
            launch(true);
            return;
        }
        owed = true;
        d.later(0);
    }

    private void fetch(boolean wake) {
        if (asked) { launch(wake); return; }
        if (d.mainOn() && d.now() > freeUntil) {
            owed = true;
            return;
        }
        if (lift()) return;
        if (!d.unlocked()) { owed = true; return; }
        if (!d.lit() && darkTries >= 2) { owed = true; return; }
        launch(wake);
    }

    private boolean lift() {
        boolean lit = d.lit();
        if (!d.alive() || (lit ? lifts >= 2 : darkTries >= LIFTS) || raises.pull(d.now()) || !d.raise()) return false;
        if (lit) { lifts++; d.later(350); return true; }
        if (++darkTries < LIFTS) d.later(900); else { owed = false; doubt = false; }
        return true;
    }

    private void launch(boolean wake) {
        if (!d.canLaunch()) { asked = false; owed = true; return; }
        long now = d.now();
        if (!asked && tooMany(now)) { owed = true; return; }
        launching = true;
        launchWake = wake;
        lastLaunch = now;
        lockedStart = !d.unlocked();
        if (!d.lit()) darkTries++;
        d.launch(wake, fails);
        d.later(LAUNCH_MS);
    }

    private boolean tooMany(long now) {
        if (now < pauseUntil) return true;
        if (!starts.pull(now)) return false;
        pauseUntil = now + 300000L;
        return true;
    }

    private static final class Brake {
        private final long[] at;
        int count;
        Brake(int max) { at = new long[max]; }
        boolean pull(long now) {
            int i = count % at.length;
            if (count >= at.length && now - at[i] < 60000L) return true;
            at[i] = now;
            count++;
            return false;
        }
    }
}
