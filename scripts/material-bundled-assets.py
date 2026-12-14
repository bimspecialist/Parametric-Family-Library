"""Build local CC0 material maps. Fail rather than silently substitute textures."""
import time, os, urllib.error
import base64, hashlib, io, json, re, urllib.request, zipfile
from pathlib import Path
from PIL import Image
PACKS=[
    ('Wood049', 'Wood 049', 'Wood', 'PBR', 1, 0),
    ('Marble001', 'Ivory marble 001', 'Stone', 'PBR', 1, 0),
    ('WoodFloor007', 'Rustic planks 007', 'Wood', 'PBR', 1, 0),
    ('Fabric026', 'Crimson weave 026', 'Fabric', 'PBR', 1, 0),
    ('Tiles074', 'Checkerboard marble 074', 'Tiles', 'PBR', 1, 0),
    ('Bricks030', 'Strip brickwork 030', 'Masonry', 'PBR', 1, 0),
    ('Metal032', 'Blue grey metal 032', 'Metal', 'PBR', 1, 1),
    ('Concrete031', 'Charcoal concrete 031', 'Concrete', 'PBR', 1, 0),
    ('Leather001', 'Brown leather 001', 'Leather', 'PBR', 1, 0),
    ('Plaster001', 'Pale plaster 001', 'Plaster', 'PBR', 1, 0),
    ('PavingStones036', 'Mossy paving 036', 'Paving', 'PBR', 1, 0),
    ('Wood048', 'Golden grain 048', 'Wood', 'PBR', 1, 0),
    ('Wood051', 'Dark grain 051', 'Wood', 'PBR', 1, 0),
    ('WoodFloor051', 'Light parquet 051', 'Wood', 'PBR', 1, 0),
    ('Fabric009', 'Cross stitch 009', 'Fabric', 'PBR', 1, 0),
    ('Fabric030', 'Graphite fabric 030', 'Fabric', 'PBR', 1, 0),
    ('Marble012', 'Silver marble 012', 'Stone', 'PBR', 1, 0),
    ('Metal009', 'Satin metal 009', 'Metal', 'PBR', 1, 1),
    ('Tiles004', 'Mint mosaic 004', 'Tiles', 'PBR', 1, 0),
    ('Tiles036', 'Grey square tiles 036', 'Tiles', 'PBR', 1, 0),
    ('Bricks001', 'Red brickwork 001', 'Masonry', 'PBR', 1, 0),
    ('Concrete034', 'Pale concrete 034', 'Concrete', 'PBR', 1, 0),
    ('Asphalt012', 'Asphalt 012', 'Paving', 'PBR', 1, 0),
    ('Ground037', 'Mossy ground 037', 'Landscape', 'PBR', 1, 0),
    ('Rock030', 'Dark rock 030', 'Stone', 'PBR', 1, 0),
    ('Wood001', 'Light wood 001', 'Wood', 'Approximation', 1, 0),
    ('Fabric001', 'Woven fabric 001', 'Fabric', 'Approximation', 1, 0),
    ('Concrete040', 'Concrete 040', 'Concrete', 'Surface photogrammetry', 1.4, 0),
    ('Marble006', 'Dark marble 006', 'Stone', 'Procedural', 1, 0),
    ('Metal010', 'Brushed steel 010', 'Metal', 'Procedural', 1, 1),
]
KEYS={"color":"base","normalgl":"normal","roughness":"roughness","metalness":"metalness","ambientocclusion":"ao","displacement":"bump"}
root=Path("assets/material-bundled");root.mkdir(parents=True,exist_ok=True)
catalog=[];audit=[]
for asset,name,category,technique,scale,metal in PACKS:
    url="https://ambientcg.com/get?file="+asset+"_1K-JPG.zip"
    req=urllib.request.Request(url,headers={"User-Agent":"BIM-Specialist-CC0-build/1.0"})
    cache=os.getenv("BIM_ARCHIVE_DIR")
    if cache:
        raw=(Path(cache)/(asset+".zip")).read_bytes()
    else:
        for attempt in range(3):
            try:
                with urllib.request.urlopen(req,timeout=90) as response:
                    raw=response.read(24000001)
                    assert response.geturl().startswith("https://")
                break
            except (urllib.error.URLError,TimeoutError):
                if attempt==2: raise
                time.sleep(2**(attempt+1))
    assert len(raw)<=24000000,asset
    maps={};hashes={};dimensions={}
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        for entry in z.infolist():
            m=re.fullmatch(re.escape(asset)+r"_(?:1K(?:-JPG)?)_([A-Za-z]+)\.jpe?g",Path(entry.filename).name,re.I)
            key=KEYS.get(m.group(1).lower()) if m else None
            if not key: continue
            assert key not in maps and entry.file_size<=8000000
            data=z.read(entry)
            with Image.open(io.BytesIO(data)) as im:
                im.load()
                assert im.format=="JPEG" and 64<=im.width<=2048 and 64<=im.height<=2048
                dimensions[key]=list(im.size)
                if key=="base":
                    im=im.convert("RGB");im.thumbnail((192,192));im.save(root/(asset+".jpg"),quality=85)
            maps[key]="data:image/jpeg;base64,"+base64.b64encode(data).decode()
            hashes[key]=hashlib.sha256(data).hexdigest()
    assert {"base","normal","roughness"}<=maps.keys(),(asset,maps.keys())
    assert len(set(map(tuple,dimensions.values())))==1,asset
    assert not metal or "metalness" in maps,asset
    assert sum(map(len,maps.values()))<=12000000,asset
    source={"id":asset,"provider":"ambientCG","license":"CC0-1.0","url":"https://ambientcg.com/view?id="+asset}
    catalog.append(dict(name=name,category=category,source=source,technique=technique,pack=asset,color="#ffffff",pattern="solid",roughness=1,metalness=metal,normalStrength=1,scale=scale,textureResolution=1024))
    (root/(asset+".js")).write_text("window.BIMBundledMaps["+json.dumps(asset)+"]="+json.dumps(maps,separators=(",",":"))+";\n")
    audit.append(dict(source=source,technique=technique,download=url,archive_sha256=hashlib.sha256(raw).hexdigest(),map_sha256=hashes,dimensions=dimensions,scale_m=scale,scale_status="Source width" if asset=="Concrete040" else "Illustrative editable default"))
    print("PASS",asset,technique,list(maps),flush=True)
(root/"index.js").write_text("window.BIMBundledCatalog="+json.dumps(catalog,separators=(",",":"))+";\n")
(root/"provenance.json").write_text(json.dumps(audit,indent=2)+"\n")
assert sum(p.stat().st_size for p in root.iterdir())<=190000000
assert len({p["pack"] for p in catalog})==len(PACKS)
print("PASS",len(catalog),"CC0 local map packs")

# Bake the gallery before packaging, including synthetic finishes.
import subprocess
subprocess.run(["node","scripts/render-swatches.cjs"],check=True)
