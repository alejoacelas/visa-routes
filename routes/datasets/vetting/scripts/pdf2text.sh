#!/bin/bash
# usage: pdf2text.sh in.pdf out.txt  -- adds "=== page N ===" markers
pdftotext -layout "$1" - | awk 'BEGIN{p=1; print "=== page 1 ==="} {n=split($0,a,"\f"); for(i=1;i<=n;i++){ if(i>1){p++; print "=== page " p " ==="} print a[i]}}' > "$2"
