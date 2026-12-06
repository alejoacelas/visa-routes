"""Wayback helpers: paced CDX queries and id_ fetches with retry on 429/503."""
import json, time, urllib.request, urllib.parse, urllib.error

UA = "Mozilla/5.0 (research script; archival lookups)"
_last = [0.0]

def _get(url, pace=1.5, tries=6, timeout=60):
    for i in range(tries):
        wait = pace - (time.time() - _last[0])
        if wait > 0:
            time.sleep(wait)
        _last[0] = time.time()
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (429, 503, 502, 504):
                time.sleep(10 * (i + 1)); continue
            if e.code == 404:
                return None
            raise
        except Exception:
            time.sleep(5 * (i + 1)); continue
    return None

def cdx(url, **params):
    q = {"url": url, "output": "json"}
    q.update(params)
    s = "http://web.archive.org/cdx/search/cdx?" + urllib.parse.urlencode(q, doseq=True)
    b = _get(s)
    if not b:
        return []
    try:
        rows = json.loads(b)
    except Exception:
        return []
    if not rows:
        return []
    head = rows[0]
    return [dict(zip(head, r)) for r in rows[1:]]

def fetch(ts, url):
    return _get(f"https://web.archive.org/web/{ts}id_/{url}", pace=2.0)
