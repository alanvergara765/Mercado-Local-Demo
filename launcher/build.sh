#!/usr/bin/env bash
# Compila MercadoLocal.exe (necesita mingw-w64: apt-get install gcc-mingw-w64-x86-64)
set -euo pipefail
cd "$(dirname "$0")"
x86_64-w64-mingw32-windres launcher.rc -O coff -o launcher.res
x86_64-w64-mingw32-gcc -O2 -s -municode -mwindows launcher.c launcher.res -o MercadoLocal.exe -lshell32 -luser32
rm -f launcher.res
