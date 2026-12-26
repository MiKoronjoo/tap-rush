$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
Set-Location (Split-Path $PSScriptRoot -Parent)
$tools = '.tools/android-15'
$platform = '.tools/platform/android-35/android.jar'
if (!(Test-Path "$tools/aapt2.exe") -or !(Test-Path $platform)) {
    $sdk = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { "$env:LOCALAPPDATA/Android/Sdk" }
    $tools = "$sdk/build-tools/35.0.0"
    $platform = "$sdk/platforms/android-35/android.jar"
}
if (!(Test-Path "$tools/aapt2.exe") -or !(Test-Path $platform)) { throw 'Install Android SDK Platform 35 and Build Tools 35.0.0.' }
$work = '.build/android'
New-Item -ItemType Directory -Force "$work/res/drawable-nodpi","$work/classes",'release' | Out-Null
Copy-Item dist/icon-512.png "$work/res/drawable-nodpi/icon.png"
& "$tools/aapt2.exe" compile --dir "$work/res" -o "$work/res.zip"
& "$tools/aapt2.exe" link -I $platform -o "$work/base.apk" --manifest android/AndroidManifest.xml -A dist "$work/res.zip"
javac -encoding UTF-8 --release 8 -classpath $platform -d "$work/classes" android/MainActivity.java
jar --create --file "$work/classes.jar" -C "$work/classes" .
java -cp "$tools/lib/d8.jar" com.android.tools.r8.D8 --min-api 26 --lib $platform --output $work "$work/classes.jar"
jar --update --file "$work/base.apk" -C $work classes.dex
& "$tools/zipalign.exe" -f 4 "$work/base.apk" "$work/aligned.apk"
$key = "$HOME/.android/taprush-debug.keystore"
if (!(Test-Path $key)) {
    New-Item -ItemType Directory -Force "$HOME/.android" | Out-Null
    keytool -genkeypair -keystore $key -storepass android -keypass android -alias taprush -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Tap Rush Local Debug"
}
$apk = 'release/TapRush.apk'
java -jar "$tools/lib/apksigner.jar" sign --ks $key --ks-pass pass:android --v4-signing-enabled false --out $apk "$work/aligned.apk"
java -jar "$tools/lib/apksigner.jar" verify --verbose $apk
& "$tools/zipalign.exe" -c 4 $apk
& "$tools/aapt2.exe" dump badging $apk | Select-String 'package:|SdkVersion|sdkVersion|launchable-activity'
Compress-Archive -Path 'dist/*' -DestinationPath 'release/TapRush-PWA.zip' -Force
Get-ChildItem release | Select-Object Name,Length
