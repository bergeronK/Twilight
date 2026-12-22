package info.twilyte.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.Shader;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Twilyte's Home Screen widgets: the next twilight, and the nights ahead.
 * They compute nothing: the page writes two weeks of its sky, words and
 * colours included ({@code widgetData} in index.html), and these pick the
 * part for the moment, so they work offline and never start the app.
 *
 * <p>Redrawn when the page writes something new, and as each stage passes, by
 * an ordinary alarm that doesn't wake the phone and needs no permission: it
 * may come some minutes late, so a widget says when a stage is and never
 * counts down to it.
 */
public abstract class TwilyteWidgets extends AppWidgetProvider {

    static final String PREFS = "twilyte_widget", KEY = "json", TICK = "info.twilyte.app.WIDGET_TICK";
    private static final int WHITE = 0xFFFFFFFF, BRASS = 0xFFE8B563;
    private static final long DAY = 86400000L;

    /** The next stage of twilight; wider, with tonight beside it. */
    public static class Next extends TwilyteWidgets {
        @Override
        RemoteViews draw(Context c, JSONObject s, long now, int w, int h) {
            return next(c, s, now, w, h);
        }
    }

    /** Seven nights, each with its Moon and its score. */
    public static class Nights extends TwilyteWidgets {
        @Override
        RemoteViews draw(Context c, JSONObject s, long now, int w, int h) {
            return nights(c, s, now, w, h);
        }
    }

    abstract RemoteViews draw(Context c, JSONObject s, long now, int w, int h);

    static void store(Context c, String json) {
        SharedPreferences p = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        if (json.equals(p.getString(KEY, null))) return;
        p.edit().putString(KEY, json).apply();
        for (Class<?> k : new Class<?>[] { Next.class, Nights.class }) {
            c.sendBroadcast(new Intent(c, k).setAction(TICK));
        }
    }

    private static JSONObject read(Context c) {
        try {
            return new JSONObject(c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, ""));
        } catch (JSONException e) {
            return null;
        }
    }

    @Override
    public void onReceive(Context c, Intent i) {
        if (TICK.equals(i.getAction())) {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            int[] ids = m.getAppWidgetIds(new ComponentName(c, getClass()));
            if (ids.length > 0) onUpdate(c, m, ids);
        } else {
            super.onReceive(c, i);
        }
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        JSONObject s = read(c);
        long now = System.currentTimeMillis();
        for (int id : ids) {
            Bundle o = m.getAppWidgetOptions(id);
            // Upright, a widget is its least width by its greatest height.
            int w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0), h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
            RemoteViews v = draw(c, s, now, w > 0 ? w : 160, h > 0 ? h : 110);
            // A tap opens the app; on a locked widget, at the Pro sheet
            // (WIDGET_PRO_URL in index.html).
            Intent open = s != null && s.optBoolean("locked")
                ? new Intent(Intent.ACTION_VIEW, Uri.parse("twilyte://pro"), c, MainActivity.class)
                : new Intent(c, MainActivity.class).setAction(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
            v.setOnClickPendingIntent(R.id.w_root, PendingIntent.getActivity(c, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
            m.updateAppWidget(id, v);
        }
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        long at = nextChange(s, now);
        if (am != null && at > 0) am.set(AlarmManager.RTC, at + 1000, tick(c));
    }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) {
        onUpdate(c, m, new int[] { id });
    }

    @Override
    public void onDisabled(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.cancel(tick(c));
    }

    private PendingIntent tick(Context c) {
        return PendingIntent.getBroadcast(c, 0, new Intent(c, getClass()).setAction(TICK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    // ---- What to show at a moment --------------------------------------

    /** The stage still to come, or null: none left, or none at all near a pole. */
    static JSONObject stageAt(JSONObject s, long now) {
        JSONArray a = s.optJSONArray("stages");
        for (int i = 0; a != null && i < a.length(); i++) {
            if (a.optJSONObject(i).optLong("at") > now) return a.optJSONObject(i);
        }
        return null;
    }

    /** The index of the night in progress, or to come. */
    static int nightAt(JSONObject s, long now) {
        JSONArray a = s.optJSONArray("nights");
        int k = 0;
        for (int i = 0; a != null && i < a.length(); i++) if (a.optJSONObject(i).optLong("t") <= now) k = i;
        return k;
    }

    static long nextChange(JSONObject s, long now) {
        if (s == null || s.optBoolean("locked")) return 0;
        long best = Long.MAX_VALUE;
        for (String key : new String[] { "stages", "nights" }) {
            JSONArray a = s.optJSONArray(key);
            for (int i = 0; a != null && i < a.length(); i++) {
                long t = a.optJSONObject(i).optLong(key.equals("stages") ? "at" : "t");
                if (t > now) best = Math.min(best, t);
            }
        }
        long until = s.optLong("until");
        if (until > now) best = Math.min(best, until);
        return best == Long.MAX_VALUE ? 0 : best;
    }

    /** Two lines instead of a sky: locked, never opened, or too old; else null. */
    static String[] message(JSONObject s, long now) {
        if (s == null) return new String[] { "Twilyte", "Open the app once, so this knows your sky." };
        if (s.optBoolean("locked")) return new String[] { "Twilyte Pro", "Tap to unlock the widgets." };
        JSONArray nights = s.optJSONArray("nights"), stages = s.optJSONArray("stages");
        int n = nights == null ? 0 : nights.length();
        boolean old = n == 0 || now > nights.optJSONObject(n - 1).optLong("t") + DAY || (stages != null && stages.length() > 0 && stageAt(s, now) == null);
        return old ? new String[] { "Twilyte", "Open the app to bring this up to date." } : null;
    }

    // ---- Drawing --------------------------------------------------------

    static RemoteViews next(Context c, JSONObject s, long now, int w, int h) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_next);
        String[] msg = message(s, now);
        JSONObject stage = msg == null ? stageAt(s, now) : null;
        v.setImageViewBitmap(R.id.w_sky, sky(c, stage == null ? null : stage.optJSONArray("sky"), w, h));
        v.setViewVisibility(R.id.w_tonight, msg == null && w >= 230 ? View.VISIBLE : View.GONE);
        if (msg != null) {
            say(v, msg);
            return v;
        }
        JSONObject n = s.optJSONArray("nights").optJSONObject(nightAt(s, now));
        v.setTextViewText(R.id.w_place, s.optString("place"));
        // Too short for all four lines: tonight matters more than the place.
        v.setViewVisibility(R.id.w_place, w < 230 && h < 124 ? View.GONE : View.VISIBLE);
        v.setTextViewText(R.id.w_stage, stage == null ? n.optString("dark") : stage.optString("next"));
        v.setTextViewText(R.id.w_time, stage == null ? "" : stage.optString("time"));
        v.setViewVisibility(R.id.w_time, stage == null ? View.GONE : View.VISIBLE);
        v.setViewVisibility(R.id.w_line, View.VISIBLE);
        boolean scored = now < s.optLong("until") && n.has("score");
        String verdict = scored ? n.optString("word") + ", " + n.optInt("score") : n.optString("moon");
        // Alone, one line of tonight under the time; wide, its own column.
        v.setTextViewText(R.id.w_line, w >= 230 ? "" : scored ? "Tonight: " + verdict : verdict);
        v.setTextViewText(R.id.w_verdict, verdict);
        v.setTextColor(R.id.w_verdict, scored && n.optInt("score") >= 60 ? BRASS : WHITE);
        String why = n.optString("why");
        v.setTextViewText(R.id.w_why, scored && !why.isEmpty() ? Character.toUpperCase(why.charAt(0)) + why.substring(1) : "");
        v.setViewVisibility(R.id.w_why, scored ? View.VISIBLE : View.GONE);
        v.setTextViewText(R.id.w_dark, n.optString("dark"));
        v.setTextViewText(R.id.w_moonline, scored ? n.optString("moon") : "");
        v.setImageViewBitmap(R.id.w_moon, moon(c, n, 26));
        return v;
    }

    private static final int[] COL = { R.id.w_c0, R.id.w_c1, R.id.w_c2, R.id.w_c3, R.id.w_c4, R.id.w_c5, R.id.w_c6 };
    private static final int[] COL_DAY = { R.id.w_d0, R.id.w_d1, R.id.w_d2, R.id.w_d3, R.id.w_d4, R.id.w_d5, R.id.w_d6 };
    private static final int[] COL_MOON = { R.id.w_m0, R.id.w_m1, R.id.w_m2, R.id.w_m3, R.id.w_m4, R.id.w_m5, R.id.w_m6 };
    private static final int[] COL_NUM = { R.id.w_n0, R.id.w_n1, R.id.w_n2, R.id.w_n3, R.id.w_n4, R.id.w_n5, R.id.w_n6 };

    static RemoteViews nights(Context c, JSONObject s, long now, int w, int h) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_nights);
        String[] msg = message(s, now);
        v.setImageViewBitmap(R.id.w_sky, sky(c, null, w, h));
        v.setViewVisibility(R.id.w_message, msg == null ? View.GONE : View.VISIBLE);
        v.setViewVisibility(R.id.w_week, msg == null ? View.VISIBLE : View.GONE);
        if (msg != null) {
            say(v, msg);
            return v;
        }
        JSONArray a = s.optJSONArray("nights");
        int from = nightAt(s, now), best = 0;
        boolean scored = now < s.optLong("until");
        for (int i = 0; i < 7; i++) {
            JSONObject n = a.optJSONObject(from + i);
            if (scored && n != null) best = Math.max(best, n.optInt("score", 0));
        }
        // The short ones drop the heading, then the Moons, before they'd clip.
        v.setViewVisibility(R.id.w_top, h < 124 ? View.GONE : View.VISIBLE);
        v.setTextViewText(R.id.w_head, s.optString("place"));
        v.setTextViewText(R.id.w_unit, scored ? "Clear and dark, out of 100" : "Hours dark, no Moon");
        for (int i = 0; i < 7; i++) {
            JSONObject n = a.optJSONObject(from + i);
            v.setViewVisibility(COL[i], n == null ? View.INVISIBLE : View.VISIBLE);
            if (n == null) continue;
            boolean has = scored && n.has("score"), top = has && best >= 40 && n.optInt("score") == best;
            v.setTextViewText(COL_DAY[i], i == 0 ? "Now" : n.optString("day"));
            v.setViewVisibility(COL_MOON[i], h < 96 ? View.GONE : View.VISIBLE);
            v.setImageViewBitmap(COL_MOON[i], moon(c, n, 24));
            v.setTextViewText(COL_NUM[i], has ? String.valueOf(n.optInt("score")) : scored ? "\u2013" : String.valueOf(Math.round(n.optDouble("hours"))));
            v.setTextColor(COL_NUM[i], top ? BRASS : WHITE);
            v.setContentDescription(COL[i], (i == 0 ? "Tonight" : n.optString("day")) + ": "
                + (has ? n.optInt("score") + " out of 100, " + n.optString("why") : n.optString("dark") + ". " + n.optString("moon")));
        }
        return v;
    }

    private static void say(RemoteViews v, String[] msg) {
        v.setTextViewText(R.id.w_place, "");
        v.setTextViewText(R.id.w_stage, msg[0]);
        v.setViewVisibility(R.id.w_time, View.GONE);
        v.setTextViewText(R.id.w_line, msg[1]);
        v.setViewVisibility(R.id.w_line, View.VISIBLE);
    }

    /** The sky as a rounded picture, darkened a little so white words read. */
    static Bitmap sky(Context c, JSONArray hex, int wDp, int hDp) {
        float d = Math.min(2f, c.getResources().getDisplayMetrics().density);
        int w = Math.max(1, Math.round(Math.min(wDp, 480) * d)), h = Math.max(1, Math.round(Math.min(hDp, 320) * d));
        int[] col = { 0xFF0A0C1C, 0xFF141832, 0xFF26284A };
        for (int i = 0; hex != null && i < 3; i++) col[i] = Color.parseColor(hex.optString(i, "#141832"));
        Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas g = new Canvas(b);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.DITHER_FLAG);
        float r = 16 * d;
        if (Build.VERSION.SDK_INT >= 31) {
            float full = c.getResources().getDimension(android.R.dimen.system_app_widget_background_radius);
            r = full / c.getResources().getDisplayMetrics().density * d;
        }
        RectF all = new RectF(0, 0, w, h);
        p.setShader(new LinearGradient(0, 0, 0, h, col, null, Shader.TileMode.CLAMP));
        g.drawRoundRect(all, r, r, p);
        p.setShader(new LinearGradient(0, 0, 0, h, 0x38000000, 0x75000000, Shader.TileMode.CLAMP));
        g.drawRoundRect(all, r, r, p);
        return b;
    }

    /** The Moon as it is lit: half a disc, and the terminator's ellipse. */
    static Bitmap moon(Context c, JSONObject n, int dp) {
        int size = Math.round(dp * Math.max(2f, c.getResources().getDisplayMetrics().density));
        Bitmap b = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
        Canvas g = new Canvas(b);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        float r = size / 2f;
        double k = n.optDouble("illum", 0);
        p.setColor(0x29FFFFFF);
        g.drawCircle(r, r, r, p);
        if (k > 0.005) {
            double w = (1 - 2 * k) * r;
            Path path = new Path();
            path.moveTo(r, 0);
            for (int i = 1; i <= 40; i++) {
                double a = Math.PI * i / 40;
                path.lineTo((float) (r + r * Math.sin(a)), (float) (r - r * Math.cos(a)));
            }
            for (int i = 40; i >= 0; i--) {
                double a = Math.PI * i / 40;
                path.lineTo((float) (r + w * Math.sin(a)), (float) (r - r * Math.cos(a)));
            }
            path.close();
            if (!n.optBoolean("right", true)) g.scale(-1, 1, r, r);
            p.setColor(0xFFF1EAD8);
            g.drawPath(path, p);
        }
        return b;
    }
}
