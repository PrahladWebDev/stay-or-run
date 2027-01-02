package in.prahladsingh.island;

import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // The start screen stays until its one second animation is over. The game loads behind it meanwhile.
        SplashScreen splash = SplashScreen.installSplashScreen(this);
        long until = SystemClock.uptimeMillis() + (Build.VERSION.SDK_INT >= 31 && savedInstanceState == null ? 1000 : 0);
        splash.setKeepOnScreenCondition(() -> SystemClock.uptimeMillis() < until);

        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        fullScreen();

        // Back first closes what is open in the game. On the start screen it leaves the app.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                getBridge().getWebView().evaluateJavascript("window.gameBack ? gameBack() : false", closed -> {
                    if (!"true".equals(closed)) moveTaskToBack(true);
                });
            }
        });
    }

    // Android shows its bars again after a dialog or another app, so they are hidden again here
    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) fullScreen();
    }

    private void fullScreen() {
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        bars.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        bars.hide(WindowInsetsCompat.Type.systemBars());
    }
}
