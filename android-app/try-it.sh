#!/usr/bin/env bash
# Starts the app on an Android emulator without internet, plays a little and takes pictures. Used by GitHub Actions.
set -euo pipefail
APK=$1
APP=in.prahladsingh.island.test
IMG="system-images;android-36;google_apis;x86_64"
SDK=$ANDROID_HOME
mkdir -p pictures "$HOME/avd"
export ANDROID_AVD_HOME=$HOME/avd
trap 'cp emulator.log pictures/ 2>/dev/null; tail -20 emulator.log || true' EXIT

echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm.rules >/dev/null
sudo udevadm control --reload-rules && sudo udevadm trigger --name-match=kvm
TOOLS=$SDK/cmdline-tools/latest/bin
yes | "$TOOLS/sdkmanager" --install emulator "$IMG" >/dev/null || true
echo no | "$TOOLS/avdmanager" create avd -n test -k "$IMG" -d pixel_6 --force
"$SDK/emulator/emulator" -avd test -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -memory 4096 -cores 4 > emulator.log 2>&1 &
adb=$SDK/platform-tools/adb
timeout 300 "$adb" wait-for-device
for _ in $(seq 100); do [ "$("$adb" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break; sleep 3; done
"$adb" shell cmd connectivity airplane-mode enable || true
"$adb" install "$APK"
"$adb" logcat -c
shot() { "$adb" exec-out screencap -p > "pictures/$1.png"; echo "picture $1, app process: $("$adb" shell pidof $APP || echo gone)"; }
focus() { "$adb" shell dumpsys activity activities | grep -m1 -E "topResumedActivity|mResumedActivity" || true; }

"$adb" shell am start -n "$APP/in.prahladsingh.island.MainActivity"
sleep 2; shot 1-start
sleep 45; shot 2-title
read -r W H < <("$adb" shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -1 | tr x ' ')
echo "screen $W x $H"
"$adb" shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1 && "$adb" pull /sdcard/u.xml pictures/u.xml >/dev/null || true
tap() { # by the text on the button
  local b; b=$("$adb" exec-out cat /sdcard/u.xml | tr '>' '\n' | grep -m1 -E "(text|content-desc)=\"$1\"" | grep -oE '\[[0-9]+,[0-9]+\]\[[0-9]+,[0-9]+\]' | tr -c '0-9\n' ' ') || true
  if [ -n "$b" ]; then set -- $b; "$adb" shell input tap $((($1 + $3) / 2)) $((($2 + $4) / 2)); echo "tapped"; else echo "no button $1"; "$adb" shell input tap "$2" "$3"; fi
}
tap "All islands" $((W / 4)) $((H * 82 / 100)); sleep 8; shot 3-all-islands
"$adb" shell input keyevent 4; sleep 5; shot 4-back-closes-list; focus
tap "Play" $((W * 3 / 4)) $((H * 82 / 100)); sleep 20; shot 5-playing
"$adb" shell input swipe $((W / 4)) $((H * 70 / 100)) $((W / 4)) $((H * 60 / 100)) 2500; sleep 4; shot 6-walked
"$adb" shell input keyevent 4; sleep 6; shot 7-back-to-title; focus
"$adb" shell input keyevent 4; sleep 4; shot 8-back-leaves-app; focus
"$adb" logcat -d | grep -E "Capacitor|chromium|AndroidRuntime" | tail -60 > pictures/log.txt || true
if "$adb" logcat -d | grep -q "FATAL EXCEPTION"; then echo "The app crashed"; "$adb" logcat -d | grep -A25 "FATAL EXCEPTION" | head -40; exit 1; fi
