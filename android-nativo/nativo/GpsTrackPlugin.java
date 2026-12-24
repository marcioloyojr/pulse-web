package app.pulse.treino;

import android.Manifest;
import android.content.Intent;
import android.os.Build;

import androidx.core.content.ContextCompat;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.util.List;

/** Ponte entre o app e a gravação de GPS em segundo plano (GpsService). */
@CapacitorPlugin(
    name = "GpsTrack",
    permissions = {
        @Permission(alias = "location", strings = { Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION }),
        @Permission(alias = "notifications", strings = { "android.permission.POST_NOTIFICATIONS" })
    }
)
public class GpsTrackPlugin extends Plugin {

    @PluginMethod
    public void start(PluginCall call) {
        if (getPermissionState("location") != PermissionState.GRANTED) { requestPermissionForAlias("location", call, "afterLocation"); return; }
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notifications") != PermissionState.GRANTED) { requestPermissionForAlias("notifications", call, "afterNotif"); return; }
        begin(call);
    }

    @PermissionCallback
    private void afterLocation(PluginCall call) {
        if (getPermissionState("location") != PermissionState.GRANTED) { call.reject("Sem permissão de localização", "denied"); return; }
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notifications") != PermissionState.GRANTED) { requestPermissionForAlias("notifications", call, "afterNotif"); return; }
        begin(call);
    }

    @PermissionCallback
    private void afterNotif(PluginCall call) { begin(call); } // sem notificação o serviço ainda grava; o aviso só não aparece

    private void begin(PluginCall call) {
        if (!Boolean.TRUE.equals(call.getBoolean("keep", false))) GpsStore.clear(getContext());
        Intent i = new Intent(getContext(), GpsService.class);
        ContextCompat.startForegroundService(getContext(), i);
        JSObject r = new JSObject(); r.put("ok", true); call.resolve(r);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        getContext().stopService(new Intent(getContext(), GpsService.class));
        call.resolve();
    }

    @PluginMethod
    public void clear(PluginCall call) { GpsStore.clear(getContext()); call.resolve(); }

    @PluginMethod
    public void points(PluginCall call) {
        int from = call.getInt("from", 0);
        List<double[]> list = GpsStore.read(getContext(), from);
        JSArray arr = new JSArray();
        for (double[] p : list) {
            JSObject o = new JSObject();
            o.put("lat", p[0]); o.put("lon", p[1]); o.put("t", (long) p[2]); o.put("acc", p[3]);
            arr.put(o);
        }
        JSObject r = new JSObject(); r.put("points", arr); r.put("running", GpsService.running);
        call.resolve(r);
    }

    @PluginMethod
    public void status(PluginCall call) {
        JSObject r = new JSObject();
        r.put("running", GpsService.running);
        r.put("location", getPermissionState("location").toString());
        call.resolve(r);
    }
}
