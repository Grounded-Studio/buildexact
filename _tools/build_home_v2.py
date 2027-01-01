"""Homepage v2 (2026-12-11): one-phone hero, proof strip, sticky "how it works",
6 feature cards with line icons, 8 calculators, video, guides, pricing, FAQ, CTA.
Rewrites index.html and nl/index.html in place. Run from the repo root."""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PLAY = "https://play.google.com/store/apps/details?id=com.metenweten.bouw"
V = "20270101"


def svg(body):
    return ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
            'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>')


CHECK = svg('<path d="M20 6 9 17l-5-5"/>')
PLAY_ICON = svg('<path d="M5 3.5v17l15-8.5z"/>')
IC = {
    "calc": svg('<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M8.5 6.5h7"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h.01M12 18h.01M15.5 18h.01"/>'),
    "quote": svg('<path d="M14 2.5H7a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-12z"/><path d="M14 2.5v5h5M9 13h6M9 17h4"/>'),
    "sign": svg('<path d="M3 17c2.5 0 3.5-6 5.5-6s1.5 5 3.5 5 2.5-3 4-3 1.5 2 5 2"/><path d="M3 21h18"/>'),
    "users": svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.8c1.7.8 2.7 2.6 3 5.2"/>'),
    "offline": svg('<path d="M2 2l20 20"/><path d="M8.5 16.4a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 5.2-2.7M19 12.9a10 10 0 0 0-2.1-1.6M2 9.4a15 15 0 0 1 4.3-2.8M22 9.4A15 15 0 0 0 10.7 5"/><path d="M12 20h.01"/>'),
    "level": svg('<rect x="2" y="8" width="20" height="8" rx="2"/><rect x="9" y="10.5" width="6" height="3" rx="1.5"/><path d="M5.5 8v3M18.5 8v3"/>'),
    "pdf": svg('<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>'),
}

T = {
    "en": dict(
        pre="",
        img="en",
        badge="Android · Works offline · Free to start",
        h1='Measure, calculate, quote. <span class="accent">Right on site.</span>',
        lede="BuildExact works out your materials, turns them into a quote with your logo and lets your client sign on your phone. Everything stays on your phone and works without signal.",
        cta="Get it on Google Play",
        cta2="See how it works",
        trust=["Works offline", "No account needed", "No subscription"],
        alt_hero="Paving calculator in BuildExact: 1313 stones for 25 m², with the patio shown in 3D",
        f1=("Client signed", "Quote approved on site"),
        f2=("PDF quote", "With your logo, via WhatsApp"),
        f3=("1313 stones · 25 m²", "Incl. waste and sand"),
        strip=[("25", "trade calculators"), ("€4.99", "PRO, one-time"), ("0", "accounts or cloud needed"), ("EN · NL", "metric and imperial")],
        how_eye="How it works",
        how_h2="From measurement to paid invoice in four steps.",
        how_lede="No spreadsheets, no paperwork at night. Everything happens on the phone you already carry.",
        steps=[
            ("result", "Calculate the job", "Type in your measurements and see your job being built in 3D, with what you need: tiles, boxes, adhesive, posts, bags of concrete. Add your prices once and every result shows the cost.", "Result of the fence calculator: 9 posts and 7 panels, with the fence shown in 3D"),
            ("quote", "Turn it into a quote", "One tap puts the result on a quote. Add labour, choose one of 5 designs and your logo, currency and VAT are filled in.", "Quote with line items for excavation, patio paving and a fence with gate"),
            ("signed", "Let your client sign", "Your client signs the quote or work order on your screen. No printer, no arguments later about what was agreed.", "Work order with the client's signature on the phone"),
            ("invoice", "Send the invoice", "Turn the job into an invoice with a payment QR code and send it as a PDF. BuildExact reminds you when it is overdue.", "Invoice PDF with line items, VAT and a payment QR code"),
        ],
        fx_eye="Why BuildExact",
        fx_h2="Everything a small contractor needs. Nothing you don't.",
        fx=[
            ("calc", "25 trade calculators", "Fence, tiles, concrete, bricks, drywall, roof, paint, flooring, insulation, excavation and more. Save any result to a project."),
            ("quote", "Quotes and invoices", "Branded PDFs in 5 designs, in your own currency and with VAT. Share them over WhatsApp or email in seconds."),
            ("sign", "Signed on your phone", "Your client signs quotes and work orders on your screen. The signature goes straight into the PDF."),
            ("users", "Clients and recurring work", "Import clients from your phonebook. Set up maintenance contracts once and get reminded when the next invoice is due."),
            ("offline", "Offline, no account", "Your data stays on your phone. Works in a basement, on a roof or in a field without signal."),
            ("level", "Spirit level, ruler, converter", "Free tools built in: a calibrated spirit level, a ruler on your screen and a unit converter for length, area, volume and slope."),
        ],
        calc_eye="Calculators",
        calc_h2="25 calculators, checked by builders.",
        calc_lede="Use them here in your browser with credits, or in the free app on your phone. Same formulas.",
        calc_all="See all 25 calculators →",
        faq_h2="Frequently asked questions",
        faq=[
            ("Is BuildExact free?", "Yes. The app is free on Google Play: area and volume are always free, every other calculator works 5 times a month, and you get 2 projects, your business profile, 3 clients and your first quote PDF. PRO unlocks everything for a one-time €4.99."),
            ("Is PRO a subscription?", "No. PRO is a single in-app purchase of €4.99. You pay once and keep it."),
            ("Does it work without internet?", "Yes. All calculators, projects, quotes and invoices are stored on your phone and work without signal. You only need internet to send a PDF."),
            ("Do I need an account?", "No. There is no sign-up. Your data stays on your own phone."),
            ("Is there an iPhone version?", "Not yet. BuildExact is available for Android on Google Play. The calculators on this website work in any browser."),
        ],
        cta_h2="Stop guessing material lists.",
        cta_p="Install BuildExact free on Google Play and make your first calculation on the next job.",
        cta_btn="Install BuildExact free",
        rows_old=[
            '<tr><th scope="row">Quotes and invoices with your logo</th><td><span class="no" aria-label="no">–</span></td>',
            '<tr><th scope="row">Client list and recurring invoices</th><td><span class="no" aria-label="no">–</span></td>',
        ],
        rows_new=[
            '<tr><th scope="row">Quotes and invoices with your logo</th><td>First quote PDF</td>',
            '<tr><th scope="row">Client list</th><td>3 clients</td><td class="pro">Unlimited</td></tr>\n        <tr><th scope="row">Recurring invoices</th><td><span class="no" aria-label="no">–</span></td>',
        ],
    ),
    "nl": dict(
        pre="/nl",
        img="nl",
        badge="Android · Werkt offline · Gratis te starten",
        h1='Meten, rekenen, offerte. <span class="accent">Gewoon op de bouwplaats.</span>',
        lede="BuildExact rekent je materiaal uit, maakt er een offerte met je eigen logo van en laat je klant tekenen op je telefoon. Alles blijft op je telefoon en werkt zonder bereik.",
        cta="Download op Google Play",
        cta2="Zo werkt het",
        trust=["Werkt offline", "Geen account nodig", "Geen abonnement"],
        alt_hero="Bestratingcalculator in BuildExact: 1313 stenen voor 25 m², met het terras in 3D",
        f1=("Klant heeft getekend", "Offerte akkoord op locatie"),
        f2=("PDF-offerte", "Met je logo, via WhatsApp"),
        f3=("1313 stenen · 25 m²", "Incl. snijverlies en zand"),
        strip=[("25", "vakcalculators"), ("€4,99", "PRO, eenmalig"), ("0", "accounts of cloud nodig"), ("NL · EN", "metrisch en imperial")],
        how_eye="Zo werkt het",
        how_h2="Van meting tot betaalde factuur in vier stappen.",
        how_lede="Geen spreadsheets, geen papierwerk 's avonds. Alles gebeurt op de telefoon die je al bij je hebt.",
        steps=[
            ("result", "Reken de klus uit", "Vul je maten in en zie je klus in 3D gebouwd worden, met wat je nodig hebt: tegels, dozen, lijm, palen, zakken beton. Zet je prijzen er één keer in en elke uitkomst toont wat het kost.", "Uitkomst van de schuttingcalculator: 9 palen en 7 schermen, met de schutting in 3D"),
            ("quote", "Maak er een offerte van", "Met één tik zet je de uitkomst op een offerte. Voeg arbeid toe, kies een van de 5 ontwerpen en je logo, valuta en btw staan er al op.", "Offerte met regels voor grondwerk, bestrating en een schutting met poort"),
            ("signed", "Laat je klant tekenen", "Je klant tekent de offerte of werkbon op je scherm. Geen printer nodig en achteraf geen discussie over wat er is afgesproken.", "Werkbon met de handtekening van de klant op de telefoon"),
            ("invoice", "Stuur de factuur", "Zet de klus om in een factuur met betaal-QR-code en stuur hem als PDF. BuildExact herinnert je als hij te laat is.", "Factuur-PDF met regels, btw en een betaal-QR-code"),
        ],
        fx_eye="Waarom BuildExact",
        fx_h2="Alles wat een kleine aannemer nodig heeft. Niets wat je niet nodig hebt.",
        fx=[
            ("calc", "25 vakcalculators", "Schutting, tegels, beton, stenen, gipsplaat, dak, verf, vloerbedekking, isolatie, graafwerk en meer. Bewaar elke uitkomst in een project."),
            ("quote", "Offertes en facturen", "PDF's met je logo in 5 ontwerpen, in je eigen valuta en met btw. Binnen een paar seconden gedeeld via WhatsApp of mail."),
            ("sign", "Getekend op je telefoon", "Je klant tekent offertes en werkbonnen op je scherm. De handtekening komt direct in de PDF."),
            ("users", "Klanten en vaste klussen", "Haal klanten uit je telefoonboek. Stel onderhoudscontracten één keer in en krijg een seintje als de volgende factuur eraan komt."),
            ("offline", "Offline, geen account", "Je gegevens blijven op je telefoon. Werkt in een kelder, op een dak of in een weiland zonder bereik."),
            ("level", "Waterpas, liniaal, omrekenen", "Gratis gereedschap ingebouwd: een gekalibreerde waterpas, een liniaal op je scherm en omrekenen van lengte, oppervlak, volume en helling."),
        ],
        calc_eye="Calculators",
        calc_h2="25 calculators, gecontroleerd door bouwers.",
        calc_lede="Gebruik ze hier in je browser met credits, of in de gratis app op je telefoon. Dezelfde formules.",
        calc_all="Alle 25 calculators →",
        faq_h2="Veelgestelde vragen",
        faq=[
            ("Is BuildExact gratis?", "Ja. De app is gratis op Google Play: oppervlak en volume zijn altijd gratis, elke andere calculator werkt 5 keer per maand, en je krijgt 2 projecten, je bedrijfsprofiel, 3 klanten en je eerste offerte-PDF. PRO ontgrendelt alles voor eenmalig €4,99."),
            ("Is PRO een abonnement?", "Nee. PRO is één aankoop in de app van €4,99. Je betaalt één keer en houdt het."),
            ("Werkt het zonder internet?", "Ja. Alle calculators, projecten, offertes en facturen staan op je telefoon en werken zonder bereik. Alleen voor het versturen van een PDF heb je internet nodig."),
            ("Heb ik een account nodig?", "Nee. Je hoeft je nergens aan te melden. Je gegevens blijven op je eigen telefoon."),
            ("Is er een iPhone-versie?", "Nog niet. BuildExact is er voor Android op Google Play. De calculators op deze website werken in elke browser."),
        ],
        cta_h2="Stop met gokken op je materiaallijst.",
        cta_p="Installeer BuildExact gratis via Google Play en maak je eerste berekening bij de volgende klus.",
        cta_btn="Installeer BuildExact gratis",
        rows_old=[
            '<tr><th scope="row">Offertes en facturen met je logo</th><td><span class="no" aria-label="no">–</span></td>',
            '<tr><th scope="row">Klantenlijst en terugkerende facturen</th><td><span class="no" aria-label="no">–</span></td>',
        ],
        rows_new=[
            '<tr><th scope="row">Offertes en facturen met je logo</th><td>Eerste offerte-PDF</td>',
            '<tr><th scope="row">Klantenlijst</th><td>3 klanten</td><td class="pro">Onbeperkt</td></tr>\n        <tr><th scope="row">Terugkerende facturen</th><td><span class="no" aria-label="no">–</span></td>',
        ],
    ),
}


def img(lang, name, alt, eager=False, cls=""):
    a = f'/assets/hero/v2/{lang}/{name}'
    load = 'fetchpriority="high"' if eager else 'loading="lazy"'
    c = f' class="{cls}"' if cls else ""
    return (f'<img{c} src="{a}-600.webp?v={V}" srcset="{a}-360.webp?v={V} 360w, {a}-600.webp?v={V} 600w" '
            f'sizes="(max-width: 600px) 240px, 320px" width="600" height="1339" {load} decoding="async" alt="{alt}">')


# Phones: the job that builds itself in 3D (assets/js/hero3d.js, tools.css). Added to the pages by hand, kept here for a rebuild.
HERO3D = {
    "en": """      <div class="hx-3d">
        <div class="j3-view"><picture><source media="(min-width: 961px)" srcset="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="><img src="/assets/hero/3d/terrace.webp?v=1" width="684" height="452" fetchpriority="high" decoding="async" alt="A 25 m² patio with a picnic table, built in 3D by BuildExact"></picture></div>
        <div class="j3-out"><span class="j3-what">25 m² patio</span><strong class="j3-n"><b>1313</b> <span>pavers</span></strong></div>
        <div class="j3-tabs" role="group" aria-label="Pick a job"><button type="button" class="on" aria-pressed="true">Patio</button><button type="button" class="" aria-pressed="false">Fence</button><button type="button" class="" aria-pressed="false">Roof</button></div>
      </div>
""",
    "nl": """      <div class="hx-3d">
        <div class="j3-view"><picture><source media="(min-width: 961px)" srcset="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="><img src="/assets/hero/3d/terrace.webp?v=1" width="684" height="452" fetchpriority="high" decoding="async" alt="Een terras van 25 m² met een picknicktafel, in 3D gebouwd door BuildExact"></picture></div>
        <div class="j3-out"><span class="j3-what">Terras van 25 m²</span><strong class="j3-n"><b>1313</b> <span>stenen</span></strong></div>
        <div class="j3-tabs" role="group" aria-label="Kies een klus"><button type="button" class="on" aria-pressed="true">Terras</button><button type="button" class="" aria-pressed="false">Schutting</button><button type="button" class="" aria-pressed="false">Dak</button></div>
      </div>
""",
}


def phone(inner):
    return f'<div class="phone"><div class="phone-screen">{inner}</div></div>'


def build(t, calc_items, video):
    L = t["img"]
    out = []
    out.append(f'''<section class="hx">
  <div class="container hx-grid">
    <div>
      <span class="badge">{t["badge"]}</span>
      <h1>{t["h1"]}</h1>
{HERO3D[t["img"]].rstrip()}
      <p class="lede">{t["lede"]}</p>
      <div class="hx-actions">
        <a href="{PLAY}" class="btn btn-primary btn-lg hx-play">{PLAY_ICON}{t["cta"]}</a>
        <a href="#how" class="btn btn-ghost btn-lg">{t["cta2"]}</a>
      </div>
      <ul class="hx-trust">{"".join(f"<li>{CHECK}{x}</li>" for x in t["trust"])}</ul>
    </div>
    <div class="hx-visual">
      {phone(img(L, "calc", t["alt_hero"], eager=True))}
      <div class="hx-float hx-f1" aria-hidden="true"><span class="fi">{IC["sign"]}</span><span><strong>{t["f1"][0]}</strong><span class="sub">{t["f1"][1]}</span></span></div>
      <div class="hx-float hx-f2" aria-hidden="true"><span class="fi">{IC["pdf"]}</span><span><strong>{t["f2"][0]}</strong><span class="sub">{t["f2"][1]}</span></span></div>
      <div class="hx-float hx-f3" aria-hidden="true"><span class="fi">{IC["calc"]}</span><span><strong>{t["f3"][0]}</strong><span class="sub">{t["f3"][1]}</span></span></div>
    </div>
  </div>
</section>

<section class="strip" aria-label="BuildExact">
  <div class="container strip-in">
    {"".join(f'<div class="strip-item"><b>{a}</b><span>{b}</span></div>' for a, b in t["strip"])}
  </div>
</section>
''')
    steps = "\n".join(
        f'''      <li class="how-step"><h3>{h}</h3><p>{p}</p><div class="step-img">{phone(img(L, n, alt))}</div></li>'''
        for n, h, p, alt in t["steps"])
    shots = "".join(img(L, n, "", cls="") for n, _, _, _ in t["steps"])
    shots = shots.replace('alt=""', 'alt="" aria-hidden="true"')
    out.append(f'''<section class="section" id="how">
  <div class="container">
    <div class="section-head">
      <span class="eyebrow">{t["how_eye"]}</span>
      <h2>{t["how_h2"]}</h2>
      <p class="lede">{t["how_lede"]}</p>
    </div>
    <div class="how">
      <ol class="how-steps">
{steps}
      </ol>
      <div class="how-phone" aria-hidden="true">{phone(shots)}</div>
    </div>
  </div>
</section>
''')
    cards = "\n".join(
        f'      <div class="fx reveal"><span class="fx-ic">{IC[i]}</span><h3>{h}</h3><p>{p}</p></div>'
        for i, h, p in t["fx"])
    out.append(f'''<section class="section" style="background: var(--surface-raised); border-block: 1px solid var(--border);">
  <div class="container">
    <div class="section-head">
      <span class="eyebrow">{t["fx_eye"]}</span>
      <h2>{t["fx_h2"]}</h2>
    </div>
    <div class="fx-grid">
{cards}
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head">
      <span class="eyebrow">{t["calc_eye"]}</span>
      <h2>{t["calc_h2"]}</h2>
      <p class="lede">{t["calc_lede"]}</p>
    </div>
    <div class="calc-grid calc-grid-4">
{calc_items}
    </div>
    <div style="text-align:center;margin-top:32px;">
      <a href="{t["pre"]}/calculators/" class="btn btn-ghost">{t["calc_all"]}</a>
    </div>
  </div>
</section>

{video}
''')
    return "".join(out)


def faq_html(t):
    items = "\n".join(f'      <details><summary>{q}</summary><p>{a}</p></details>' for q, a in t["faq"])
    return f'''<section class="section" id="faq">
  <div class="container">
    <div class="section-head"><h2>{t["faq_h2"]}</h2></div>
    <div class="faq">
{items}
    </div>
  </div>
</section>

<section class="section" style="padding-top:24px;">
  <div class="container">
    <div class="cta-band">
      <h2>{t["cta_h2"]}</h2>
      <p>{t["cta_p"]}</p>
      <a href="{PLAY}" class="btn btn-lg hx-play">{PLAY_ICON}{t["cta_btn"]}</a>
    </div>
  </div>
</section>
'''


def faq_ld(t):
    return json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in t["faq"]]},
        ensure_ascii=False)


def main():
    for lang, t in T.items():
        p = ROOT / ("index.html" if lang == "en" else "nl/index.html")
        s = p.read_text(encoding="utf-8")
        if 'class="hx"' in s:
            print(p, "already v2, skipped"); continue
        start = s.index('<section class="hero">')
        end = s.index("<!-- guides:start -->")
        old = s[start:end]
        calc = re.findall(r'^\s*<a href="[^"]*/calculators/[^"]+/" class="calc-mini">.*$', old, re.M)[:8]
        video = re.search(r'<section class="section">\s*<div class="container">\s*<div class="section-head">\s*<span class="eyebrow">[^<]*</span>\s*<h2>[^<]*</h2>\s*<p class="lede">[^<]*</p>\s*</div>\s*<div class="yt-video">.*?</section>', old, re.S)
        assert len(calc) == 8 and video, (len(calc), bool(video))
        s = s[:start] + build(t, "\n".join(calc), video.group(0)) + "\n" + s[end:]
        # pricing table rows
        for a, b in zip(t["rows_old"], t["rows_new"]):
            assert a in s, a
            s = s.replace(a, b)
        # replace final CTA section with FAQ + CTA band
        m = re.search(r'<section class="section" style="background: var\(--surface-tint\);">\s*<div class="container" style="text-align:center;">.*?</section>\n', s, re.S)
        assert m
        s = s[:m.start()] + faq_html(t) + s[m.end():]
        # head: preload new hero, css version, FAQ schema; script
        s = re.sub(r'<link rel="preload" as="image" href="[^"]*" fetchpriority="high">',
                   f'<link rel="preload" as="image" href="/assets/hero/v2/{t["img"]}/calc-600.webp?v={V}" imagesrcset="/assets/hero/v2/{t["img"]}/calc-360.webp?v={V} 360w, /assets/hero/v2/{t["img"]}/calc-600.webp?v={V} 600w" imagesizes="(max-width: 600px) 240px, 320px" fetchpriority="high">', s)
        s = re.sub(r'/assets/css/style\.css\?v=[^"]+', f'/assets/css/style.css?v={V}', s)
        s = s.replace("</head>", f'<script type="application/ld+json">{faq_ld(t)}</script>\n</head>', 1)
        s = s.replace('<script src="/assets/js/main.js', f'<script src="/assets/js/home.js?v={V}" defer></script>\n<script src="/assets/js/main.js', 1)
        p.write_text(s, encoding="utf-8", newline="\n")
        print("wrote", p)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
