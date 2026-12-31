package com.onezero.mascota;

import android.Manifest;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;

/** Una sola pantalla: el juego (un HTML que viaja adentro) y lo que solo el teléfono puede hacer. */
public class MainActivity extends Activity {
    static final String CASA = "https://appassets.androidplatform.net/", PAGINA = CASA + "index.html";
    WebView web;
    Tienda tienda;
    private PermissionRequest pedido;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        web.setBackgroundColor(0xFF17152A);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100); // el tamaño de letra se ajusta dentro del juego
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                if (r.getUrl().toString().equals(PAGINA)) try { return new WebResourceResponse("text/html", "utf-8", getAssets().open("index.html")); } catch (IOException e) { /* sigue abajo */ }
                return new WebResourceResponse("text/plain", "utf-8", 404, "No", null, new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { if (r.getUrl().toString().startsWith(PAGINA)) return false; abre(r.getUrl().toString()); return true; }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
            @Override public void onPageFinished(WebView v, String u) { tienda.revisa(false); }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(PermissionRequest r) { runOnUiThread(() -> {
                if (!r.getOrigin().toString().startsWith(CASA.substring(0, CASA.length() - 1)) || r.getResources().length != 1 || !PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r.getResources()[0])) { r.deny(); return; }
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) { r.grant(r.getResources()); return; }
                if (pedido != null) pedido.deny();
                pedido = r; requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 1);
            }); }
        });
        FrameLayout caja = new FrameLayout(this);
        caja.setBackgroundColor(0xFF17152A);
        caja.addView(web);
        // Desde Android 15 la app va de borde a borde: se respetan las barras, el recorte y el teclado.
        caja.setOnApplyWindowInsetsListener((v, i) -> {
            if (Build.VERSION.SDK_INT >= 30) { android.graphics.Insets q = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime()); v.setPadding(q.left, q.top, q.right, q.bottom); }
            else v.setPadding(i.getSystemWindowInsetLeft(), i.getSystemWindowInsetTop(), i.getSystemWindowInsetRight(), i.getSystemWindowInsetBottom());
            return i;
        });
        setContentView(caja);
        tienda = new Tienda(this);
        web.addJavascriptInterface(new Puente(), "Puente");
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::atras);
        web.loadUrl(PAGINA);
    }

    @Override public void onRequestPermissionsResult(int c, String[] p, int[] r) {
        if (c == 3) { boolean si = r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED; Compania.nota(this).edit().putBoolean("on", si).apply(); if (si) js("Compania.va(true)"); else js("Ui.ajustes()"); return; }
        if (pedido == null) return;
        if (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) pedido.grant(pedido.getResources()); else pedido.deny();
        pedido = null;
    }

    private void atras() { web.evaluateJavascript("window.atras&&atras()?1:0", v -> { if (!"1".equals(v)) moveTaskToBack(true); }); }
    @Override public void onBackPressed() { atras(); }
    @Override protected void onPause() { web.evaluateJavascript("window.App&&App.S&&App.guarda()", null); web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); tienda.revisa(false); }
    @Override protected void onDestroy() { tienda.cierra(); web.destroy(); super.onDestroy(); }

    void js(String s) { runOnUiThread(() -> web.evaluateJavascript(s, null)); }
    void abre(String u) {
        Uri q = Uri.parse(u);
        if (!"https".equals(q.getScheme())) return;
        try { startActivity(new Intent(Intent.ACTION_VIEW, q).addCategory(Intent.CATEGORY_BROWSABLE)); } catch (RuntimeException e) { /* sin navegador */ }
    }

    /** Lo que la página puede pedirle al teléfono. */
    class Puente {
        @JavascriptInterface public String precio(String k) { return tienda.precio(k); }
        @JavascriptInterface public void compra(String producto, String pieza) { runOnUiThread(() -> tienda.compra(producto, pieza)); }
        @JavascriptInterface public void restaura() { tienda.revisa(true); }
        // La mascota en las notificaciones y en el recuadro de inicio (Compania.java)
        @JavascriptInterface public boolean companiaOn() { return Compania.prendida(MainActivity.this); }
        @JavascriptInterface public void companiaPon(boolean si) {
            if (si && Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) { runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 3)); return; }
            Compania.nota(MainActivity.this).edit().putBoolean("on", si).commit(); Compania.pinta(MainActivity.this, "");
        }
        @JavascriptInterface public boolean companiaUsa() { return Compania.enUso(MainActivity.this); }
        @JavascriptInterface public void compania(String j) { Compania.guarda(MainActivity.this, j); }
        @JavascriptInterface public String recados() { return Compania.recados(MainActivity.this); }
        /** Aquí se conecta la red de anuncios cuando haya cuenta: devuelve true si mostró uno. */
        @JavascriptInterface public boolean anuncio() { return false; }
        @JavascriptInterface public void abre(String u) { runOnUiThread(() -> MainActivity.this.abre(u)); }
        @JavascriptInterface public void foto(String b64, String nombre) {
            String n = nombre.replaceAll("[^A-Za-z0-9._-]", "");
            try {
                byte[] d = Base64.decode(b64, Base64.DEFAULT);
                Uri u;
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.Images.Media.DISPLAY_NAME, n); v.put(MediaStore.Images.Media.MIME_TYPE, "image/png"); v.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Mascot");
                    u = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
                    try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(d); }
                } else {
                    if (checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) { runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, 2)); return; }
                    File f = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_PICTURES), "Mascot"); f.mkdirs(); f = new File(f, System.currentTimeMillis() + "-" + n);
                    try (OutputStream o = new FileOutputStream(f)) { o.write(d); }
                    u = Uri.parse(MediaStore.Images.Media.insertImage(getContentResolver(), f.getPath(), n, null));
                }
                Intent i = new Intent(Intent.ACTION_SEND).setType("image/png").putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                runOnUiThread(() -> { try { startActivity(Intent.createChooser(i, null)); } catch (RuntimeException e) { /* sin con quién compartir */ } });
            } catch (IOException | RuntimeException e) { android.util.Log.w("Mascot", "No se guardó la foto", e); }
        }
    }
}
