package app.pulse.treino;

import android.Manifest;
import android.content.Context;
import android.hardware.Sensor;
import android.hardware.SensorManager;
import android.os.Build;

import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.OneTimeWorkRequest;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.util.concurrent.TimeUnit;

/** Ponte entre o app (JavaScript) e o contador de passos do Android. */
@CapacitorPlugin(
    name = "StepCounter",
    permissions = { @Permission(alias = "activity", strings = { Manifest.permission.ACTIVITY_RECOGNITION }) }
)
public class StepCounterPlugin extends Plugin {

    private boolean hasSensor() {
        SensorManager sm = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
        return sm != null && sm.getDefaultSensor(Sensor.TYPE_STEP_COUNTER) != null;
    }

    private boolean needsPermission() {
        return Build.VERSION.SDK_INT >= 29 && getPermissionState("activity") != PermissionState.GRANTED;
    }

    @PluginMethod
    public void status(PluginCall call) {
        JSObject r = new JSObject();
        r.put("available", hasSensor());
        r.put("permission", !needsPermission());
        r.put("lastRead", StepStore.lastRead(getContext()));
        call.resolve(r);
    }

    @PluginMethod
    public void start(PluginCall call) {
        if (!hasSensor()) { call.reject("Este celular não tem sensor de passos.", "no_sensor"); return; }
        if (needsPermission()) { requestPermissionForAlias("activity", call, "permissionDone"); return; }
        schedule(call);
    }

    @PermissionCallback
    private void permissionDone(PluginCall call) {
        if (needsPermission()) { call.reject("Permissão de atividade física negada.", "denied"); return; }
        schedule(call);
    }

    private void schedule(PluginCall call) {
        Context c = getContext();
        PeriodicWorkRequest periodic = new PeriodicWorkRequest.Builder(StepWorker.class, 15, TimeUnit.MINUTES).build();
        WorkManager.getInstance(c).enqueueUniquePeriodicWork("pulse_steps", ExistingPeriodicWorkPolicy.KEEP, periodic);
        WorkManager.getInstance(c).enqueue(new OneTimeWorkRequest.Builder(StepWorker.class).build());
        JSObject r = new JSObject();
        r.put("started", true);
        call.resolve(r);
    }

    @PluginMethod
    public void getSteps(PluginCall call) {
        int days = call.getInt("days", 14);
        if (!needsPermission()) StepWorker.readOnce(getContext(), 3000);
        JSObject r = new JSObject();
        r.put("days", StepStore.days(getContext(), Math.max(1, Math.min(days, 90))));
        r.put("lastRead", StepStore.lastRead(getContext()));
        call.resolve(r);
    }
}
