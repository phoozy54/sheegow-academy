# Sheegow Academy — R8 rules.
#
# The Android side of this app is a thin Capacitor shell around the live site:
# plugins are discovered by reflection, and the WebView bridge is reached by
# name. R8 must never rename or remove those entry points.

# Capacitor core, plugins and their annotations.
-keep class com.getcapacitor.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keep class * extends com.getcapacitor.Plugin { *; }

# Our own activity and the hardened WebChromeClient.
-keep class com.sheegowacademy.app.** { *; }

# Cordova compatibility layer used by the bundled plugin bridge.
-keep class org.apache.cordova.** { *; }

# Anything exposed to JavaScript by name.
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Reflection relies on annotations, signatures and inner-class metadata.
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile
