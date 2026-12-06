"""Extract text from downloaded files into text/rulemaking/.

Usage: python3 -I extract_text.py OUTDIR FILE [FILE ...]
PDF -> pdftotext -layout; DOCX -> textutil; DOC/RTF -> textutil; HTML/TXT from FR -> tag strip.
Output name: <basename without ext>.txt
"""
import html
import os
import re
import subprocess
import sys


def main():
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    for f in sys.argv[2:]:
        base, ext = os.path.splitext(os.path.basename(f))
        ext = ext.lower().lstrip(".")
        dst = os.path.join(out, base + ".txt")
        if os.path.exists(dst):
            continue
        try:
            if ext == "pdf":
                subprocess.run(["pdftotext", "-layout", f, dst], check=True,
                               stderr=subprocess.DEVNULL)
            elif ext in ("docx", "doc", "rtf", "wpd", "htm"):
                subprocess.run(["textutil", "-convert", "txt", "-output", dst, f],
                               check=True, stderr=subprocess.DEVNULL)
            elif ext == "txt":
                raw = open(f, "rb").read().decode("utf-8", "replace")
                if "<pre" in raw or "<html" in raw.lower():
                    raw = re.sub(r"<[^>]+>", "", raw)
                    raw = html.unescape(raw)
                open(dst, "w").write(raw)
            else:
                print("skip", f)
                continue
        except subprocess.CalledProcessError as e:
            print("fail", f, e)
            continue
        size = os.path.getsize(dst) if os.path.exists(dst) else 0
        print(dst, size)


main()
