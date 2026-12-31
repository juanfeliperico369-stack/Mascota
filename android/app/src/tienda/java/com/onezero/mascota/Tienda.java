package com.onezero.mascota;

import android.content.SharedPreferences;
import com.android.billingclient.api.*;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Compras de Google Play. Dos productos, creados en Play Console:
 * «todo» (una vez, para siempre) y «pieza» (se gasta: sirve para adelantar un regalo).
 * Mientras no existan, precio() devuelve vacío y el juego no ofrece comprar.
 */
class Tienda implements PurchasesUpdatedListener {
    private final MainActivity a;
    private final BillingClient c;
    private final Map<String, ProductDetails> hay = new ConcurrentHashMap<>();
    private final SharedPreferences nota;
    private volatile boolean abriendo;

    Tienda(MainActivity a) {
        this.a = a;
        nota = a.getSharedPreferences("tienda", 0);
        c = BillingClient.newBuilder(a).setListener(this).enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build()).enableAutoServiceReconnection().build();
    }

    private void con(Runnable r) {
        if (c.isReady()) { r.run(); return; }
        if (abriendo) return;
        abriendo = true;
        c.startConnection(new BillingClientStateListener() {
            @Override public void onBillingSetupFinished(BillingResult b) { abriendo = false; if (b.getResponseCode() == BillingClient.BillingResponseCode.OK) { busca(); r.run(); } }
            @Override public void onBillingServiceDisconnected() { abriendo = false; }
        });
    }

    private void busca() {
        List<QueryProductDetailsParams.Product> l = new ArrayList<>();
        for (String k : new String[]{"todo", "pieza"}) l.add(QueryProductDetailsParams.Product.newBuilder().setProductId(k).setProductType(BillingClient.ProductType.INAPP).build());
        c.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(l).build(), (b, d) -> { for (ProductDetails p : d.getProductDetailsList()) hay.put(p.getProductId(), p); });
    }

    String precio(String k) {
        ProductDetails p = hay.get(k);
        return p == null || p.getOneTimePurchaseOfferDetails() == null ? "" : p.getOneTimePurchaseOfferDetails().getFormattedPrice();
    }

    void compra(String producto, String pieza) {
        ProductDetails p = hay.get(producto);
        if (p == null || !c.isReady()) return;
        if (producto.equals("pieza")) nota.edit().putString("pieza", pieza).apply();
        c.launchBillingFlow(a, BillingFlowParams.newBuilder().setProductDetailsParamsList(Collections.singletonList(BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(p).build())).build());
    }

    /** Lo comprado antes, en este teléfono o en otro con la misma cuenta. */
    void revisa(boolean pedida) {
        con(() -> c.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(), (b, l) -> { if (b.getResponseCode() == BillingClient.BillingResponseCode.OK) for (Purchase p : l) entrega(p); }));
    }

    @Override public void onPurchasesUpdated(BillingResult b, List<Purchase> l) {
        if (l != null && b.getResponseCode() == BillingClient.BillingResponseCode.OK) for (Purchase p : l) entrega(p);
        else if (b.getResponseCode() == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) revisa(true);
    }

    private void entrega(Purchase p) {
        if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED) return;
        if (p.getProducts().contains("todo")) {
            if (!p.isAcknowledged()) c.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(), b -> { });
            a.js("window.App&&App.S&&!App.S.todo&&App.pago('todo')");
        } else if (p.getProducts().contains("pieza")) {
            String q = nota.getString("pieza", "").replaceAll("[^A-Za-z0-9:_-]", "");
            if (q.isEmpty()) return; // sin saber cuál, no se gasta: Play la devuelve sola a los tres días
            c.consumeAsync(ConsumeParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(), (b, t) -> { if (b.getResponseCode() == BillingClient.BillingResponseCode.OK) { nota.edit().remove("pieza").apply(); a.js("window.App&&App.S&&App.pago('" + q + "')"); } });
        }
    }

    void cierra() { c.endConnection(); }
}
