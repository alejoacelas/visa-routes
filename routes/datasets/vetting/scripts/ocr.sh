#!/bin/bash
# usage: ocr.sh in.pdf out.txt  -- rasterise each page (200dpi) to a temp dir and OCR with tesseract, with page markers
tmp=$(mktemp -d); pdftoppm -r 200 -png "$1" "$tmp/p" 2>/dev/null
: > "$2"; n=0
for img in $(ls "$tmp"/p-*.png | sort -V); do n=$((n+1)); echo "=== page $n (OCR) ===" >> "$2"; tesseract "$img" - 2>/dev/null >> "$2"; done
rm -r "$tmp"
