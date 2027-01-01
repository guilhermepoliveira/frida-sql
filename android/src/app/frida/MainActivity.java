package app.frida;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.Vibrator;
import android.provider.Settings;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/** Tela única do Frida. A interface vem de dentro do próprio APK e roda sem internet. */
public class MainActivity extends Activity {
    static final String HOST = "https://frida.app.local/";
    private static final int REQ_NOTIF = 77;
    private WebView web;
    private boolean revealed = false;
    private final Handler ui = new Handler(Looper.getMainLooper());

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
        setBars("#FF9DB2", true);

        web = new WebView(this);
        web.setBackgroundColor(Color.TRANSPARENT);
        web.setAlpha(0f);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setSupportMultipleWindows(false);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setLongClickable(false);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(new View.OnLongClickListener() {
            @Override public boolean onLongClick(View v) { return true; }
        });
        web.addJavascriptInterface(new Bridge(), "FridaNative");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                return serve(req.getUrl().toString());
            }
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, String url) {
                return serve(url);
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return !url.startsWith(HOST);
            }
            @Override
            public void onReceivedError(WebView view, WebResourceRequest req, WebResourceError err) {
                if (req.isForMainFrame() && !req.getUrl().toString().startsWith(HOST)) view.loadUrl(HOST + "index.html");
            }
        });
        setContentView(web);
        // Não restaura o estado do WebView: depois de o sistema matar o processo ele pode voltar em branco, e o
        // progresso já fica no localStorage. Sempre abre a página inicial.
        web.loadUrl(HOST + "index.html");
        ui.postDelayed(new Runnable() { @Override public void run() { reveal(); } }, 7000);
        Reminders.reschedule(this);
    }

    private void reveal() {
        if (revealed || web == null) return;
        revealed = true;
        web.animate().alpha(1f).setDuration(220).start();
    }

    void setBars(String hex, boolean lightBg) {
        Window w = getWindow();
        int c = Color.parseColor(hex);
        w.setStatusBarColor(c);
        w.setNavigationBarColor(c);
        int flags = 0;
        if (lightBg) {
            flags |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            if (Build.VERSION.SDK_INT >= 26) flags |= 0x00000010; // SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR
        }
        w.getDecorView().setSystemUiVisibility(flags);
    }

    private WebResourceResponse serve(String url) {
        if (!url.startsWith(HOST)) return null;
        String path = url.substring(HOST.length());
        int q = path.indexOf('?'); if (q >= 0) path = path.substring(0, q);
        int h = path.indexOf('#'); if (h >= 0) path = path.substring(0, h);
        if (path.isEmpty()) path = "index.html";
        try {
            InputStream in = getAssets().open("www/" + Uri.decode(path));
            Map<String, String> headers = new HashMap<String, String>();
            headers.put("Access-Control-Allow-Origin", "*");
            headers.put("Cache-Control", "no-cache");
            return new WebResourceResponse(mime(path), "utf-8", 200, "OK", headers, in);
        } catch (Exception e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<String, String>(), null);
        }
    }

    private static String mime(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "application/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".wasm")) return "application/wasm";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".jpg")) return "image/jpeg";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) {
            web.onResume();
            web.evaluateJavascript("window.fridaResume && window.fridaResume()", null);
        }
    }

    @Override
    protected void onPause() {
        if (web != null) web.onPause();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        ui.removeCallbacksAndMessages(null);
        if (web != null) {
            web.removeJavascriptInterface("FridaNative");
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        if (web == null) { super.onBackPressed(); return; }
        web.evaluateJavascript("(window.fridaBack && window.fridaBack()) ? 'ok' : 'exit'", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String v) {
                if (v == null || !v.contains("ok")) moveTaskToBack(true);
            }
        });
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] results) {
        if (code != REQ_NOTIF) return;
        boolean ok = Reminders.allowed(this);
        if (ok && Reminders.isOn(this)) Reminders.reschedule(this);
        if (web == null) return;
        web.evaluateJavascript("window.fridaNotifResult && window.fridaNotifResult(" + ok + ")", null);
    }

    /** Funções nativas que a interface chama. */
    class Bridge {
        @JavascriptInterface public boolean isNative() { return true; }
        @JavascriptInterface public int sdk() { return Build.VERSION.SDK_INT; }
        @JavascriptInterface public void ready() { ui.post(new Runnable() { @Override public void run() { reveal(); } }); }
        @JavascriptInterface public void bars(final String hex, final boolean lightBg) {
            ui.post(new Runnable() { @Override public void run() { try { setBars(hex, lightBg); } catch (Exception e) { } } });
        }
        @JavascriptInterface public void vibrate(long ms) {
            try {
                Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
                if (v != null && v.hasVibrator()) v.vibrate(Math.min(ms, 400));
            } catch (Exception e) { }
        }
        @JavascriptInterface public void tick() {
            ui.post(new Runnable() { @Override public void run() { if (web != null) web.performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY, HapticFeedbackConstants.FLAG_IGNORE_VIEW_SETTING); } });
        }
        @JavascriptInterface public String getReminder() {
            Context c = MainActivity.this;
            return "{\"on\":" + Reminders.isOn(c) + ",\"h\":" + Reminders.hour(c) + ",\"m\":" + Reminders.minute(c) + ",\"allowed\":" + Reminders.allowed(c) + "}";
        }
        @JavascriptInterface public void setReminder(boolean on, int h, int m) { Reminders.save(MainActivity.this, on, h, m); }
        @JavascriptInterface public boolean notificationsAllowed() { return Reminders.allowed(MainActivity.this); }
        @JavascriptInterface public void requestNotifications() {
            ui.post(new Runnable() {
                @Override public void run() {
                    Reminders.ensureChannel(MainActivity.this);
                    if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) {
                        requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, REQ_NOTIF);
                    } else {
                        onRequestPermissionsResult(REQ_NOTIF, new String[0], new int[0]);
                    }
                }
            });
        }
        @JavascriptInterface public void openNotificationSettings() {
            ui.post(new Runnable() {
                @Override public void run() {
                    try {
                        Intent i = new Intent("android.settings.APP_NOTIFICATION_SETTINGS");
                        i.putExtra("android.provider.extra.APP_PACKAGE", getPackageName());
                        i.putExtra("app_package", getPackageName());
                        i.putExtra("app_uid", getApplicationInfo().uid);
                        startActivity(i);
                    } catch (Exception e) {
                        startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())));
                    }
                }
            });
        }
        @JavascriptInterface public void setStudy(String lastDay, int streak, String name) { Reminders.saveStudy(MainActivity.this, lastDay, streak, name); }
        @JavascriptInterface public void setFreezes(int n) { Reminders.saveFreezes(MainActivity.this, n); }
        @JavascriptInterface public void testNotification() { Reminders.show(MainActivity.this, true); }
    }
}
