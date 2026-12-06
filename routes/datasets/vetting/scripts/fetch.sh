#!/bin/bash
# usage: fetch.sh <slug> <url> [outname]  -- downloads into raw/forms/<slug>/, prints status/type/size
slug="$1"; url="$2"; name="${3:-$(basename "${url%%\?*}")}"
out="raw/forms/$slug/$name"
code=$(curl -sL -m 90 -A "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36" -o "$out" -w '%{http_code} %{content_type} %{size_download}' "$url")
echo "$code $out"
