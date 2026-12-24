package app.pulse.treino;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Build;
import android.os.Bundle;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;

import androidx.core.app.NotificationCompat;

/**
 * Serviço em primeiro plano que grava o GPS da corrida mesmo com a tela desligada.
 * Enquanto grava, o Android mostra uma notificação fixa "Pulse está gravando sua corrida".
 */
public class GpsService extends Service implements LocationListener {
    public static final String CHANNEL = "pulse_gps";
    public static final int NOTIF_ID = 4711;
    public static volatile boolean running = false;
    private LocationManager lm;
    private PowerManager.WakeLock wake;

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null && nm.getNotificationChannel(CHANNEL) == null) {
                NotificationChannel ch = new NotificationChannel(CHANNEL, "Corrida em andamento", NotificationManager.IMPORTANCE_LOW);
                ch.setDescription("Aparece enquanto o Pulse grava o GPS da sua corrida");
                nm.createNotificationChannel(ch);
            }
        }
        Intent open = getPackageManager().getLaunchIntentForPackage(getPackageName());
        PendingIntent pi = open == null ? null : PendingIntent.getActivity(this, 0, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification n = new NotificationCompat.Builder(this, CHANNEL)
            .setContentTitle("Pulse está gravando sua corrida")
            .setContentText("O GPS continua com a tela desligada. Toque para voltar ao app.")
            .setSmallIcon(android.R.drawable.ic_menu_mylocation)
            .setOngoing(true)
            .setContentIntent(pi)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .build();
        if (Build.VERSION.SDK_INT >= 29) startForeground(NOTIF_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION);
        else startForeground(NOTIF_ID, n);

        if (!running) {
            running = true;
            try {
                PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
                if (pm != null) { wake = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "pulse:gps"); wake.acquire(6 * 60 * 60 * 1000L); }
            } catch (Exception ignored) { }
            lm = (LocationManager) getSystemService(LOCATION_SERVICE);
            try {
                if (lm != null) lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 2000L, 3f, this, Looper.getMainLooper());
            } catch (SecurityException se) { stopSelf(); }
        }
        return START_STICKY;
    }

    @Override
    public void onLocationChanged(Location l) {
        if (l == null || l.getAccuracy() > 50) return;
        GpsStore.add(this, l.getLatitude(), l.getLongitude(), l.getTime(), l.getAccuracy());
    }

    @Override public void onStatusChanged(String p, int s, Bundle b) { }
    @Override public void onProviderEnabled(String p) { }
    @Override public void onProviderDisabled(String p) { }

    @Override
    public void onDestroy() {
        running = false;
        try { if (lm != null) lm.removeUpdates(this); } catch (Exception ignored) { }
        try { if (wake != null && wake.isHeld()) wake.release(); } catch (Exception ignored) { }
        super.onDestroy();
    }

    @Override public IBinder onBind(Intent i) { return null; }
}
