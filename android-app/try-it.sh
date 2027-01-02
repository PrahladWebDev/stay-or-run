#!/usr/bin/env bash
# Starts the app on an Android emulator without internet, plays a little and takes pictures. Used by GitHub Actions.
set -euo pipefail
APK=$1
APP=in.prahladsingh.island.test
IMG="system-images;android-36;google_apis;x86_64"
SDK=$ANDROID_HOME
mkdir -p pictures "$HOME/avd"
export ANDROID_AVD_HOME=$HOME/avd
trap 'cp emulator.log pictures/ 2>/dev/null; "$ANDROID_HOME/platform-tools/adb" logcat -d | grep -E "Capacitor|chromium|AndroidRuntime|lowmemorykiller|WebView|DEBUG  " | grep -vE "Cronet|cronet|Dns|ServerTiming|PrefCtrl|NavigationMode" | tail -25 | cut -c1-260; grep -iE "gl|gpu|render" emulator.log | tail -12 | cut -c1-200 || true' EXIT
sudo apt-get install -y imagemagick >/dev/null 2>&1 || true

echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm.rules >/dev/null
sudo udevadm control --reload-rules && sudo udevadm trigger --name-match=kvm
TOOLS=$SDK/cmdline-tools/latest/bin
yes | "$TOOLS/sdkmanager" --install emulator "$IMG" >/dev/null || true
echo no | "$TOOLS/avdmanager" create avd -n test -k "$IMG" -d pixel_6 --force
"$SDK/emulator/emulator" -avd test -no-window -no-audio -no-boot-anim -no-snapshot -gpu ${GPU:-swangle_indirect} -memory 4096 -cores 4 > emulator.log 2>&1 &
adb=$SDK/platform-tools/adb
timeout 300 "$adb" wait-for-device
for _ in $(seq 100); do [ "$("$adb" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break; sleep 3; done
"$adb" shell cmd connectivity airplane-mode enable || true
"$adb" install "$APK"
"$adb" shell settings put secure immersive_mode_confirmations confirmed # Android explains full screen once, which would cover the game
"$adb" logcat -c
"$adb" shell am start -n "$APP/in.prahladsingh.island.MainActivity"
node android-app/try-it.mjs "$adb" "$APP"
"$adb" logcat -d | grep -E "Capacitor|chromium|AndroidRuntime" | tail -60 > pictures/log.txt || true
if "$adb" logcat -d | grep -q "FATAL EXCEPTION"; then echo "The app crashed"; "$adb" logcat -d | grep -A25 "FATAL EXCEPTION" | head -40; exit 1; fi
