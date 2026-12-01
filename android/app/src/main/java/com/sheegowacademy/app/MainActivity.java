package com.sheegowacademy.app;

import android.net.Uri;
import android.os.Bundle;
import android.webkit.CookieManager;
import android.webkit.PermissionRequest;
import android.webkit.WebView;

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
        webView.setWebViewClient(new com.getcapacitor.BridgeWebViewClient(bridge) {
            @Override
            public void onReceivedError(WebView view, int errorCode, String description, String failingUrl) {
                if (errorCode == ERROR_HOST_LOOKUP || errorCode == ERROR_CONNECT || errorCode == ERROR_TIMEOUT) {
                    view.loadUrl("file:///android_asset/public/offline.html");
                    return;
                }
                super.onReceivedError(view, errorCode, description, failingUrl);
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
