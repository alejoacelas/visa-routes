#!/bin/bash
# usage: wayback.sh <slug> <timestamp> <original-url> <outname>  -- fetch id_ snapshot with retries into raw/forms/<slug>/
slug="$1"; ts="$2"; url="$3"; out="raw/forms/$slug/$4"
for i in 1 2 3 4; do
  code=$(curl -sL -m 150 -o "$out" -w '%{http_code}' "https://web.archive.org/web/${ts}id_/${url}")
  [ "$code" = "200" ] && break; sleep 15
done
echo "$code $(file -b "$out" | cut -c1-40) $out"
