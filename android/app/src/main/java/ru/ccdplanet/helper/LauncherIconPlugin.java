package ru.ccdplanet.helper;

import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "LauncherIcon")
public class LauncherIconPlugin extends Plugin {
    private static final String PREFS_NAME = "ccdplanet_icon_prefs";
    private static final String KEY_PENDING_SERVER = "pending_server";

    @PluginMethod
    public void setIcon(PluginCall call) {
        String server = call.getString("server", "mta");
        SharedPreferences prefs = getContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        prefs.edit().putString(KEY_PENDING_SERVER, server).apply();
        call.resolve();
    }

    public static void applyPendingIcon(Context ctx) {
        SharedPreferences prefs = ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String server = prefs.getString(KEY_PENDING_SERVER, null);
        if (server == null) {
            return;
        }
        prefs.edit().remove(KEY_PENDING_SERVER).apply();

        PackageManager pm = ctx.getPackageManager();
        String pkg = ctx.getPackageName();

        ComponentName mtaAlias = new ComponentName(pkg, pkg + ".LauncherMta");
        ComponentName gtavAlias = new ComponentName(pkg, pkg + ".LauncherGtav");

        boolean isGtav = "gtav".equals(server);
        int targetMtaState = isGtav
                ? PackageManager.COMPONENT_ENABLED_STATE_DISABLED
                : PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
        int targetGtavState = isGtav
                ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED
                : PackageManager.COMPONENT_ENABLED_STATE_DISABLED;

        if (pm.getComponentEnabledSetting(mtaAlias) != targetMtaState) {
            pm.setComponentEnabledSetting(mtaAlias, targetMtaState, PackageManager.DONT_KILL_APP);
        }
        if (pm.getComponentEnabledSetting(gtavAlias) != targetGtavState) {
            pm.setComponentEnabledSetting(gtavAlias, targetGtavState, PackageManager.DONT_KILL_APP);
        }
    }
}
