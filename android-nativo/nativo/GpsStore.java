package app.pulse.treino;

import android.content.Context;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileReader;
import java.io.FileWriter;
import java.util.ArrayList;
import java.util.List;

/** Guarda os pontos de GPS da corrida num arquivo do app, um por linha: lat,lon,tempo,precisão. */
public final class GpsStore {
    private GpsStore() {}

    private static File file(Context c) { return new File(c.getFilesDir(), "pulse-gps.csv"); }

    public static synchronized void clear(Context c) { file(c).delete(); }

    public static synchronized void add(Context c, double lat, double lon, long t, float acc) {
        try (FileWriter w = new FileWriter(file(c), true)) {
            w.write(lat + "," + lon + "," + t + "," + acc + "\n");
        } catch (Exception ignored) { }
    }

    /** Pontos a partir da posição "from" (para o app buscar só os novos). */
    public static synchronized List<double[]> read(Context c, int from) {
        List<double[]> out = new ArrayList<>();
        File f = file(c);
        if (!f.exists()) return out;
        try (BufferedReader r = new BufferedReader(new FileReader(f))) {
            String line; int i = 0;
            while ((line = r.readLine()) != null) {
                if (i++ < from) continue;
                String[] p = line.split(",");
                if (p.length < 4) continue;
                out.add(new double[] { Double.parseDouble(p[0]), Double.parseDouble(p[1]), Double.parseDouble(p[2]), Double.parseDouble(p[3]) });
            }
        } catch (Exception ignored) { }
        return out;
    }
}
