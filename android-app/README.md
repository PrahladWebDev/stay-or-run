# Android app

The same game from `public/`, packed with Capacitor. Everything is inside the app, so it works without internet.

- App ID: `in.prahladsingh.island` (can never change after the first release)
- Test app: `in.prahladsingh.island.test`, so it can sit beside the real one
- Every push that changes the game builds `island-test.apk`. Newest download: [Releases, android-test](https://github.com/PrahladWebDev/stay-or-run/releases/tag/android-test)

## The Google Play file (AAB)

Google Play needs a file signed with your own upload key. Do this once.

1. Make the key on your VPS. Choose a password without spaces or quotes.

   ```
   mkdir -p ~/island-key && cd ~/island-key && chmod 700 .
   read -rsp "New key password: " P; echo
   openssl req -x509 -newkey rsa:4096 -nodes -keyout k.pem -out c.pem -days 10950 -subj "/CN=Prahlad Singh"
   openssl pkcs12 -export -inkey k.pem -in c.pem -name upload -passout "pass:$P" -out play.p12
   rm k.pem c.pem; unset P
   base64 -w0 play.p12; echo
   ```

2. In GitHub open Settings, Secrets and variables, Actions, and add two secrets:
   - `PLAY_KEY_BASE64`: the long line that the last command printed
   - `PLAY_KEY_PASSWORD`: the password
3. Actions, Android app, Run workflow. Download `google-play-aab` at the bottom of the finished run, unzip it and upload the `.aab` in Play Console.

Keep a copy of `play.p12` and the password in a safe place. Never commit the file, and never send it or the password to anybody.

## On a laptop

Needs Node 24, Java 21 and the Android SDK.

```
cd android-app
npm ci
npm run sync
cd android && ./gradlew assembleDebug
```
