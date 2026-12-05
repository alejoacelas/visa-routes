#!/bin/bash
# Fetch State's full designated-sponsor table (wpDataTables table 45) into $1 (default /tmp/j1-sponsors-raw).
# Gets the nonce from the sponsor-search page, then POSTs with length=-1. Exits non-zero on failure.
OUT=${1:-/tmp/j1-sponsors-raw}; mkdir -p "$OUT"
UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
PAGE=https://j1visa.state.gov/participants/how-to-apply/sponsor-search/
code=$(curl -s -A "$UA" --compressed --max-time 60 -c "$OUT/cookies.txt" -o "$OUT/sponsor-search.html" -w '%{http_code}' "$PAGE")
echo "page: $code"; [ "$code" = 200 ] || exit 1
nonce=$(grep -o 'wdtNonceFrontendServerSide_45" value="[^"]*' "$OUT/sponsor-search.html" | sed 's/.*value="//')
[ -n "$nonce" ] || nonce=$(grep -o 'wdtNonceFrontendEdit_45" value="[^"]*' "$OUT/sponsor-search.html" | sed 's/.*value="//')
echo "nonce: $nonce"
code=$(curl -s -A "$UA" --compressed --max-time 300 -b "$OUT/cookies.txt" -e "$PAGE" \
  -o "$OUT/official-table45.json" -w '%{http_code}' \
  --data-urlencode draw=1 --data-urlencode start=0 --data-urlencode length=-1 \
  --data-urlencode "wdtNonce=$nonce" \
  'https://j1visa.state.gov/wp-admin/admin-ajax.php?action=get_wdtable&table_id=45')
echo "ajax: $code"; [ "$code" = 200 ] || exit 1
python3 -I -c 'import json,sys; d=json.load(open(sys.argv[1])); print("rows", len(d["data"]), "of", d.get("recordsTotal"))' "$OUT/official-table45.json"
