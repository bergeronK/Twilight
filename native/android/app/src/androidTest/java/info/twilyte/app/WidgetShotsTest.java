package info.twilyte.app;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;

import android.content.Context;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.RemoteViews;
import android.widget.TextView;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.util.Scanner;
import org.json.JSONObject;
import org.junit.Test;
import org.junit.runner.RunWith;

/**
 * Draws the Home Screen widgets the way a launcher does, from the page's own
 * data (scripts/test/fixtures/widget.json), and keeps the pictures for the
 * job to upload. RemoteViews fails only here: a view it doesn't allow, or an
 * id that isn't in the layout, compiles cleanly.
 */
@RunWith(AndroidJUnit4.class)
public class WidgetShotsTest {

    private static final long NOW = 1799451000000L; // 2027-01-08, 16:30 at the Grand Canyon
    private static final long HOUR = 3600000L;

    private final Context app = InstrumentationRegistry.getInstrumentation().getTargetContext();

    private JSONObject data() throws Exception {
        try (InputStream in = InstrumentationRegistry.getInstrumentation().getContext().getAssets().open("widget.json")) {
            return new JSONObject(new Scanner(in, "UTF-8").useDelimiter("\\A").next());
        }
    }

    private View shot(String name, RemoteViews v, int wDp, int hDp) throws Exception {
        return shot(app, name, v, wDp, hDp);
    }

    private View shot(Context app, String name, RemoteViews v, int wDp, int hDp) throws Exception {
        final View[] out = new View[1];
        final Exception[] bad = new Exception[1];
        InstrumentationRegistry.getInstrumentation().runOnMainSync(() -> {
            try {
                float d = app.getResources().getDisplayMetrics().density;
                int w = Math.round(wDp * d), h = Math.round(hDp * d);
                FrameLayout host = new FrameLayout(app);
                View view = v.apply(app, host);
                host.addView(view);
                host.measure(View.MeasureSpec.makeMeasureSpec(w, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(h, View.MeasureSpec.EXACTLY));
                host.layout(0, 0, w, h);
                Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
                host.draw(new Canvas(b));
                File dir = new File(app.getExternalFilesDir(null), "widgets");
                dir.mkdirs();
                try (FileOutputStream f = new FileOutputStream(new File(dir, name + ".png"))) {
                    b.compress(Bitmap.CompressFormat.PNG, 100, f);
                }
                out[0] = view;
            } catch (Exception e) {
                bad[0] = e;
            }
        });
        if (bad[0] != null) throw bad[0];
        return out[0];
    }

    private static String text(View v, int id) {
        return ((TextView) v.findViewById(id)).getText().toString();
    }

    @Test
    public void nextTwilight() throws Exception {
        JSONObject s = data();
        View v = shot("next-small", TwilyteWidgets.next(app, s, NOW, 160, 160), 160, 160);
        assertEquals("Sunset", text(v, R.id.w_stage));
        assertEquals("17:31", text(v, R.id.w_time));
        v = shot("next-short", TwilyteWidgets.next(app, s, NOW, 160, 110), 160, 110);
        View line = v.findViewById(R.id.w_line);
        assertTrue("tonight's line fits", line.getHeight() > 0 && line.getBottom() <= ((View) line.getParent()).getHeight());
        v = shot("next-wide", TwilyteWidgets.next(app, s, NOW, 330, 160), 330, 160);
        assertEquals("Excellent, 92", text(v, R.id.w_verdict));
        assertEquals(View.VISIBLE, v.findViewById(R.id.w_tonight).getVisibility());
        v = shot("next-dusk", TwilyteWidgets.next(app, s, NOW + HOUR + 600000, 330, 110), 330, 110);
        assertEquals("Civil dusk", text(v, R.id.w_stage));
        v = shot("next-night", TwilyteWidgets.next(app, s, NOW + 8 * HOUR, 160, 160), 160, 160);
        assertEquals("Astronomical dawn", text(v, R.id.w_stage));
    }

    @Test
    public void nightsAhead() throws Exception {
        JSONObject s = data();
        View v = shot("nights", TwilyteWidgets.nights(app, s, NOW, 330, 130), 330, 130);
        assertEquals("92", text(v, R.id.w_n0));
        shot("nights-narrow", TwilyteWidgets.nights(app, s, NOW, 250, 110), 250, 110);
        // The forecast is two days old: dark, moonless hours instead.
        v = shot("nights-old", TwilyteWidgets.nights(app, s, NOW + 50 * HOUR, 330, 130), 330, 130);
        assertEquals("Hours dark, no Moon", text(v, R.id.w_unit));
    }

    /** The pictures the widget picker shows (drawable-nodpi/widget_*_preview.png), at twice the size. */
    @Test
    public void previews() throws Exception {
        Configuration twice = new Configuration(app.getResources().getConfiguration());
        twice.densityDpi = 320;
        Context c = app.createConfigurationContext(twice);
        View v = shot(c, "preview-next", TwilyteWidgets.next(c, data(), NOW, 320, 150), 320, 150);
        assertEquals(640, v.getWidth());
        shot(c, "preview-nights", TwilyteWidgets.nights(c, data(), NOW, 320, 130), 320, 130);
    }

    @Test
    public void messages() throws Exception {
        View v = shot("locked", TwilyteWidgets.next(app, new JSONObject("{\"locked\":true}"), NOW, 160, 160), 160, 160);
        assertEquals("Twilyte Pro", text(v, R.id.w_stage));
        shot("nights-locked", TwilyteWidgets.nights(app, new JSONObject("{\"locked\":true}"), NOW, 330, 130), 330, 130);
        shot("no-place", TwilyteWidgets.next(app, null, NOW, 160, 160), 160, 160);
        assertNotNull(TwilyteWidgets.message(data(), NOW + 20 * 24 * HOUR));
    }

    @Test
    public void wakesForTheNextStage() throws Exception {
        assertEquals(1799454663275L, TwilyteWidgets.nextChange(data(), NOW));
        assertTrue(TwilyteWidgets.nextChange(new JSONObject("{\"locked\":true}"), NOW) == 0);
    }
}
