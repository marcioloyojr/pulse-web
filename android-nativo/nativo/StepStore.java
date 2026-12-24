package app.pulse.treino;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONException;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

/** Guarda os passos de cada dia. O sensor do Android conta desde que o celular ligou; aqui viram totais por dia. */
public class StepStore {
    private static final String PREFS = "pulse_steps";

    static String day(Date d) {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(d);
    }

    static synchronized void record(Context c, float counter) {
        SharedPreferences sp = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        float last = sp.getFloat("last", -1f);
        String today = day(new Date());
        float delta;
        if (last < 0) delta = 0;               // primeira leitura: começa a contar a partir de agora
        else if (counter >= last) delta = counter - last;
        else delta = counter;                  // o celular reiniciou e o sensor zerou
        if (delta > 40000) delta = 0;          // leitura absurda, ignora
        int cur = sp.getInt("d_" + today, 0);
        sp.edit()
            .putFloat("last", counter)
            .putInt("d_" + today, cur + Math.round(delta))
            .putLong("at", System.currentTimeMillis())
            .apply();
    }

    static JSONObject days(Context c, int n) {
        SharedPreferences sp = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        JSONObject out = new JSONObject();
        Calendar cal = Calendar.getInstance();
        try {
            for (int i = 0; i < n; i++) {
                String d = day(cal.getTime());
                if (sp.contains("d_" + d)) out.put(d, sp.getInt("d_" + d, 0));
                cal.add(Calendar.DAY_OF_MONTH, -1);
            }
        } catch (JSONException ignored) { }
        return out;
    }

    static long lastRead(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getLong("at", 0);
    }
}
