package app.pulse.treino;

import android.content.Context;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Handler;
import android.os.HandlerThread;

import androidx.annotation.NonNull;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

/** Roda a cada 15 minutos, mesmo com a tela desligada e o app fechado, e anota o contador de passos. */
public class StepWorker extends Worker {
    public StepWorker(@NonNull Context context, @NonNull WorkerParameters params) {
        super(context, params);
    }

    @NonNull
    @Override
    public Result doWork() {
        readOnce(getApplicationContext(), 8000);
        return Result.success();
    }

    /** Lê o sensor uma vez (o sensor de passos entrega o total na hora em que é registrado). */
    static boolean readOnce(Context c, long timeoutMs) {
        SensorManager sm = (SensorManager) c.getSystemService(Context.SENSOR_SERVICE);
        if (sm == null) return false;
        Sensor sensor = sm.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
        if (sensor == null) return false;
        final CountDownLatch latch = new CountDownLatch(1);
        HandlerThread thread = new HandlerThread("pulse-steps");
        thread.start();
        SensorEventListener listener = new SensorEventListener() {
            @Override
            public void onSensorChanged(SensorEvent event) {
                if (latch.getCount() > 0) {
                    StepStore.record(c, event.values[0]);
                    latch.countDown();
                }
            }
            @Override
            public void onAccuracyChanged(Sensor s, int accuracy) { }
        };
        sm.registerListener(listener, sensor, SensorManager.SENSOR_DELAY_NORMAL, new Handler(thread.getLooper()));
        boolean ok = false;
        try { ok = latch.await(timeoutMs, TimeUnit.MILLISECONDS); } catch (InterruptedException ignored) { }
        sm.unregisterListener(listener);
        thread.quitSafely();
        return ok;
    }
}
