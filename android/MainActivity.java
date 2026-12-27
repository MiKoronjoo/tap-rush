package com.mikoronjoo.taprush;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.res.Configuration;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;

// The reserved local origin lets ES modules and localStorage work without file:// or a server.
public final class MainActivity extends Activity {
    private WebView game;
    private static final String ORIGIN = "https://taprush.invalid/";
    private static final String REPOSITORY = "https://github.com/MiKoronjoo/tap-rush";

    private final class LocalClient extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            if (request.isForMainFrame() && request.hasGesture()
                    && REPOSITORY.equals(request.getUrl().toString())) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, request.getUrl()));
                } catch (ActivityNotFoundException ignored) {
                    // The address stays visible in About on devices without a browser.
                }
            }
            return true;
        }

        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            String url = request.getUrl().toString();
            if (url.startsWith(ORIGIN)) {
                String name = url.substring(ORIGIN.length());
                if (name.matches("[a-zA-Z0-9_-]+[.][a-zA-Z0-9]+")) {
                    String mime;
                    switch (name.substring(name.lastIndexOf('.') + 1)) {
                        case "js": mime = "text/javascript"; break;
                        case "css": mime = "text/css"; break;
                        case "html": mime = "text/html"; break;
                        case "svg": mime = "image/svg+xml"; break;
                        case "png": mime = "image/png"; break;
                        case "woff2": mime = "font/woff2"; break;
                        case "webmanifest": mime = "application/manifest+json"; break;
                        default: mime = "text/plain";
                    }
                    try {
                        return new WebResourceResponse(mime, "UTF-8", getAssets().open(name));
                    } catch (IOException ignored) { }
                }
            }
            return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null,
                    new ByteArrayInputStream(new byte[0]));
        }
    }

    public final class Haptics {
        @JavascriptInterface public boolean isNightMode() {
            return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)
                    == Configuration.UI_MODE_NIGHT_YES;
        }
        @JavascriptInterface public void pulse(boolean good) {
            Vibrator motor = getSystemService(Vibrator.class);
            if (motor != null && motor.hasVibrator()) {
                motor.vibrate(VibrationEffect.createOneShot(good ? 25 : 65, VibrationEffect.DEFAULT_AMPLITUDE));
            }
        }
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        game = new WebView(this);
        WebSettings settings = game.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        game.setWebViewClient(new LocalClient());
        game.addJavascriptInterface(new Haptics(), "TapRushHaptics");
        game.setOnLongClickListener(view -> true);
        game.setOnApplyWindowInsetsListener((view, insets) -> {
            view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                    insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets.consumeSystemWindowInsets();
        });
        setContentView(game);
        game.loadUrl(ORIGIN + "index.html");
    }

    @Override public void onConfigurationChanged(Configuration config) {
        super.onConfigurationChanged(config);
        game.evaluateJavascript("window.tapRushSystemTheme?.()", null);
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) game.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY |
                View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION);
    }

    @Override public void onBackPressed() {
        game.evaluateJavascript("window.tapRushBack && window.tapRushBack()", handled -> {
            if (!"true".equals(handled)) finish();
        });
    }

    @Override protected void onPause() {
        game.evaluateJavascript("document.querySelector('.pauseBtn')?.click()", null);
        game.onPause();
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        game.onResume();
    }

    @Override protected void onDestroy() {
        game.destroy();
        super.onDestroy();
    }
}
