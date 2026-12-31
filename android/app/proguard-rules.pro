# Keep JavaScriptInterface bridge methods for Booboink WebView
-keepclassmembers class de.micv.booboink.MainActivity$BooboinkAndroidBridge {
    @android.webkit.JavascriptInterface <methods>;
}
