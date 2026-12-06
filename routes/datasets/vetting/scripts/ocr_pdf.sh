#!/bin/sh
# OCR a scanned PDF into a text file.
# Usage: sh ocr_pdf.sh INPUT.pdf OUTPUT.txt
set -e
in="$1"; out="$2"
tmp=$(mktemp -d)
pdftoppm -r 250 -png "$in" "$tmp/p"
: > "$out"
for img in "$tmp"/p*.png; do
  tesseract "$img" stdout 2>/dev/null >> "$out"
done
rm -r "$tmp"
