#!/usr/bin/env python3
"""Inspect actual staged files, including links from every model; no network access."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import json, sys, xml.etree.ElementTree as ET

root = Path(sys.argv[1] if len(sys.argv) > 1 else "_site").resolve()
origin = "bim-specialist-library.onrender.com"
class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.refs = []
        self.canonical = []
        self.title = False
        self.desc = []
        self.nav = 0
        self.noindex = False
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "title": self.title = True
        if tag == "meta":
            if a.get("name","").lower() == "description":
                self.desc.append(a.get("content",""))
            if a.get("name","").lower() == "robots" and "noindex" in a.get("content",""):
                self.noindex = True
        if tag == "link" and a.get("rel","").lower() == "canonical":
            self.canonical.append(a.get("href",""))
        if tag in {"a","area","link","script","img","iframe","source","video","audio","track","object","embed","form","button","input"}:
            for attr in ("href","src","poster","data","action","formaction"):
                if attr in a and a[attr]: self.refs.append((tag,attr,a[attr]))
        if tag in {"a","area"} and a.get("href","").endswith("privacy.html"): self.nav += 1
    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)

def target(page, value):
    if not value or value.startswith("#"): return None
    s=urlsplit(value)
    if s.scheme not in ("","http","https"): return None
    if s.netloc and s.netloc.lower()!=origin: return None
    if not s.path: return page
    value=unquote(s.path)
    f=(root / value.lstrip("/")) if value.startswith("/") or s.netloc else page.parent / value
    f=f.resolve()
    if not f.is_relative_to(root): return f
    return f/"index.html" if f.is_dir() else f

catalog=json.loads((root/"families.json").read_text())
designs=[v for c in catalog for v in c.get("variants",[c])]
expected={d["url"] for d in designs}
expected.update({"index.html","about.html","privacy.html","terms.html","contact.html","custom-family.html","material-studio.html","space-studio.html","knowledge.html","asset-rights.html","catalog-index.html"})
ns={"s":"http://www.sitemaps.org/schemas/sitemap/0.9"}
locs=[e.text for e in ET.parse(root/"sitemap.xml").findall(".//s:loc",ns)]
assert len(locs)==len(set(locs))==len(expected),(len(locs),len(expected))
expected_locs={"https://"+origin+"/"+("" if p=="index.html" else p) for p in expected}
assert set(locs)==expected_locs,"Sitemap paths differ from staged catalog"
assert "Sitemap: https://"+origin+"/sitemap.xml" in (root/"robots.txt").read_text()
assert (root/"ads.txt").read_text().strip()=="google.com, pub-5386218928692257, DIRECT, f08c47fec0942fa0"
errors=[]; counters=Counter(); unknown=[]
for f in sorted(root.rglob("*.html")):
    rel=f.relative_to(root).as_posix()
    p=Page()
    p.feed(f.read_text(encoding="utf-8"))
    counters["html"]+=1
    if rel in expected:
        can="https://"+origin+"/"+("" if rel=="index.html" else rel)
        if p.canonical!=[can]: errors.append((rel,"canonical",str(p.canonical)))
        if len(p.desc)!=1 or not p.desc[0].strip() or not p.title: errors.append((rel,"metadata","missing or duplicate description/title"))
        if p.nav<1: errors.append((rel,"navigation","missing privacy link"))
    elif rel=="404.html":
        if not p.noindex: errors.append((rel,"404","missing noindex"))
    else: unknown.append(rel)
    for tag,attr,value in p.refs:
        try: t=target(f,value)
        except ValueError:
            errors.append((rel,tag+" "+attr,"invalid URL: "+value[:180]));continue
        if t is None: continue
        counters["local_references"]+=1
        if not t.is_relative_to(root) or not t.is_file(): errors.append((rel,tag+" "+attr,value[:180]))
print("Static acceptance inventory:",json.dumps(dict(counters),sort_keys=True))
print("Unlisted HTML (review, not presumed indexable):",json.dumps(unknown))
print("Sitemap verified:",len(locs),"canonical routes")
if errors:
    print("BROKEN OR INVALID REFERENCES:",len(errors))
    for row in errors[:80]: print(" | ".join(row))
    sys.exit(1)
print("PASS: all staged HTML references, model metadata, policy navigation, sitemap, robots, ads.txt and 404 noindex.")
