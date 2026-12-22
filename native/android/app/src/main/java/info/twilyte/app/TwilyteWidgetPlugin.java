package info.twilyte.app;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Hands the Home Screen widgets (TwilyteWidgets) the two weeks of sky the
 * page has written for them ({@code widgetData} in index.html), and has them
 * redrawn when it changed. Kept on the phone; nothing leaves it. The same JS
 * contract as the iPhone app's: {@code TwilyteWidget.set({ json })}.
 */
@CapacitorPlugin(name = "TwilyteWidget")
public class TwilyteWidgetPlugin extends Plugin {

    @PluginMethod
    public void set(PluginCall call) {
        String json = call.getString("json");
        if (json == null) {
            call.reject("No widget data");
            return;
        }
        TwilyteWidgets.store(getContext().getApplicationContext(), json);
        call.resolve();
    }
}
