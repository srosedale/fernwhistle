package com.fernwhistle.game;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Shows the web game full screen. The page keeps itself offline and up to date, so the app rarely needs rebuilding. */
public class MainActivity extends Activity {
    private static final String HOME = "https://srosedale.github.io/fernwhistle/";
    private static final String OFFLINE = "<meta name=viewport content='width=device-width'><body style='background:#93cf77;font:18px sans-serif;text-align:center;padding:35vh 24px'>"
            + "<p>Fernwhistle needs the internet the first time it opens.</p><p><a href='" + HOME + "'>Try again</a></p>";
    private WebView web;

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        web = new WebView(this);
        web.setBackgroundColor(0xFF93CF77);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);          // saves live here
        s.setTextZoom(100);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !r.getUrl().toString().startsWith(HOME);
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) v.loadDataWithBaseURL(null, OFFLINE, "text/html", "utf-8", null);
            }
        });
        setContentView(web);
        web.loadUrl(HOME);
    }

    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onPause() { web.onPause(); super.onPause(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    /** Back closes an open panel; otherwise it leaves the game running in the background. */
    @Override public void onBackPressed() {
        web.evaluateJavascript("(()=>{const s=document.getElementById('sheet');if(!s||s.hidden)return false;document.getElementById('shClose').click();return true})()",
                closed -> { if (!"true".equals(closed)) moveTaskToBack(true); });
    }
}
