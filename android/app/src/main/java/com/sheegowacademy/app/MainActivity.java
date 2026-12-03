package com.sheegowacademy.app;

import android.net.Uri;
import android.os.Bundle;
import android.webkit.CookieManager;
import android.webkit.PermissionRequest;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.activity.OnBackPressedCallback;

import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebChromeClient;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * Native host for the Sheegow Academy WebView.
 *
 * Capacitor already wraps WebChromeClient permission handling; we replace it
 * with a small hardened subclass so only live-class camera/microphone resources
 * can ever be granted. Everything else is denied instead of silently approved.
 * Cookies are accepted and flushed on pause so the PHP/Next session survives
 * backgrounding, rotation and process restoration.
 */
public class MainActivity extends BridgeActivity {

    /** Origin whose pages own the back gesture (dialogs, history, exit). */
    private static final String LIVE_ORIGIN = "https://www.sheegowacademy.com";

    /** Bundled page shown when the live host is unreachable. */
    private static final String OFFLINE_PAGE = "file:///android_asset/public/offline.html";

    /** True for the errors that mean "no usable connection", not "bad page". */
    private static boolean isConnectivityError(int errorCode) {
        return errorCode == WebViewClient.ERROR_HOST_LOOKUP
                || errorCode == WebViewClient.ERROR_CONNECT
                || errorCode == WebViewClient.ERROR_TIMEOUT
                || errorCode == WebViewClient.ERROR_IO;
    }

    /**
     * Closes an open dialog if the page marks one, so back never traps the
     * user inside a sheet. Reports `true` only when something was dismissed.
     */
    private static final String DISMISS_DIALOG_JS =
            "(function () {"
                    + "var open = document.querySelector('[data-native-back-dismiss]');"
                    + "if (open) { open.click(); return true; }"
                    + "var dialog = document.querySelector('[role=\"dialog\"][data-state=\"open\"], [role=\"dialog\"][aria-modal=\"true\"], dialog[open]');"
                    + "if (dialog) {"
                    + "var button = dialog.querySelector('[data-native-back-dismiss], [data-slot=\"dialog-close\"], [data-dismiss]');"
                    + "if (button) { button.click(); return true; }"
                    + "}"
                    + "return false;"
                    + "})()";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        CookieManager cookies = CookieManager.getInstance();
        cookies.setAcceptCookie(true);

        super.onCreate(savedInstanceState);

        Bridge bridge = getBridge();
        WebView webView = bridge.getWebView();

        // Same-site session cookies are the primary path; third-party cookies
        // are allowed only for the WebView so embedded provider flows keep working.
        cookies.setAcceptThirdPartyCookies(webView, true);
        cookies.flush();

        webView.setWebChromeClient(new SheegowWebChromeClient(bridge));

        // When the live host cannot be reached, show the bundled offline page
        // instead of Chromium's raw error screen. Only a failed main frame
        // counts: a broken image must never replace the page the user is on.
        webView.setWebViewClient(new com.getcapacitor.BridgeWebViewClient(bridge) {
            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame() && isConnectivityError(error.getErrorCode())) {
                    view.loadUrl(OFFLINE_PAGE);
                    return;
                }
                super.onReceivedError(view, request, error);
            }
        });

        // One owner for the back gesture, so it also works on the offline page,
        // which has no React tree to register a listener.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                Bridge current = getBridge();
                WebView view = current == null ? null : current.getWebView();
                String url = view == null ? null : view.getUrl();

                if (view == null || url == null || !url.startsWith(LIVE_ORIGIN)) {
                    finish();
                    return;
                }

                final WebView target = view;
                view.evaluateJavascript(DISMISS_DIALOG_JS, dismissed -> {
                    if (Boolean.parseBoolean(dismissed == null ? "" : dismissed.replace("\"", ""))) {
                        return;
                    }
                    if (target.canGoBack()) {
                        target.goBack();
                        return;
                    }
                    finish();
                });
            }
        });
    }

    @Override
    public void onPause() {
        CookieManager.getInstance().flush();
        super.onPause();
    }

    @Override
    public void onResume() {
        super.onResume();
        CookieManager.getInstance().flush();
    }

    /** Allow only the resources used by the live classroom. */
    private static final class SheegowWebChromeClient extends BridgeWebChromeClient {

        SheegowWebChromeClient(Bridge bridge) {
            super(bridge);
        }

        @Override
        public void onPermissionRequest(final PermissionRequest request) {
            String[] requested = request.getResources();
            List<String> allowed = new ArrayList<>();

            for (String resource : requested) {
                if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(resource)
                        || PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resource)) {
                    allowed.add(resource);
                }
            }

            if (allowed.isEmpty()) {
                request.deny();
                return;
            }

            if (allowed.size() == requested.length) {
                super.onPermissionRequest(request);
                return;
            }

            super.onPermissionRequest(
                    new FilteredPermissionRequest(request, allowed.toArray(new String[0]))
            );
        }
    }

    /** Presents a narrowed resource list to Capacitor's permission launcher. */
    private static final class FilteredPermissionRequest extends PermissionRequest {

        private final PermissionRequest delegate;
        private final String[] resources;

        FilteredPermissionRequest(PermissionRequest delegate, String[] resources) {
            this.delegate = delegate;
            this.resources = resources.clone();
        }

        @Override
        public Uri getOrigin() {
            return delegate.getOrigin();
        }

        @Override
        public String[] getResources() {
            return resources.clone();
        }

        @Override
        public void grant(String[] grantedResources) {
            List<String> safe = new ArrayList<>();
            List<String> allowList = Arrays.asList(resources);
            for (String resource : grantedResources) {
                if (allowList.contains(resource)) {
                    safe.add(resource);
                }
            }
            delegate.grant(safe.toArray(new String[0]));
        }

        @Override
        public void deny() {
            delegate.deny();
        }
    }
}
