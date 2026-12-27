#!/bin/bash
# Gera o APK do Frida sem Gradle, com os pacotes do Android SDK do Debian/Ubuntu:
#   sudo apt install android-sdk-platform-23 android-sdk-build-tools apksigner zipalign dalvik-exchange
# Uso: FRIDA_KS_PASS=suasenha VCODE=2 VNAME=1.1 scripts/build-apk.sh
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
A="$ROOT/android"
OUT="$ROOT/build"
SDK=/usr/lib/android-sdk
BT=$SDK/build-tools/29.0.3
JAR=$SDK/platforms/android-23/android.jar
mkdir -p "$OUT"
# copia o app web para os assets
rm -rf "$A/assets/www" && mkdir -p "$A/assets" && cp -r "$ROOT/app/www" "$A/assets/www"
cd "$OUT"
rm -rf "$OUT/gen" "$OUT/classes" "$OUT/res.zip" "$OUT/base.apk" "$OUT/unsigned.apk" "$OUT/aligned.apk" "$OUT/classes.dex" "$OUT/frida.apk"
mkdir -p gen classes
$BT/aapt2 compile --dir "$A/res" -o res.zip
$BT/aapt2 link -o base.apk -I "$JAR" --manifest "$A/AndroidManifest.xml" \
   --min-sdk-version 23 --target-sdk-version 34 --version-code "${VCODE:-1}" --version-name "${VNAME:-1.0}" \
   -A "$A/assets" --java gen --auto-add-overlay res.zip -0 wasm
javac -nowarn -Xlint:-options -source 8 -target 8 -bootclasspath "$JAR" -d classes $(find gen "$A/src" -name '*.java')
dalvik-exchange --dex --output=classes.dex classes
cp base.apk unsigned.apk
zip -j -q unsigned.apk classes.dex
$BT/zipalign -f -p 4 unsigned.apk aligned.apk
# A chave de assinatura NÃO fica no repositório. Informe a sua pelas variáveis abaixo.
KS="${FRIDA_KEYSTORE:-$ROOT/keystore/frida.jks}"
: "${FRIDA_KS_PASS:?Defina FRIDA_KS_PASS com a senha da chave de assinatura}"
if [ ! -f "$KS" ]; then
  echo "Chave não encontrada em $KS; criando uma nova (apps assinados com outra chave não instalam por cima)." >&2
  mkdir -p "$(dirname "$KS")"
  keytool -genkeypair -v -keystore "$KS" -alias frida -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$FRIDA_KS_PASS" -keypass "$FRIDA_KS_PASS" -dname "CN=Frida SQL, O=Frida, C=BR" >/dev/null 2>&1
fi
$BT/apksigner sign --ks "$KS" --ks-pass env:FRIDA_KS_PASS --key-pass env:FRIDA_KS_PASS --ks-key-alias frida \
   --min-sdk-version 23 --out frida.apk aligned.apk
$BT/apksigner verify --print-certs frida.apk | head -3
ls -la frida.apk
