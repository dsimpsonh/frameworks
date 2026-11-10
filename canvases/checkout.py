#!/usr/bin/env python3
"""
canvases/checkout.py — the Canvas Pack buy button, in one place.

Checkout is a Stripe Payment Link (DiSH Creative Ltd account, Managed Payments). Paste it into
canvases/data/canvases.json → pack.checkout_url, then run:

  python3 canvases/checkout.py          # patch the buy block on /canvas/ and the five canvas pages in place

Until checkout_url is a real https://buy.stripe.com/… link, the button shows "coming soon" instead of a dead link.
render_pages.py uses buy_block() too, so a full rebuild gives the same markup.
"""
import html as H, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "canvases", "data", "canvases.json")

def live(p):
    u = p.get("checkout_url", "")
    return u.startswith("https://buy.stripe.com/") and "REPLACE" not in u

def buy_block(p, position, slug=None):
    """the button + fine print that close every pack box"""
    if live(p):
        btn = (f'<a class="btn primary" data-umami-event="cta_click" data-umami-event-kind="canvas-pack" data-umami-event-position="{position}" '
               f'data-umami-event-canvas="{slug or "hub"}" href="{H.escape(p["checkout_url"])}" target="_blank" rel="noopener">Buy the Canvas Pack — {H.escape(p["price"])} →</a>')
        fine = "Secure checkout by Stripe. Instant download after payment. VAT handled at checkout. Single-team licence — run it on your company and your clients, don't resell it."
    else:
        btn = f'<span class="btn primary" aria-disabled="true" style="opacity:.55;cursor:default">Canvas Pack — {H.escape(p["price"])} · coming soon</span>'
        fine = "The pack goes on sale shortly, with secure checkout by Stripe and an instant download. The free edition is yours now. Single-team licence — run it on your company and your clients, don't resell it."
    return btn + f'<p class="fine">{H.escape(fine, quote=False)}</p>'

# the block as it appears in the built pages: the canvas-pack button (link or placeholder) + its fine print
BLOCK = re.compile(r'(?:<a class="btn primary" data-umami-event="cta_click" data-umami-event-kind="canvas-pack"[^>]*>.*?</a>|'
                   r'<span class="btn primary" aria-disabled="true"[^>]*>Canvas Pack[^<]*</span>)<p class="fine">[^<]*</p>', re.S)
POS = re.compile(r'data-umami-event-position="([^"]+)"[^>]*data-umami-event-canvas="([^"]+)"')

def patch():
    d = json.load(open(DATA, encoding="utf-8")); p = d["pack"]
    pages = [("hub", None, os.path.join(ROOT, "canvas", "index.html"))] + \
            [("landing", c["slug"], os.path.join(ROOT, "canvas", c["slug"], "index.html")) for c in d["canvases"]]
    for position, slug, path in pages:
        s = open(path, encoding="utf-8").read()
        new, n = BLOCK.subn(lambda m: buy_block(p, position, slug), s)
        assert n == 1, f"{path}: expected one buy block, found {n}"
        if new != s:
            tmp = path + ".tmp"; open(tmp, "w", encoding="utf-8").write(new); os.replace(tmp, path)
        print(f"  ✓ {os.path.relpath(path, ROOT):45} {'live' if live(p) else 'coming soon'}")

if __name__ == "__main__":
    patch()
