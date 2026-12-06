#!/bin/bash
# usage: fetch_list.sh <outdir> < list   (lines: name url)
cd "$1" || exit 1
while read -r n u; do
  [ -z "$n" ] && continue
  curl -sL -m 40 -A "Mozilla/5.0" -o "$n" -w "%{http_code} $n %{size_download} %{url_effective}\n" "$u" < /dev/null
done
