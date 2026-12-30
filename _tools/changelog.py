"""App changelog for the Updates page (/updates/ and /nl/updates/).

Newest release first. For a new app version: add an entry at the top and run
    python -I _tools/build_updates.py
`date` is shown as written (leave it "" when unknown).
Each item is (title, text); keep the text to one or two sentences.
"""

RELEASES = [
    dict(version="2.5.0", date_en="December 2026", date_nl="december 2026",
         en=dict(title="See your job being built", items=[
             ("Your job in 3D", "Fence, tiles, concrete, stairs, roof and more build themselves in 3D under the result, with your own sizes. Swipe to turn it."),
             ("Share a film or photo", "With PRO you share your job as a short film or a photo, with your own logo and name on it."),
             ("Your job in the quote", "Save a calculation to a project and the picture goes on the quote PDF."),
             ("New start screen", "Pick what you want to build and start right away."),
         ]),
         nl=dict(title="Zie je klus gebouwd worden", items=[
             ("Je klus in 3D", "Schutting, tegels, beton, trap, dak en meer bouwen zichzelf op in 3D onder de uitkomst, met je eigen maten. Veeg om te draaien."),
             ("Filmpje of foto delen", "Met PRO deel je je klus als kort filmpje of als foto, met je eigen logo en naam erop."),
             ("Je klus in de offerte", "Bewaar een berekening in een project en het plaatje komt op de offerte-PDF."),
             ("Nieuw startscherm", "Kies wat je wilt bouwen en begin meteen."),
         ])),
    dict(version="2.4.1", date_en="December 2026", date_nl="december 2026",
         en=dict(title="Faster to your first result", items=[
             ("Start with an example", "The first time you open a calculator it is already filled in with an example job, so you see the result straight away. Tap a field to enter your own sizes."),
             ("Shorter update notes", "After an update you see only what's new in that version."),
         ]),
         nl=dict(title="Sneller naar je eerste uitkomst", items=[
             ("Begin met een voorbeeld", "De eerste keer dat je een calculator opent, staat er al een voorbeeldklus in, zodat je meteen de uitkomst ziet. Tik op een veld om je eigen maten in te vullen."),
             ("Kortere update-melding", "Na een update zie je alleen wat er in die versie nieuw is."),
         ])),
    dict(version="2.4.0", date_en="December 2026", date_nl="december 2026",
         en=dict(title="Your currency, prices and signed quotes", items=[
             ("Your own currency and VAT", "Dollar, pound, rupee, naira, rand, peso and more: set it in My business. New users get their country's VAT rate."),
             ("What will it cost?", "Add a price per unit once and every calculator result shows the cost right away. The price also goes into your quote."),
             ("Client signs the quote", "Let your client sign on your phone; the signature and date appear on the quote PDF."),
             ("Home-screen widget", "Tiles, concrete and paint one tap away, plus your open invoices."),
             ("My business and 3 clients free", "Add your logo and up to 3 clients without PRO. Your first quote PDF is free, also without business details."),
         ]),
         nl=dict(title="Prijs per klus en getekende offertes", items=[
             ("Je eigen valuta en btw", "Euro, dollar, pond en meer: kies het in Mijn bedrijf. Handig voor klussen over de grens."),
             ("Wat kost het?", "Vul één keer een prijs per eenheid in en elke uitkomst laat meteen de kosten zien. De prijs gaat ook mee naar je offerte."),
             ("Klant tekent de offerte", "Laat je klant op je telefoon tekenen; handtekening en datum staan op de offerte-PDF."),
             ("Widget op je beginscherm", "Tegels, beton en verf met één tik, plus je openstaande facturen."),
             ("Mijn bedrijf en 3 klanten gratis", "Zet je logo en tot 3 klanten erin zonder PRO. Je eerste offerte-PDF is gratis, ook zonder bedrijfsgegevens."),
         ])),
    dict(version="2.3.0", date_en="November 2026", date_nl="november 2026",
         en=dict(title="Free tries every month", items=[
             ("5 free tries a month", "Every PRO calculator now gives you 5 free tries, and they come back on the 1st of every month."),
             ("Result while you type", "A bar at the bottom of each calculator shows the answer right away. Tap it for all the details."),
             ("Fuller home screen", "Your recent calculators and the most used ones, together in one list."),
         ]),
         nl=dict(title="Elke maand gratis proberen", items=[
             ("Elke maand 5 keer gratis", "Elke PRO-calculator gebruik je nu 5 keer gratis, en op de 1e van elke maand krijg je ze terug."),
             ("Uitkomst terwijl je typt", "Een balk onderin elke calculator laat direct de uitkomst zien. Tik erop voor alle details."),
             ("Voller startscherm", "Je laatst gebruikte en de meest gebruikte calculators samen in één lijst."),
         ])),
    dict(version="2.2.9", date_en="November 2026", date_nl="november 2026",
         en=dict(title="See your fence, in feet too", items=[
             ("Fence drawing", "Under the fence result you now see every line to scale: posts, panels, the cut end panel and where the gate goes."),
             ("Feet and inches", "Tiles, concrete, fence, floor covering, excavation, sheets, tank and round column now work in feet and inches. Tap \"m\" or \"ft\" at the top to switch."),
             ("Fence against a wall", "A fence ending against a wall or corner post with an end panel now gets the post it needs before that end panel."),
         ]),
         nl=dict(title="Zie je schutting voor je", items=[
             ("Tekening van je schutting", "Onder de uitkomst van de schutting zie je nu elke lijn op schaal: palen, schermen, het pasvak en waar de poort komt."),
             ("Feet en inches", "Tegels, beton, schutting, vloerbedekking, grondwerk, plaatmateriaal, tank en ronde kolom werken nu ook in feet en inches. Tik bovenin op \"m\" of \"ft\" om te wisselen."),
             ("Schutting tegen een muur", "Een schutting die met een pasvak tegen een muur of hoekpaal eindigt, krijgt nu de paal die vóór dat pasvak nodig is."),
         ])),
    dict(version="2.2.8", date_en="November 2026", date_nl="november 2026",
         en=dict(title="Calculate faster", items=[
             ("Clearer input fields", "Every field shows what to enter, such as \"Enter meters\" or \"Enter cm\"."),
             ("Calculators first", "Instant calculations now sit at the top of the start screen, with your most-used calculators one tap away."),
             ("Pick up where you left off", "Your recently used calculators are at the top of the list, and each one remembers what you last entered."),
             ("Simpler first start", "One question instead of three screens: language and units now come from your phone and can be changed in Settings."),
         ]),
         nl=dict(title="Sneller rekenen", items=[
             ("Duidelijkere invoervelden", "Elk veld laat zien wat je invult, zoals \"Vul meters in\" of \"Vul cm in\"."),
             ("Calculators bovenaan", "Direct berekenen staat nu bovenaan het startscherm, en je meestgebruikte calculators open je met één tik."),
             ("Verder waar je gebleven was", "Je laatst gebruikte calculators staan bovenaan de lijst, en elke calculator onthoudt wat je het laatst invulde."),
             ("Eenvoudiger eerste start", "Eén vraag in plaats van drie schermen: taal en eenheden komen nu van je telefoon en zijn aan te passen in Instellingen."),
         ])),
    dict(version="2.2.7", date_en="November 2026", date_nl="november 2026",
         en=dict(title="Work orders & hours", items=[
             ("Work order with signature", "Open \"Work order & hours\" in a project, let the customer sign on your screen and share the PDF. Work done, hours, materials and photos are filled in for you."),
             ("Hours timer", "Start and stop a timer per project or add hours by hand. Open hours go onto the next invoice as a labour line, rounded to the quarter hour."),
             ("Calculation → quote", "Tap Quote under any calculator result: it lands in a quote for your project with quantity and unit filled in."),
             ("Pay by QR", "Invoices carry a payment QR code: customers scan it with a banking app that supports EPC QR codes and amount, IBAN and reference are filled in."),
             ("Tidier lists", "Instant calculations and your shortcuts are now clear lists, grouped by trade."),
             ("Better spirit level", "Choose flat or on its edge yourself, hold a reading, and see the slope in mm per metre."),
             ("Discounts shown correctly", "A PRO discount now shows the percentage and the struck-through full price."),
         ]),
         nl=dict(title="Werkbon & uren", items=[
             ("Werkbon met handtekening", "Open \"Werkbon & uren\" in een project, laat de klant tekenen op je scherm en deel de PDF. Uitgevoerd werk, uren, materiaal en foto's staan er al in."),
             ("Urenregistratie", "Start en stop een timer per project of voeg uren met de hand toe. Open uren komen als arbeidsregel op de volgende factuur, afgerond op het kwartier."),
             ("Berekening → offerte", "Tik op Offerte onder elk resultaat: het komt in een offerte voor je project, met aantal en eenheid ingevuld."),
             ("Betalen met QR", "Facturen hebben een betaal-QR: klanten scannen hem met een bank-app die EPC-QR-codes ondersteunt en bedrag, IBAN en kenmerk staan al ingevuld."),
             ("Overzichtelijke lijsten", "Direct berekenen en je snelkoppelingen staan nu als duidelijke lijst, per vak gegroepeerd."),
             ("Betere waterpas", "Kies zelf plat of op de rand, zet de meting vast en zie het afschot in mm per meter."),
             ("Korting goed zichtbaar", "Een PRO-korting toont nu het percentage en de doorgestreepte volle prijs."),
         ])),
    dict(version="2.2.6", date_en="November 2026", date_nl="november 2026",
         en=dict(title="New tools in your pocket", items=[
             ("Spirit level", "A bubble level when the phone lies flat and an edge level when it stands on its side. Turns green and vibrates when level; calibrate with one tap."),
             ("Ruler on your screen", "Measure small parts in cm or inches along the edge of your phone. Calibrate it once with a bank card."),
             ("Unit converter", "Length, area, volume, weight and slope (degrees, % and 1:x) with the rise per metre."),
             ("7 new calculators", "Plastering, excavation, round column & concrete pipe, sheet material, steel weight, tank volume and roll flooring."),
             ("Search bar", "Type \"concrete\", \"plaster\" or \"level\" to find any calculator in a second."),
             ("Quote & invoice styles", "Choose the look of your PDFs in My business: Classic for free, or Graphite, Burgundy, Teal or Orange with PRO."),
         ]),
         nl=dict(title="Nieuw gereedschap op zak", items=[
             ("Waterpas", "Een belwaterpas als je telefoon plat ligt en een randwaterpas als hij op zijn kant staat. Wordt groen en trilt als hij waterpas staat; kalibreren met één tik."),
             ("Liniaal op je scherm", "Meet kleine onderdelen in cm of inch langs de rand van je telefoon. Eén keer kalibreren met een bankpas."),
             ("Eenheden omrekenen", "Lengte, oppervlakte, volume, gewicht en helling (graden, % en 1:x) met de stijging per meter."),
             ("7 nieuwe calculators", "Stucwerk, grondwerk, ronde kolom & betonbuis, plaatmateriaal, staalgewicht, tankinhoud en vloerbedekking van de rol."),
             ("Zoekbalk", "Typ \"beton\", \"stuc\" of \"waterpas\" en je vindt elke calculator meteen."),
             ("Stijlen voor offerte & factuur", "Kies de stijl van je PDF's in Mijn bedrijf: Klassiek gratis, of Grafiet, Bordeaux, Petrol of Oranje met PRO."),
         ])),
    dict(version="2.2.5", date_en="October 2026", date_nl="oktober 2026",
         en=dict(title="Save every calculation", items=[
             ("Save to a project", "Tap Save under any result — tiles, stairs, paving, bricks and more — and keep it in a project."),
             ("All calculators in projects", "Add measurement now lists every calculator under \"More calculators\"."),
             ("Try PRO calculators for free", "Every PRO calculator can be used 3 times for free."),
             ("Always start at home", "The app now always opens on the home screen."),
         ]),
         nl=dict(title="Elke berekening bewaren", items=[
             ("Opslaan in een project", "Tik op Opslaan onder elk resultaat — tegels, trap, bestrating, bakstenen en meer — en bewaar het in een project."),
             ("Alle calculators in projecten", "Meting toevoegen toont nu elke calculator onder \"Meer calculators\"."),
             ("PRO-calculators gratis proberen", "Elke PRO-calculator kun je 3 keer gratis gebruiken."),
             ("Altijd naar het startscherm", "De app opent nu altijd op het startscherm."),
         ])),
    dict(version="2.2.4", date_en="October 2026", date_nl="oktober 2026",
         en=dict(title="Faster and more polished", items=[
             ("Faster start", "The app opens straight away, also on a slow connection. Updates ask before restarting, so you never lose a half-typed quote."),
             ("Better dark mode", "Headers, settings and status labels are clearly readable in dark mode."),
             ("Right words, right numbers", "English quotes and invoices use pcs and h, every calculator uses your decimal sign and the stair length is shown correctly."),
         ]),
         nl=dict(title="Sneller en verfijnder", items=[
             ("Snellere start", "De app opent direct, ook bij traag internet. Updates vragen eerst of ze mogen herstarten, zodat je nooit een halve offerte kwijtraakt."),
             ("Betere donkere modus", "Koppen, instellingen en statuslabels zijn in de donkere modus goed leesbaar."),
             ("Juiste woorden en getallen", "Calculators gebruiken overal een komma, datums staan in het Nederlands en de traplengte wordt correct getoond."),
         ])),
    dict(version="2.2.3", date_en="", date_nl="",
         en=dict(title="Sharper quotes & invoices", items=[
             ("Euro sign in every PDF", "Quotes, invoices and project reports show € and dashes correctly on every device."),
             ("Numbers in your language", "English uses 1,234.50 and Dutch 1.234,50 everywhere in the app. Tiles and boxes are always rounded up to whole pieces."),
             ("Share your fence result", "The Share button in the fence calculator creates a neat result card for WhatsApp or as text."),
         ]),
         nl=dict(title="Strakkere offertes & facturen", items=[
             ("Euroteken in elke PDF", "Offertes, facturen en projectrapporten tonen het €-teken en streepjes overal correct."),
             ("Getallen in jouw taal", "Nederlands toont 1.234,50 en Engels 1,234.50, overal in de app. Tegels en dozen worden altijd naar boven afgerond."),
             ("Schuttingresultaat delen", "De Delen-knop bij de schutting maakt een nette resultaatkaart voor WhatsApp of als tekst."),
         ])),
    dict(version="2.2.1", date_en="", date_nl="",
         en=dict(title="Drilling & sawing calculator", items=[
             ("Core-drill batches", "A row per diameter (52 to 250 mm) with depth, count and price per hole. Reinforced concrete adds 40% automatically."),
             ("Wall & floor sawing", "Price by cut length in €/metre, with the same reinforced-concrete uplift and time estimate."),
             ("Save as a project card", "Open it from a project and the drilling job lands on the project with its own card, totals and PDF line."),
         ]),
         nl=dict(title="Boor- en zaagwerk calculator", items=[
             ("Kernboringen per rij", "Een rij per diameter (52 tot 250 mm) met diepte, aantal en prijs per gat. Gewapend beton rekent automatisch 40% extra."),
             ("Wand- en vloerzagen", "Reken per zaaglengte in €/meter, met dezelfde opslag voor gewapend beton en tijdschatting."),
             ("Opslaan als projectkaart", "Open hem vanuit een project en het boorwerk komt als eigen kaart in het project, met totalen en PDF-regel."),
         ])),
    dict(version="2.2.0", date_en="", date_nl="",
         en=dict(title="My Day, Pro & DIY modes", items=[
             ("My Day dashboard", "This week's earnings with the trend against last week, a bar per weekday and a list of overdue invoices and quotes without reply."),
             ("Pro mode or DIY mode", "Pros get the full business suite; DIY users get a clean screen with calculators and shopping lists. Switch any time in Settings."),
             ("Fence: 2 equal end panels", "A new switch per fence line puts an end panel of equal width at both ends, for the symmetric back line of a U-shape."),
             ("Lengths in metres", "Fence lines and staircase height accept metres (type 8.70 instead of 870); small sizes stay in cm."),
         ]),
         nl=dict(title="Mijn Dag, Pro- & DHZ-modus", items=[
             ("Mijn Dag", "Je omzet van deze week met de trend ten opzichte van vorige week, een balk per weekdag en een lijst met te late facturen en offertes zonder reactie."),
             ("Pro-modus of DHZ-modus", "Vakmensen krijgen de volledige zakelijke app; klussers een rustig scherm met calculators en boodschappenlijsten. Wissel wanneer je wilt in Instellingen."),
             ("Schutting: 2 gelijke pasvakken", "Een nieuwe schakelaar per schuttinglijn zet aan beide kanten een even breed pasvak, voor de symmetrische achterlijn van een U-vorm."),
             ("Lengtes in meters", "Schuttinglijnen en traphoogte accepteren meters (typ 8,70 in plaats van 870); kleine maten blijven in cm."),
         ])),
]
