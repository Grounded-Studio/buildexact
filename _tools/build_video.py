"""Watch page for the BuildExact promo video: /video/ (EN) and /nl/video/ (NL).

Run from the site root:  python -I _tools/build_video.py

The video is the main content of the page, with VideoObject data and key
moments (Clip), so Google can show it in video results. It plays from YouTube
in privacy-enhanced mode after a click, like the video on the home page.

To switch to another upload: change VIDEO (id, upload date, duration per
language) and CHAPTERS, save new thumbnails as
assets/video/3d-<lang>-1280.webp and -640.webp, and run this again.
"""
import html
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://buildexact.app"
PLAY = "https://play.google.com/store/apps/details?id=com.metenweten.bouw"

# One upload per language: the 3D film of 30 December 2026 (EN and NL voice-over).
VIDEO = {
    "en": dict(id="ZmVjPiN9dYI", upload="2026-12-30T13:08:00+01:00", seconds=126),
    "nl": dict(id="JoZtX6Jjq0A", upload="2026-12-30T13:11:00+01:00", seconds=126),
}

# Per language: start second, title, what you see
CHAPTERS = {
    "en": [
        (0, "You have the size", "A line of 14.50 metres. But what will it look like?"),
        (10, "Size in", "Enter the length and the app builds your job right away."),
        (18, "The fence in 3D", "Post by post and panel by panel, until the gate opens."),
        (30, "By night and all around", "See the fence with the lights on and turn it round with your finger."),
        (40, "Roof, patio, stairs, wall and floor", "Five more jobs, built with their own sizes."),
        (60, "24 calculators in 3D", "Every 3D calculator in one picture."),
        (68, "Materials list", "Your list is ready, also without internet."),
        (74, "Send the film", "Your client gets the film with your own logo (PRO)."),
        (82, "Quote", "The quote as PDF, with a picture of the job in it (PRO)."),
        (90, "Client signs", "Your client signs the quote on your phone."),
        (100, "Invoice and payment", "A QR code on the invoice, and you mark it as paid."),
        (108, "Job done", "On to the next one."),
    ],
    "nl": [
        (0, "Je hebt de maat", "Een lijn van 14,50 meter. Maar hoe wordt het?"),
        (10, "Maat erin", "Vul de lengte in en de app bouwt je klus meteen op."),
        (18, "De schutting in 3D", "Paal voor paal en scherm voor scherm, tot de poort opengaat."),
        (30, "In het donker en rondom", "Bekijk de schutting met de lampen aan en draai hem rond met je vinger."),
        (40, "Dak, terras, trap, muur en vloer", "Nog vijf klussen, gebouwd met hun eigen maten."),
        (60, "24 rekenhulpen in 3D", "Alle 3D-rekenhulpen in één beeld."),
        (68, "Materiaallijst", "Je lijst staat klaar, ook zonder internet."),
        (74, "Stuur het filmpje", "Je klant krijgt het filmpje met je eigen logo (PRO)."),
        (82, "Offerte", "De offerte als PDF, met een plaatje van de klus erop (PRO)."),
        (90, "Klant tekent", "Je klant tekent de offerte op je telefoon."),
        (100, "Factuur en betaling", "Een QR-code op de factuur, en je zet hem op betaald."),
        (108, "Klus klaar", "Op naar de volgende."),
    ],
}

T = {
    "en": dict(
        path="/video/", other="/nl/video/", base="/", locale="en_US", crumb="Breadcrumb",
        title="BuildExact Video: See Your Job Being Built in 3D",
        name="BuildExact: See Your Job Being Built in 3D | Construction Calculator & Quote App",
        desc="Enter your size and watch BuildExact build the job in 3D: fence, roof, patio, stairs, wall and floor. Then the quote, the client's signature and the invoice.",
        h1="See your job being built in 3D",
        lede="You have the size. But what will it look like? Enter the length of a fence and the app builds it, post by post and panel by panel. Then you send the film to your client, make the quote, let the client sign and send the invoice. No account needed, works offline.",
        play="Play video: BuildExact, see your job being built in 3D", badge="2:06 · Watch on YouTube",
        note="The video loads from YouTube (privacy-enhanced mode) once you press play.",
        chapters="Chapters", time="Time", part="Part", seen="What you see",
        about="About BuildExact",
        about_p=["BuildExact is a construction app for tradespeople and DIYers. You calculate materials, keep every job in a project and send quotes and invoices as PDF, straight from your phone.",
                 "The calculators also work in your browser. Try one of the <a href=\"/calculators/\">construction calculators</a>, or read how the workflow goes in <a href=\"/blog/from-measurement-to-invoice-5-minutes/\">From Measurement to Invoice in 5 Minutes</a>."],
        cta="Install BuildExact free", badge_alt="Get it on Google Play", badge_img="/assets/icons/google-play-badge-en.svg",
        thumb_alt="BuildExact video: a roof being built in 3D next to the app"),
    "nl": dict(
        path="/nl/video/", other="/video/", base="/nl/", locale="nl_NL", crumb="Kruimelpad",
        title="BuildExact video: zie je klus gebouwd worden in 3D",
        name="BuildExact: zie je klus gebouwd worden in 3D | Bouwcalculator en offerte-app",
        desc="Vul je maat in en zie hoe BuildExact de klus in 3D opbouwt: schutting, dak, terras, trap, muur en vloer. Daarna de offerte, de handtekening en de factuur.",
        h1="Zie je klus gebouwd worden in 3D",
        lede="Je hebt de maat. Maar hoe wordt het? Vul de lengte van een schutting in en de app bouwt hem op, paal voor paal en scherm voor scherm. Daarna stuur je je klant het filmpje, maak je de offerte, laat je de klant tekenen en stuur je de factuur. Geen account nodig, werkt offline.",
        play="Video afspelen: BuildExact, zie je klus gebouwd worden in 3D", badge="2:06 · Bekijk op YouTube",
        note="De video laadt van YouTube (privacyvriendelijke modus) zodra je op afspelen drukt.",
        chapters="Hoofdstukken", time="Tijd", part="Onderdeel", seen="Wat je ziet",
        about="Over BuildExact",
        about_p=["BuildExact is een bouw-app voor vakmensen en doe-het-zelvers. Je rekent materiaal uit, houdt elke klus bij in een project en verstuurt offertes en facturen als PDF, direct vanaf je telefoon.",
                 "De calculators werken ook in je browser. Probeer een van de <a href=\"/nl/calculators/\">bouwcalculators</a>, of lees hoe de werkwijze gaat in <a href=\"/nl/blog/van-meting-tot-factuur-in-5-minuten/\">Van meting tot factuur in 5 minuten</a>."],
        cta="Installeer BuildExact gratis", badge_alt="Ontdek het op Google Play", badge_img="/assets/icons/google-play-badge-nl.svg",
        thumb_alt="BuildExact-video: een dak wordt in 3D gebouwd naast de app"),
}

PLAY_JS = """<script>
document.querySelectorAll('.yt-video a[data-yt]').forEach(function (a) {
  a.addEventListener('click', function (e) {
    e.preventDefault();
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.yt + '?autoplay=1&rel=0' + (a.dataset.start ? '&start=' + a.dataset.start : '');
    f.title = a.getAttribute('aria-label');
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.allowFullScreen = true;
    a.replaceWith(f);
  });
});
// Chapter links start the video at that moment on this page.
document.querySelectorAll('a[data-seek]').forEach(function (c) {
  c.addEventListener('click', function (e) {
    var box = document.querySelector('.yt-video');
    if (!box) return;
    e.preventDefault();
    var v = box.querySelector('a[data-yt]'), id = v ? v.dataset.yt : box.dataset.yt, s = c.dataset.seek;
    var f = box.querySelector('iframe') || document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&start=' + s;
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.allowFullScreen = true;
    var a = box.querySelector('a[data-yt]');
    if (a) { f.title = a.getAttribute('aria-label'); a.replaceWith(f); }
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
});
</script>"""


def read(path):
    with open(os.path.join(ROOT, path), encoding="utf-8-sig") as f:
        return f.read()


def write(path, text):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8", newline="") as f:
        f.write(text)


def esc(s):
    return html.escape(s, quote=True)


def mmss(s):
    return f"{s // 60}:{s % 60:02d}"


def shell(lang):
    s = read("nl/blog/index.html" if lang == "nl" else "blog/index.html")
    header = re.search(r'<header class="site-header">.*?</header>', s, re.S).group(0)
    footer = re.search(r'<footer class="site-footer">.*?</footer>', s, re.S).group(0)
    en, nl = T["en"]["path"], T["nl"]["path"]
    header = re.sub(r'<div class="lang-switch">.*?</div>',
                    f'<div class="lang-switch"><a href="{en}"{" class=\"active\"" if lang == "en" else ""}>EN</a>'
                    f'<a href="{nl}"{" class=\"active\"" if lang == "nl" else ""}>NL</a></div>', header, count=1, flags=re.S)
    return header, footer


def watch(lang, s=None):
    return f"https://www.youtube.com/watch?v={VIDEO[lang]['id']}" + (f"&t={s}s" if s else "")


def build(lang):
    t = T[lang]
    i = 0 if lang == "en" else 1
    header, footer = shell(lang)
    full = SITE + t["path"]
    V = VIDEO[lang]
    chapters = CHAPTERS[lang]
    secs = V["seconds"]

    clips = []
    for k, (start, title, _) in enumerate(chapters):
        end = chapters[k + 1][0] if k + 1 < len(chapters) else secs
        clips.append({"@type": "Clip", "name": title, "startOffset": start, "endOffset": end, "url": watch(lang, start)})
    video_ld = {
        "@context": "https://schema.org", "@type": "VideoObject", "name": t["name"], "description": t["desc"],
        "thumbnailUrl": [f"{SITE}/assets/video/3d-{lang}-1280.webp", f"https://i.ytimg.com/vi/{V['id']}/maxresdefault.jpg"],
        "uploadDate": V["upload"], "duration": f"PT{secs // 60}M{secs % 60}S",
        "embedUrl": f"https://www.youtube-nocookie.com/embed/{V['id']}", "contentUrl": watch(lang),
        "inLanguage": lang, "publisher": {"@type": "Organization", "name": "Grounded Studio", "url": "https://grounded-studio.app/"},
        "hasPart": clips,
    }
    crumb_ld = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + t["base"]},
        {"@type": "ListItem", "position": 2, "name": "Video", "item": full}]}

    rows = "".join(
        f'\n      <tr><td><a href="{watch(lang, s)}" data-seek="{s}">{mmss(s)}</a></td><td>{esc(title)}</td><td>{esc(seen)}</td></tr>'
        for s, title, seen in chapters)
    about = "".join(f"\n    <p>{p}</p>" for p in t["about_p"])

    return f"""<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(t['title']) + (' | BuildExact' if len(t['title']) <= 47 else '')}</title>
<meta name="description" content="{esc(t['desc'])}">
<meta property="og:type" content="video.other">
<meta property="og:site_name" content="BuildExact">
<meta property="og:url" content="{full}">
<meta property="og:title" content="{esc(t['title'])}">
<meta property="og:description" content="{esc(t['desc'])}">
<meta property="og:image" content="{SITE}/assets/video/3d-{lang}-1280.webp">
<meta property="og:image:width" content="1280">
<meta property="og:image:height" content="720">
<meta property="og:locale" content="{t['locale']}">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="{full}">
<link rel="alternate" hreflang="en" href="{SITE}{T['en']['path']}">
<link rel="alternate" hreflang="nl" href="{SITE}{T['nl']['path']}">
<link rel="icon" type="image/png" sizes="64x64" href="/assets/icons/icon-64.png">
<link rel="apple-touch-icon" sizes="512x512" href="/assets/icons/icon-512.png">
<meta name="theme-color" content="#2563EB">
<link rel="stylesheet" href="/assets/css/style.css?v=20261209b">
<script src="/assets/js/lang.js?v=20261203"></script>
<script type="application/ld+json">{json.dumps(video_ld, ensure_ascii=False)}</script>
</head>
<body>
{header}
<nav class="breadcrumbs" aria-label="{t['crumb']}"><div class="container"><ol><li><a href="{t['base']}">Home</a></li><li aria-current="page">Video</li></ol></div></nav>
<script type="application/ld+json">{json.dumps(crumb_ld, ensure_ascii=False)}</script>

<section class="section" style="padding-top:40px;">
  <div class="container">
    <div class="section-head">
      <h1>{esc(t['h1'])}</h1>
      <p class="lede">{esc(t['lede'])}</p>
    </div>
    <div class="yt-video">
      <a href="{watch(lang)}" data-yt="{V['id']}" aria-label="{esc(t['play'])}">
        <img src="/assets/video/3d-{lang}-1280.webp" srcset="/assets/video/3d-{lang}-640.webp 640w, /assets/video/3d-{lang}-1280.webp 1280w" sizes="(max-width: 920px) 100vw, 880px" width="1280" height="720" alt="{esc(t['thumb_alt'])}" decoding="async">
        <span class="yt-play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.6-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg></span>
        <span class="yt-badge">{esc(t['badge'])}</span>
      </a>
    </div>
    <p class="yt-note">{esc(t['note'])}</p>
  </div>
</section>

<section class="section calc-guide">
  <div class="container calc-guide-inner">
    <h2>{t['chapters']}</h2>
    <div class="table-wrap"><table><tr><th>{t['time']}</th><th>{t['part']}</th><th>{t['seen']}</th></tr>{rows}
    </table></div>
    <h2>{t['about']}</h2>{about}
    <p style="text-align:center;margin:28px 0;"><a href="{PLAY}" class="store-badge store-badge-img" target="_blank" rel="noopener" aria-label="{t['badge_alt']}"><img src="{t['badge_img']}" width="239" height="71" alt="{t['badge_alt']}"></a></p>
  </div>
</section>

{footer}
<script src="/assets/js/main.js?v=20261203"></script>
{PLAY_JS}
</body>
</html>
"""


def add_sitemap():
    sm = read("sitemap.xml")
    for lang in ("en", "nl"):
        loc = f"<loc>{SITE}{T[lang]['path']}</loc>"
        if loc not in sm:
            sm = sm.replace("</urlset>", f"  <url>{loc}<priority>0.7</priority></url>\n</urlset>")
    write("sitemap.xml", sm)


def link_from_home():
    """A line under the home page video that points to the watch page (once)."""
    for path, lang in (("index.html", "en"), ("nl/index.html", "nl")):
        page = read(path)
        if f'href="{T[lang]["path"]}"' in page:
            continue
        text = "Chapters and a full overview on the video page &rarr;" if lang == "en" else "Hoofdstukken en een volledig overzicht op de videopagina &rarr;"
        page, n = re.subn(r'(<p class="yt-note">.*?</p>)', lambda m: m.group(1) + f'\n    <p class="yt-note"><a href="{T[lang]["path"]}">{text}</a></p>',
                          page, count=1, flags=re.S)
        if n:
            write(path, page)


def main():
    for lang in ("en", "nl"):
        write(T[lang]["path"].strip("/") + "/index.html", build(lang))
        print("  " + T[lang]["path"])
    add_sitemap()
    link_from_home()
    print("Done. Run _tools/related_links.py for the sitemap dates.")


if __name__ == "__main__":
    main()

# Cross-promo block for the other Grounded Studio apps (re-added after every build).
if __name__ == "__main__":
    import os as _os, subprocess as _sp, sys as _sys
    _XP = r"C:\meten_weten_bouw\scripts\cross_promo.py"
    if _os.path.exists(_XP):
        _sp.run([_sys.executable, "-I", _XP, "buildexact"], check=False)
