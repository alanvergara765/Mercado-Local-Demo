#!/usr/bin/env bash
# Arma la carpeta lista para copiar al pendrive y un .zip con ella.
# Uso: ./build-pendrive.sh   -> crea dist/MercadoLocal-Demo/ y dist/MercadoLocal-Demo.zip
set -euo pipefail
cd "$(dirname "$0")"
OUT=dist/MercadoLocal-Demo
rm -rf dist && mkdir -p "$OUT/app"
cp pendrive/* "$OUT/"
cp launcher/MercadoLocal.exe "$OUT/"
cp index.html admin.html localdb.js sw.js manifest-vitrina.json manifest-admin.json ./*.png "$OUT/app/"
# Saltos de linea de Windows para que el LEEME se vea bien en el Bloc de notas
sed -i 's/$/\r/' "$OUT/LEEME.txt"
(cd dist && zip -qr MercadoLocal-Demo.zip MercadoLocal-Demo)
echo "Listo: dist/MercadoLocal-Demo.zip"
