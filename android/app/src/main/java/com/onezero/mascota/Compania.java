package com.onezero.mascota;

import android.app.*;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Build;
import android.util.Base64;
import android.view.View;
import android.widget.RemoteViews;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * La mascota afuera de la app: en una notificación callada y en un recuadro de la pantalla de inicio.
 * No hay servicio ni nada corriendo por detrás: el teléfono despierta esta clase solo cuando la persona toca un botón
 * o cuando el recuadro se refresca. Lo que se haga se anota y el juego lo suma al abrir.
 */
public class Compania extends AppWidgetProvider {
    static final String TOCA = "com.onezero.mascota.TOCA", CANAL = "compania";
    private static final String[] CARAS = {"calma", "feliz", "come", "amor", "triste", "duda"}, COSAS = {"comer", "mimar", "jugar"};
    private static final int[] BARRAS = {R.id.b0, R.id.b1, R.id.b2, R.id.b3}, HOJAS = {R.id.h0, R.id.h1, R.id.h2};
    /** Lo que baja cada necesidad por hora con la app cerrada: lo mismo que usa el juego. */
    private static final float[] BAJA = {7, 4, 4, 5};

    static SharedPreferences nota(Context c) { return c.getSharedPreferences("compania", 0); }
    static boolean prendida(Context c) { return nota(c).getBoolean("on", false); }

    /** Si hay dónde mostrarla; si no, el juego ni siquiera prepara los dibujos. */
    static boolean enUso(Context c) { AppWidgetManager m = AppWidgetManager.getInstance(c); return prendida(c) || m != null && m.getAppWidgetIds(new ComponentName(c, Compania.class)).length > 0; }

    /** Lo que manda el juego: dibujos, palabras y cómo está. */
    static void guarda(Context c, String j) {
        try {
            JSONObject o = new JSONObject(j), im = o.optJSONObject("im"), t = o.getJSONObject("textos");
            if (im != null) for (String k : CARAS) if (im.has(k)) try (FileOutputStream f = new FileOutputStream(new File(c.getFilesDir(), "cara_" + k + ".png"))) { f.write(Base64.decode(im.getString(k), Base64.DEFAULT)); }
            SharedPreferences.Editor e = nota(c).edit().putString("textos", t.toString()).putString("nombre", o.getString("nombre")).putLong("t", o.getLong("t"));
            for (int i = 0; i < 4; i++) e.putFloat("n" + i, (float) o.getJSONArray("n").getDouble(i));
            e.apply();
        } catch (JSONException | IOException | RuntimeException e) { android.util.Log.w("Mascot", "Compañía sin actualizar", e); return; }
        pinta(c, "");
    }

    /** Entrega lo anotado y lo deja en cero. */
    static synchronized String recados(Context c) {
        JSONObject o = new JSONObject(); SharedPreferences n = nota(c); SharedPreferences.Editor e = n.edit();
        try { for (String k : COSAS) { o.put(k, n.getInt("r_" + k, 0)); e.remove("r_" + k); } } catch (JSONException x) { return "{}"; }
        e.commit(); return o.toString();
    }

    private static float cuanto(SharedPreferences n, int i) { float h = Math.max(0, System.currentTimeMillis() - n.getLong("t", 0)) / 3600000f, v = n.getFloat("n" + i, 60); return v < 22 ? v : Math.max(22, v - BAJA[i] * h); }

    private static synchronized void suma(Context c, String k, int i, float mas) {
        SharedPreferences n = nota(c); SharedPreferences.Editor e = n.edit(); float[] v = new float[4]; for (int q = 0; q < 4; q++) v[q] = cuanto(n, q);
        v[i] = Math.min(100, v[i] + mas); for (int q = 0; q < 4; q++) e.putFloat("n" + q, v[q]);
        e.putLong("t", System.currentTimeMillis()).putInt("r_" + k, n.getInt("r_" + k, 0) + 1).commit();
    }

    @Override public void onReceive(Context c, Intent i) {
        if (!TOCA.equals(i.getAction())) { super.onReceive(c, i); return; }
        String q = String.valueOf(i.getStringExtra("q")); SharedPreferences n = nota(c); String cara = "calma";
        if (q.equals("comer")) { if (cuanto(n, 0) < 98) { suma(c, "comer", 0, 14); cara = "come"; } else cara = "duda"; }
        else if (q.equals("mimar")) { suma(c, "mimar", 3, 2); cara = "amor"; }
        else if (q.equals("jugar")) { n.edit().putInt("escondite", 1 + (int) (Math.random() * 3)).putString("dice", "donde").commit(); }
        else if (q.startsWith("hoja")) {
            int donde = n.getInt("escondite", 0), va = q.charAt(4) - '0' + 1; if (donde == 0) return;
            if (va == donde) { suma(c, "jugar", 3, 4); n.edit().putInt("escondite", 0).putInt("racha", n.getInt("racha", 0) + 1).putString("dice", "si").commit(); cara = "feliz"; }
            else n.edit().putInt("racha", 0).putString("dice", "no").commit();
        } else if (q.equals("fuera")) { nota(c).edit().putBoolean("on", false).commit(); return; }
        if (!q.startsWith("hoja") && !q.equals("jugar")) n.edit().putInt("escondite", 0).putString("dice", "").commit();
        pinta(c, cara);
    }

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { pinta(c, ""); }

    private static PendingIntent toque(Context c, String q, int n) { return PendingIntent.getBroadcast(c, n, new Intent(c, Compania.class).setAction(TOCA).putExtra("q", q), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE); }
    private static PendingIntent casa(Context c) { return PendingIntent.getActivity(c, 90, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE); }

    private static RemoteViews arma(Context c, int plano, String cara) {
        SharedPreferences n = nota(c); RemoteViews v = new RemoteViews(c.getPackageName(), plano); JSONObject t; try { t = new JSONObject(n.getString("textos", "{}")); } catch (JSONException e) { t = new JSONObject(); }
        if (cara.isEmpty()) { cara = "calma"; for (int i = 0; i < 4; i++) if (cuanto(n, i) < 30) cara = "triste"; }
        boolean busca = n.getInt("escondite", 0) > 0; Bitmap b = BitmapFactory.decodeFile(new File(c.getFilesDir(), "cara_" + cara + ".png").getPath());
        if (b != null) v.setImageViewBitmap(R.id.cara, b); else v.setImageViewResource(R.id.cara, R.mipmap.icono);
        String dice = n.getString("dice", ""), linea = dice.isEmpty() ? t.optString("estado") : t.optString(dice); int r = n.getInt("racha", 0); if (dice.equals("si") && r > 1) linea += "  ×" + r;
        v.setTextViewText(R.id.nombre, n.getString("nombre", "Ocobo")); v.setTextViewText(R.id.linea, linea); v.setOnClickPendingIntent(R.id.cara, casa(c));
        if (plano == R.layout.compania) for (int i = 0; i < 4; i++) v.setProgressBar(BARRAS[i], 100, Math.round(cuanto(n, i)), false);
        v.setViewVisibility(R.id.botones, busca ? View.GONE : View.VISIBLE); v.setViewVisibility(R.id.hojas, busca ? View.VISIBLE : View.GONE);
        int[] bo = {R.id.comer, R.id.mimar, R.id.jugar}; for (int i = 0; i < 3; i++) { v.setOnClickPendingIntent(bo[i], toque(c, COSAS[i], i + 1)); v.setContentDescription(bo[i], t.optString(COSAS[i])); v.setOnClickPendingIntent(HOJAS[i], toque(c, "hoja" + i, 10 + i)); v.setContentDescription(HOJAS[i], t.optString("donde") + " " + (i + 1)); }
        return v;
    }

    /** Refresca la notificación y los recuadros. Sin sonido, y si la persona la quitó, queda apagada hasta que la prenda otra vez en Ajustes. */
    static void pinta(Context c, String cara) {
        AppWidgetManager m = AppWidgetManager.getInstance(c); if (m != null) for (int id : m.getAppWidgetIds(new ComponentName(c, Compania.class))) m.updateAppWidget(id, arma(c, R.layout.compania, cara));
        NotificationManager nm = c.getSystemService(NotificationManager.class); if (!prendida(c)) { nm.cancel(1); return; }
        if (Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return;
        Notification.Builder b; if (Build.VERSION.SDK_INT >= 26) { String t = "Mascot"; try { t = new JSONObject(nota(c).getString("textos", "{}")).optString("canal", t); } catch (JSONException e) { /* queda el nombre */ } NotificationChannel ca = new NotificationChannel(CANAL, t, NotificationManager.IMPORTANCE_LOW); ca.setShowBadge(false); nm.createNotificationChannel(ca); b = new Notification.Builder(c, CANAL); } else b = new Notification.Builder(c).setPriority(Notification.PRIORITY_LOW);
        nm.notify(1, b.setSmallIcon(R.drawable.semilla).setColor(0xFFF0569A).setOngoing(true).setOnlyAlertOnce(true).setShowWhen(false).setVisibility(Notification.VISIBILITY_PUBLIC).setContentIntent(casa(c)).setDeleteIntent(toque(c, "fuera", 99)).setStyle(new Notification.DecoratedCustomViewStyle()).setCustomContentView(arma(c, R.layout.compania_corta, cara)).setCustomBigContentView(arma(c, R.layout.compania, cara)).build());
    }
}
