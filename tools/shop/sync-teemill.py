"""Refreshes the shop's data from Teemill: the garments that can be printed on, and the
products already in pumpchic.teemill.com. Needs no key. Run it after adding or repricing a
product in Teemill, then commit the changes:  python3 tools/shop/sync-teemill.py
"""
import io, json, os, re, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

STORE = "https://pumpchic.teemill.com"
DIVISION = "215129"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../assets/shop")

# Garments offered for the new designs, in menu order: Teemill item code, type, cut, colours.
# The colours are the ones a free Teemill account can sell and that aren't being discontinued,
# from the Studio Catalogue of 21 December 2026. They are listed here because Teemill's own data
# (the address in garments() below) includes colours it no longer makes, and it prints those on white.
GARMENTS = [
    ("RNA1", "Tee", "Men’s", "Athletic Grey, Navy Blue, Black, White, Mustard, Red, Dark Grey"),
    ("RNB14", "Tee", "Women’s", "White, Black, Navy Blue, Stone Blue, Mauve, Mustard, Khaki, Pink, Athletic Grey"),
    ("RNB27", "Boxy tee", "", "White, Stone Blue, Black"),
    ("RNA7", "Hoodie", "Men’s", "Light Heather, Black"),
    ("RNB33", "Hoodie", "Women’s", "Black"),
    ("RNA4", "Sweatshirt", "Men’s", "Navy Blue, Light Heather, Black, Khaki"),
    ("RNB18", "Sweatshirt", "Women’s", "Light Heather, Black"),
    ("RNA26", "Long sleeve", "Men’s", "Athletic Grey, Navy Blue, White, Black, Denim Blue"),
    ("RNB22", "Long sleeve", "Women’s", "Navy Blue, White, Black"),
    ("RNB3", "Vest", "", "Black, White"),
    ("RNC1", "Kids’ tee", "", "Mauve, Pink, Mustard, Denim Blue, Black, White, Bright Blue"),
    ("RNT1", "Tote bag", "", "Natural, White, Black"),
    ("RNK25", "Mug", "", "White"),
]
# Shirts that share a design are shown as one, with a choice of cut.
FAMILIES = [
    ("deco-chic", "Deco"), ("brooks", "Brooks"), ("bullseye", "Bullseye"),
    ("handwritten-white", "Handwritten"), ("handwritten-gradient", "Handwritten, in gradient"),
    ("spectrum", "Spectrum"), ("sketchy-mens-dark", "Sketchy, after dark"), ("sketchy-womens-dark", "Sketchy, after dark"),
    ("next", "Sketchy"), ("sketchy", "Sketchy"), ("save-a-snowman", "Save a snowman"),
]


def get(url):
    with urllib.request.urlopen(url, timeout=40) as r:
        return r.read()


def get_json(url):
    return json.loads(get(url))


def save_image(url, name, width=720):
    """Saves a WebP copy and returns (site path, image), or None if Teemill has lost the picture."""
    try:
        im = Image.open(io.BytesIO(get(f"{url.split('?')[0]}.webp?w={width}&h=auto")))
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return None
        raise
    im.save(os.path.join(OUT, name), quality=84, method=4)
    return name, im


def fabric(im):
    """The garment's colour, from the middle of the picture."""
    w, h = im.size
    px = im.convert("RGB").crop((int(w * .45), int(h * .5), int(w * .55), int(h * .6))).resize((1, 1), Image.BOX)
    return "#%02x%02x%02x" % px.getpixel((0, 0))


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def garments(pool):
    blanks = {p["item_code"]: p for p in get_json("https://teemill.com/omnis/v3/product/options")["data"]}
    out = []
    for code, kind, cut, sold in GARMENTS:
        if code not in blanks:
            print("no longer offered by Teemill:", code)
            continue
        cols = {c: blanks[code]["colours"][c] for c in sold.split(", ") if c in blanks[code]["colours"]}
        got = list(pool.map(lambda c: save_image(cols[c], f"blanks/{code}-{slug(c)}.webp"), cols))
        colours = [{"name": c, "img": g[0], "hex": fabric(g[1])} for c, g in zip(cols, got) if g]
        size = next(g[1].size for g in got if g)
        out.append({"code": code, "type": kind, "cut": cut, "size": size, "area": blanks[code]["design_placement"], "colours": colours})
    return out


def originals(pool):
    urls = re.findall(r"/product/([^/<]+)/", get(STORE + "/sitemap.xml").decode())

    def one(s):
        try:
            p = get_json(f"{STORE}/omnis/v3/division/{DIVISION}/products/{s}/")
        except urllib.error.HTTPError:
            return None  # listed in the sitemap but no longer on sale
        if "name" not in p or not p.get("enableAddToCart"):
            return None
        colours = []
        for c in p["options"].values():
            if not c.get("flatImage"):
                continue
            img = save_image(c["flatImage"]["full"], f"originals/{s}-{slug(c['colour'])}.webp")
            if img:
                colours.append({"name": c["colour"], "hex": c["thumbnail"]["value"], "img": img[0], "sizes": list(c["sizes"])})
        life = p["lifestyleImages"]
        photo = save_image(life[0]["full"], f"originals/{s}.webp") if life else None
        cut = "Women’s" if "women" in p["name"].lower() else "Men’s" if "men" in p["name"].lower() else ""
        return {"slug": s, "cut": cut, "price": p["price"], "spec": p["specifications"], "photo": photo and photo[0], "colours": colours}

    out = {}
    for p in filter(None, pool.map(one, urls)):
        name = next((n for prefix, n in FAMILIES if p["slug"].startswith(prefix)), p["slug"].replace("-", " ").capitalize())
        out.setdefault(name, []).append(p)
    order = [n for _, n in FAMILIES]
    return [{"name": n, "products": ps} for n, ps in sorted(out.items(), key=lambda kv: order.index(kv[0]) if kv[0] in order else -1)]


if __name__ == "__main__":
    for d in ("blanks", "originals"):
        os.makedirs(os.path.join(OUT, d), exist_ok=True)
    with ThreadPoolExecutor(12) as pool:
        data = {"garments": garments(pool), "originals": originals(pool)}
    with open(os.path.join(OUT, "catalogue.json"), "w") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    print(len(data["garments"]), "garments,", sum(len(o["products"]) for o in data["originals"]), "existing products")
