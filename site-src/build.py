"""Builds the MNC Studios site into ../site. Edit text here, then run: python3 build.py
Spanish: every English text here needs its translation in es.py; the build stops and lists any that are missing.
Look: site/assets/styles.css. Pictures: site/assets/scenes.js. Behaviour: site/assets/main.js."""
import os, random, re, sys
from urllib.parse import quote
import es
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "site")

def make_logo_assets():
    from PIL import Image
    src = Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "brand/mnc-logo-original.png")).convert("RGBA")
    a = os.path.join(OUT, "assets")
    def fit(im, h): return im.resize((round(im.width*h/im.height), h), Image.LANCZOS)
    cube = src.crop((0, 0, 800, 417)); cube = cube.crop(cube.getbbox())
    word = src.crop((0, 500, 800, 601)); word = word.crop(word.getbbox())
    fit(cube, 150).save(os.path.join(a, "logo-mark.png"))        # shown at 50px tall, 3x
    fit(word, 51).save(os.path.join(a, "logo-wordmark.png"))     # shown at 17px tall, 3x
    full = src.crop(src.getbbox()); fit(full, 360).save(os.path.join(a, "logo-full.png"))  # shown at 120px, 3x
    def square(size, pad, bg=None):
        c = Image.new("RGBA", (size, size), bg or (0, 0, 0, 0))
        m = fit(cube, size - 2*pad)
        c.alpha_composite(m, ((size - m.width)//2, (size - m.height)//2)); return c
    square(32, 1).save(os.path.join(a, "favicon-32.png"))
    square(192, 8).save(os.path.join(a, "favicon-192.png"))
    square(180, 26, (11, 14, 29, 255)).convert("RGB").save(os.path.join(a, "apple-touch-icon.png"))
    square(48, 2).save(os.path.join(OUT, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)])

# ---------- SHARED ----------
LOC = "A UK company with an international team"
IND_TXT = "banking, fintech, telecom, aviation, media and gaming"
INDUSTRIES = "Banking, fintech, telecom, aviation, media, gaming"
CERTS = "OSCP, CISSP, CISM, CISA, CEH, CDPSE, ISO 27001, ISO 27032, COBIT, ITIL"
LINKEDIN = "https://www.linkedin.com/company/mncstudios"

# Scene colours: name -> (background, is it dark?)
BG = {"navy": ("#0C1C3C", 1), "ice": ("#CDEFF3", 0), "yellow": ("#FFC845", 0), "blue": ("#123E86", 1),
      "lilac": ("#CBBFFF", 0), "white": ("#F7F9FC", 0), "aqua": ("#8BE8EC", 0)}

def drip_mask():
    """Repeating strip of drips, like the ones on the logo cube."""
    random.seed(7); w = 26; r = w/2; x = 0; d = "M0 0"
    lens = [34, 72, 22, 96, 48, 30, 84, 18, 58, 40, 104, 26, 66, 36]
    gaps = [1, 3, 1, 1, 4, 1, 2, 1, 5, 1, 1, 3, 1, 4]
    for l, g in zip(lens, gaps):
        d += f"V{l}a{r} {r} 0 0 0 {w} 0V20"; x += w
        gw = g*w; gr = r
        d += f"a{gr} {gr} 0 0 1 {gr} -{gr}h{gw-2*gr}a{gr} {gr} 0 0 1 {gr} {gr}"; x += gw
    d += "V0Z"
    return x, "data:image/svg+xml," + quote(f"<svg xmlns='http://www.w3.org/2000/svg' width='{x}' height='120' viewBox='0 0 {x} 120'><path d='{d}'/></svg>")
DRIP_W, DRIP = drip_mask()

def head(title, desc, first):
    return f'''<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="claude:search" content="A company website for MNC Studios, a cybersecurity consultancy. Visitors scroll through full-screen colour scenes with animated block illustrations of security, governance, delivery and staffing services, then send an enquiry.">
<meta name="description" content="{desc}">
<!--alternates-->
<meta name="theme-color" content="{BG[first][0]}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<link rel="icon" href="favicon.ico" sizes="any">
<link rel="icon" href="assets/favicon-32.png" type="image/png" sizes="32x32">
<link rel="icon" href="assets/favicon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@100..800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/styles.css">
<style>.drip{{-webkit-mask-image:url("{DRIP}");mask-image:url("{DRIP}");-webkit-mask-size:{DRIP_W}px 100%;mask-size:{DRIP_W}px 100%}}</style>
<script>if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("anim");document.documentElement.classList.add("js")</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
'''

def header(active, first):
    links = [("services.html","Services"),("about.html","About"),("contact.html","Contact")]
    li = "".join(f'<li><a href="{h}"{" aria-current=\"page\"" if n==active else ""}>{n}</a></li>' for h,n in links)
    return f'''<header class="site-header{" on-dark" if BG[first][1] else ""}" style="--hb:{BG[first][0]}">
  <nav class="nav" aria-label="Main">
    <a class="brand" href="index.html" aria-label="MNC Studios home"><img src="assets/logo-mark.png" width="34" height="43" alt=""><span class="word" aria-hidden="true"></span></a>
    <button class="menu-toggle" aria-expanded="false" aria-controls="nav-links">Menu</button>
    <ul class="nav-links" id="nav-links">{li}</ul>
    <!--language-->
  </nav>
</header>
<main id="main">
'''

_prev = [None]
def start(): _prev[0] = None
def scene(bg, body, art=None, id=None, cls="", alt=""):
    """One full-screen colour field. art = name of the picture in scenes.js."""
    c, dark = BG[bg]
    drip = f'<div class="drip" style="background:{BG[_prev[0]][0]}" aria-hidden="true"></div>' if _prev[0] and _prev[0] != bg else ""
    _prev[0] = bg
    pic = f'<canvas data-scene="{art}" role="img" aria-label="{alt}"></canvas>' if art else ""
    return f'''<section class="scene{" dark" if dark else ""}{"" if art else " plain"} {cls}"{f' id="{id}"' if id else ""} data-bg="{c}"{" data-dark" if dark else ""} style="background:{c}">
  {drip}{pic}
  {body}
</section>
'''
def rows(items, cls=""):
    """Ruled list: (label, value, guess?)"""
    return f'<dl class="rows {cls}">' + "".join(f'<div{" data-guess" if len(i)>2 and i[2] else ""}><dt>{i[0]}</dt><dd>{i[1]}</dd></div>' for i in items) + "</dl>"
def ext(url, text): return f'<a href="{url}" target="_blank" rel="noopener">{text}</a>'
EMAIL = "contact@mnc-studios.com"

# ---------- DETAIL (what opens when a visitor asks for more) ----------
# id: (title, opening line, [(point, explanation)], closing line or "")
MORE = {
 "cybersecurity": ("Cybersecurity", "Find your weak points before someone else does.", [
  ("Penetration testing", "We attack your systems the way a real intruder would, then show you what to fix first."),
  ("Application security", "We look for flaws in the software you build and buy, from the code to the running product."),
  ("Vulnerability and risk assessments", "A ranked list of weaknesses, by how likely they are and how much they would hurt."),
  ("Network and endpoint security", "Protection for the connections, laptops, phones and servers your people use every day."),
  ("Cloud security", "Safe set-up and access rules for the cloud services you run on."),
  ("Identity governance", "Who can reach what, why, and for how long."),
  ("Zero Trust architecture", "Every request is checked, wherever it comes from. Nobody is trusted by default."),
  ("Threat monitoring and incident response", "We watch for unusual activity, contain an attack and help you recover."),
  ("DevSecOps", "Security checks built into the way your developers already work."),
  ("Compliance readiness", "The gaps to close and the evidence to gather before an audit."),
 ], ""),
 "governance": ("Governance &amp; Leadership", "Leadership that scales with your mission.", [
  ("Fractional CTO, CISO and delivery leads", "Senior leaders for the days you need them, not a full-time salary."),
  ("Governance, risk and compliance (GRC)", "Clear rules, a live view of your risks and proof that you meet your obligations."),
  ("Strategic roadmaps and board advisory", "A plan the board can follow, in language it can use to decide."),
  ("Vendor and contract management", "Suppliers held to what they promised, on scope, cost and quality."),
  ("PMO setup", "One office and one method, so every project reports the same way."),
  ("Delivery health checks", "An outside look at a project, to find what is off track while it can still be fixed."),
  ("Agile and change management", "Help for your teams to adopt new ways of working and keep them."),
 ], ""),
 "professional-services": ("Professional Services", "Tech consultancy, system architecture and project delivery.", [
  ("Project and programme management", "One person accountable for scope, budget, dates and risks."),
  ("Solution and enterprise architecture", "How your systems should fit together, before anyone builds them."),
  ("Gap analysis", "Where you are, where you need to be and what is missing between the two."),
  ("Cloud and hybrid design", "What belongs in the cloud, what stays with you and how the two connect."),
  ("Scalable roadmaps", "Steps in the right order, so today's choices still work when you grow."),
  ("Stakeholder alignment", "Business, technology and suppliers working from the same plan."),
  ("Agile coaching and digital transformation", "Hands-on coaching while your teams move from old systems and habits to new ones."),
  ("DevOps and cloud enablement", "Automated builds, tests and releases, so changes ship often and safely."),
 ], ""),
 "staff-augmentation": ("Staff Augmentation", "Scale your team fast with vetted professionals.", [
  ("Engineers, PMs, architects and QA", "The people who design, build, test and run your projects."),
  ("Contract, interim and permanent roles", "Cover a peak, bridge a gap or make a long-term hire."),
  ("Embedded consultants", "They join your meetings, your tools and your way of working."),
  ("Global talent pool with offshore and nearshore options", "Choose people close to your time zone or further away, to suit your budget and pace."),
  ("Flexible engagement models", "Start with one specialist, grow to a full squad and scale back when the work is done."),
 ], ""),
 "digital-marketing": ("Digital Marketing &amp; Visibility", "Make your tech work visible with smart, scalable strategies.", [
  ("Web strategy", "What your site is for, who it speaks to and what it should make them do."),
  ("SEO and site performance", "Pages that load fast and that search engines can find and understand."),
  ("Paid campaign management", "Adverts planned, run and adjusted against a clear target."),
  ("Analytics and attribution", "Which channels bring in enquiries, so you know where to spend."),
 ], ""),
 "approach": ("How we work", "We work as an extension of your team.", [
  ("Consultation", "We begin with a structured consultation to assess risk and uncover opportunities."),
  ("Action plan", "You get a plan with timelines, costs and milestones before anything starts."),
  ("Delivery", "We tailor delivery with Agile, DevSecOps and governance frameworks that fit your context, without adding overhead."),
  ("In every outcome", "Security, quality and collaboration are part of the work, not a stage at the end."),
 ], ""),
 "why": ("Why teams choose us", "You gain clarity, confidence and control, backed by decades of experience and modern delivery methods.", [
  ("Real-world experience", "Enterprise delivery without consultancy bloat."),
  ("Right-sized support", "Scale your team with fractional experts or full squads."),
  ("Strategic and hands-on", "We execute, not just advise."),
  ("Security-first thinking", "Every service we offer is designed with resilience and compliance in mind."),
 ], "Our team has delivered high-value programmes, from legacy modernisation to secure digital transformation."),
 "mission": ("Mission and vision", "We help organisations of all sizes, including startups, to secure and speed up their digital evolution.", [
  ("Our mission", "To deliver deep technical expertise with flexible, partner-driven consulting that closes gaps, reduces risk and lets clients scale with confidence through security and innovation."),
  ("Our vision", "To become a trusted force in the IT industry by empowering secure, agile and innovative transformation."),
  ("The world we want to see", "Digital systems that are resilient by design, governed with integrity and shaped by people who care."),
 ], ""),
}
def more(id, bg, again=False):
    """The full detail for one topic, placed right after its scene. main.js shows it in a side panel.
    again = the scene above already shows this title, so only the side panel repeats it."""
    title, lead, items, end = MORE[id]; c, dark = BG[bg]
    book = f'contact.html?service={id}' if id in SERVICE_IDS else 'contact.html'
    return f'''<div class="more{" dark" if dark else ""}{" again" if again else ""}" id="more-{id}" style="background:{c}"><div class="more-in">
  <h2>{title}</h2><p class="promise">{lead}</p>
  <dl class="each">{"".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in items)}</dl>{f'<p class="end">{end}</p>' if end else ""}
  <div class="acts"><a class="btn" href="{book}">Book a consultation</a></div></div></div>
'''
SERVICE_IDS = ["cybersecurity", "governance", "professional-services", "staff-augmentation", "digital-marketing"]
def opener(id, text):
    """Link that opens a detail block. Without JavaScript it goes to the page that shows the same detail."""
    return f'<a class="link" data-more="{id}" href="{f"services.html#{id}" if id in SERVICE_IDS else f"about.html#more-{id}"}">{text}</a>'
BOOK = '<a class="btn" href="contact.html">Book a consultation</a>'

def footer(bg="aqua"):
    return f'''</main>
<footer class="site-footer" style="background:{BG[bg][0]}">
  <span>© <span data-year>2026</span> MNC Studios. {LOC}.</span>
  <span><a href="{LINKEDIN}" target="_blank" rel="noopener">LinkedIn</a><a href="privacy.html">Privacy policy</a></span>
</footer>
<div class="review-banner">Review mode: dashed boxes mark content to confirm</div>
<script src="assets/scenes.js"></script>
<script src="assets/main.js"></script>
</body>
</html>
'''

def closing(title="Got a programme at risk, or a gap in your team?", lead="Tell us what you're working on. We'll reply within 48 hours."):
    return scene("aqua", f'''<div class="txt"><h2>{title}</h2><p>{lead}</p><div class="acts">{BOOK}</div>
    <p class="cap">48 blocks, one for each hour. You'll hear from us before the last one lands.</p></div>''', "hours", alt="Forty-eight blocks stacking up one by one, one for each hour until we reply")

# ---------- HOME ----------
start()
home = head("MNC Studios | Cybersecurity consultancy", f"MNC Studios is a cybersecurity consultancy with more than 20 years of experience in {IND_TXT}. Penetration testing, secure architecture, fractional CISOs and vetted engineers.", "navy") + header("Home", "navy") + "".join([
 scene("navy", f'''<div class="txt"><h1>Find your weak points before attackers do.</h1>
    <p>We are a cybersecurity consultancy with more than 20 years of experience in {IND_TXT}.</p>
    <div class="acts">{BOOK}<a class="link" href="#security">See what we do</a></div>
    <p class="cap">Think of the cube as your systems. The orange block is a weak point. <button class="try" type="button" data-fix>Fix it</button></p></div>''',
    "cube", cls="hero home", alt="The MNC Studios cube, built from blocks. A scan finds one weak block at a time, such as an unpatched server. It turns orange and slides out until it is fixed."),
 scene("ice", '''<div class="txt"><h2>Cybersecurity, end to end.</h2>
    <p>Penetration testing, vulnerability and risk assessments, cloud and endpoint security, Zero Trust architecture, threat monitoring and incident response.</p>
    <p>Security is our core service, and it runs through everything else we offer.</p>
    <div class="acts">''' + opener("cybersecurity","Explore cybersecurity") + '''</div></div>''',
    "walls", id="security", alt="Three rings of walls around a cube. Masked intruders bounce off the outer wall while one visitor shows a badge at every gate."),
 more("cybersecurity","ice"),
 scene("yellow", '''<div class="txt"><h2>A senior security leader when you need one.</h2>
    <p>A fractional CISO or CTO to own security risk and compliance, without a full-time hire.</p>
    <div class="acts">''' + opener("governance","Governance &amp; Leadership") + '''</div></div>''',
    "stairs", alt="A security leader climbs a staircase of blocks, from risk to roadmap to board, and reaches the flag while the team cheers."),
 more("governance","yellow"),
 scene("blue", '''<div class="txt"><h2>Secure from the first design.</h2>
    <p>Architecture, programme management and DevSecOps, so new systems are secure from the start.</p>
    <div class="acts">''' + opener("professional-services","Professional Services") + '''</div></div>''',
    "blueprint", alt="Outlines on a blueprint rise into finished buildings, watched by a crew in hard hats."),
 more("professional-services","blue"),
 scene("lilac", '''<div class="txt"><h2>Add vetted people to your team, fast.</h2>
    <p>Vetted engineers, architects and QA who join your team on contract, interim or permanent terms.</p>
    <div class="acts">''' + opener("staff-augmentation","Staff Augmentation") + '''</div></div>''',
    "team", alt="A grid of people with one empty place. A new colleague in a black and yellow striped shirt parachutes in and fills it."),
 more("staff-augmentation","lilac"),
 scene("white", '''<div class="txt wide"><h2>From first call to secure delivery.</h2></div>
  <canvas class="strip" data-scene="steps" role="img" aria-label="Loose blocks become an ordered plan, then a finished cube."></canvas>
  <div class="cols"><div><h3>Consultation</h3><p>We assess your risks and spot the opportunities.</p></div>
    <div><h3>Action plan</h3><p>You get timelines, costs and milestones before anything starts.</p></div>
    <div><h3>Delivery</h3><p>We join your team and use Agile, DevSecOps and governance frameworks that fit your context, without adding overhead.</p></div></div>
  <div class="acts mid">''' + opener("approach","How we work with you") + '''</div>''', cls="process"),
 more("approach","white"),
 scene("navy", '''<div class="txt"><h2>Senior security people who do the work.</h2><p>We execute, not just advise. More than 20 years of experience, from specialists across Europe and South America.</p>
    <p data-guess>Each block is a certification our consultants hold.</p><div class="acts">''' + opener("why","Why teams choose us") + '''</div></div>
  ''' + rows([("Clients","LottoKings and WinTrillons, security consultancy for gaming businesses"),("Industries",INDUSTRIES),
    ("Application-security partner","Lugapel",1),("Also available",'<a data-more="digital-marketing" href="services.html#digital-marketing">Digital Marketing &amp; Visibility</a>')], "facts"),
    "certs", cls="proof", alt="Ten stacked blocks, each lettered with a certification: " + CERTS),
 more("why","navy"), more("digital-marketing","navy"),
 closing()]) + footer()

# ---------- SERVICES ----------
DETAIL = [
 ("cybersecurity","ice","walls","Cybersecurity","Find your weak points before someone else does.",
  "Our core service. We test your defences, close the gaps, and design security and compliance into how your systems are built and run, so it isn't bolted on at the end.",
  ["Penetration testing","Application security","Vulnerability and risk assessments","Network and endpoint security","Cloud security","Identity governance","Zero Trust architecture","Threat monitoring and incident response","DevSecOps","Compliance readiness"],"Rings of walls around a cube, with a check at every gate."),
 ("governance","yellow","stairs","Governance &amp; Leadership","A senior security leader when you need one, without a full-time hire.",
  "A fractional CISO or CTO, or a delivery lead, who owns security risk and compliance, sets direction and keeps suppliers accountable.",
  ["Fractional CTO, CISO and delivery leads","Governance, risk and compliance (GRC)","Strategic roadmaps and board advisory","Vendor and contract management","PMO setup","Delivery health checks","Agile and change management"],"A security leader climbs a staircase of blocks to a flag."),
 ("professional-services","blue","blueprint","Professional Services","Get complex programmes designed and delivered.",
  "Architecture, programme management and DevSecOps, so new platforms and legacy modernisation are secure from the first design.",
  ["Project and programme management","Solution and enterprise architecture","Gap analysis","Cloud and hybrid design","Scalable roadmaps","Stakeholder alignment","Agile coaching and digital transformation","DevOps and cloud enablement"],"Outlines on a blueprint rise into buildings."),
 ("staff-augmentation","lilac","team","Staff Augmentation","Add vetted people to your team, fast.",
  "One specialist or a full squad, drawn from our international talent pool and embedded with your team, on the engagement model that suits you.",
  ["Engineers, PMs, architects and QA","Contract, interim and permanent roles","Embedded consultants","Global talent pool with offshore and nearshore options","Flexible engagement models"],"A new colleague in a black and yellow striped shirt fills the empty place in a team."),
 ("digital-marketing","white","bars","Digital Marketing &amp; Visibility","Help the right people find your product.",
  '<span data-guess>Web strategy and performance marketing for technology businesses.</span>',
  ["Web strategy","SEO and site performance","Paid campaign management","Analytics and attribution"],"Six blocks growing taller."),
]
start()
services = head("Services | MNC Studios","Cybersecurity first: penetration testing, Zero Trust, fractional CISO, secure architecture, DevSecOps and vetted engineers from MNC Studios.","navy") + header("Services","navy") + \
 scene("navy", f'''<div class="txt"><h1>Cybersecurity first. Everything else built around it.</h1>
    <p>Whether you're launching a digital product, securing critical infrastructure or scaling your tech team, we start with a consultation and a plan with timelines, costs and milestones.</p>
    <ul class="jump">{"".join(f'<li><a class="link" href="#{d[0]}">{d[3]}</a></li>' for d in DETAIL)}</ul></div>''', "core", cls="hero core", alt="The MNC cube in the middle, connected to four smaller blocks: Governance and Leadership, Professional Services, Staff Augmentation and Digital Marketing.") + \
 "".join(scene(bg, f'''<div class="txt"><h2>{name}</h2><p class="promise">{promise}</p><p>{body}</p><div class="acts">{opener(sid,"What each one involves")}<a class="link" href="contact.html?service={sid}">Book a consultation</a></div></div>
  <ul class="inc">{"".join(f"<li>{x}</li>" for x in inc)}</ul>''', art, id=sid, cls="svc small" if sid=="digital-marketing" else "svc", alt=alt) + more(sid,bg,True) for sid,bg,art,name,promise,body,inc,alt in DETAIL) + \
 closing("Not sure which service fits?","Tell us the problem and we'll suggest the right mix. We reply within 48 hours.") + footer()

# ---------- ABOUT ----------
PROMISES = [("Integrity","Trust is built into every byte.","Every decision, delivery and deployment reflects our commitment to trust."),
            ("Innovation","We evolve so you can lead.","We solve complex problems with elegant, forward-thinking solutions."),
            ("Collaboration","We work inside your team.","We don't just deliver. We integrate, communicate and build together."),
            ("Agility","Fast decisions, flexible delivery.","We adjust quickly to change without cutting corners on quality."),
            ("Excellence","Quality is not optional.","Every touchpoint, from code to communication, reflects our high standards.")]
start()
about = head("About | MNC Studios",f"MNC Studios is {LOC[0].lower()+LOC[1:]}. Its leaders have spent more than 20 years in {IND_TXT}, with deep roots in cybersecurity.","yellow") + header("About","yellow") + \
 scene("yellow", f'''<div class="txt"><h1>Enterprise security experience. None of the enterprise overhead.</h1>
    <p>MNC Studios is a UK company with an international team. The people leading it have spent more than 20 years in {IND_TXT}, with deep roots in cybersecurity, agile delivery and architecture.</p></div>''', "islands", cls="hero about", alt="Europe and South America built from blocks, with people on each connected by arcs.") + \
 scene("navy", '''<div class="txt wide"><h2>We close gaps in your team's technical capability and reduce risk, so you can grow with confidence.</h2></div>
  <div class="cols two"><p>We've taken organisations from legacy systems to secure, modern platforms. We built MNC Studios to bring that experience to clients without the cost and layers of a large consultancy.</p>
  <p>Our specialists work across Europe and South America. That gives you senior people chosen for their skills, not their postcode, and lets us offer offshore and nearshore options when you need to scale.</p></div>
  <div class="acts">''' + opener("mission","Mission and vision") + opener("approach","How we work") + opener("why","Why teams choose us") + '''</div>''', cls="story") + more("mission","navy") + more("approach","navy") + more("why","navy") + \
 scene("lilac", '<div class="cols vows"><h2>Five promises you can hold us to.</h2>' + "".join(f"<div><h3>{v}</h3><p><strong>{a}</strong></p><p>{b}</p></div>" for v, a, b in PROMISES) + "</div>", id="promises") + \
 closing() + footer()

# ---------- CONTACT ----------
chips = "".join(f'<input type="radio" name="service" id="i-{s}" value="{n}"><label for="i-{s}">{n}</label>' for s,n in [(d[0],d[3]) for d in DETAIL]+[("unsure","Not sure yet")])
start()
contact = head("Contact | MNC Studios","Book a cybersecurity consultation with MNC Studios. We reply within 48 hours.","aqua") + header("Contact","aqua") + \
 scene("aqua", f'''<div class="letter"><div class="form">
    <form id="inquiry" novalidate>
      <h1>Tell us what you need to secure.</h1>
      <p class="lead">Tell us about the systems, risks or team gaps you're dealing with, and we'll suggest where to start.</p>
      <div class="field" data-name="name"><label for="fn">Your name</label><input id="fn" name="name" autocomplete="name" required aria-describedby="fn-e"><span class="err" id="fn-e" aria-live="polite"></span></div>
      <div class="field" data-name="work email"><label for="em">Work email</label><input id="em" name="email" type="email" autocomplete="email" placeholder="name@company.com" required aria-describedby="em-e"><span class="err" id="em-e" aria-live="polite"></span></div>
      <div class="field"><label for="co">Company (optional)</label><input id="co" name="company" autocomplete="organization"></div>
      <fieldset class="field"><legend>What do you need help with?</legend><div class="chips">{chips}</div></fieldset>
      <div class="field"><label for="msg">A little more (optional)</label><textarea id="msg" name="message" rows="3" placeholder="The project, team gap or problem you're facing"></textarea></div>
      <button class="btn" type="submit">Request a consultation</button>
      <p class="note">We only use your details to reply to your enquiry, and we delete them within 2 years. See our <a href="privacy.html">privacy policy</a>.</p>
    </form>
    <div class="success" role="status"><h2 tabindex="-1">Thanks, we've got your message.</h2><p>We'll reply within 48 hours.</p></div></div>
   <div class="side"><canvas data-scene="hours" role="img" aria-label="Forty-eight blocks stacking up one by one, one for each hour until we reply"></canvas>
    {rows([("Reply time","Within 48 hours"),("Email",f'<a href="mailto:{EMAIL}">{EMAIL}</a>',1),("LinkedIn",ext(LINKEDIN,"mncstudios"),1)])}</div></div>''', cls="contact") + footer()

# ---------- PRIVACY ----------
# Each row: (heading, text). Structure follows the ICO's list of what a privacy notice must cover.
POLICY = [("Who we are", "MNC Studios is a UK company with an international team. We decide how your personal data is used, so we are its data controller."),
 ("Company details", "Registered name, company number and registered address to add"),
 ("What we collect", "The details you type into the contact form: your name, work email, company if you give it, the service you are interested in and your message. If you email us, we also receive your address and what you write."),
 ("Do you have to give it?", "No. But without a name and an email address we can't reply."),
 ("How we use it", "To reply to your enquiry and follow it up with you. We don't send marketing updates, and we make no automated decisions about you."),
 ("Legal basis", "Our legitimate interest in answering people who contact us and keeping a record of what was said. If you ask for a proposal, we also use your details to take steps towards a contract with you."),
 ("How long we keep it", "We keep enquiries in our email inbox for no more than 2 years after we receive them, then delete them. If you become a client, we keep what our contract and the law require."),
 ("Who we share it with", "The providers that run our email and deliver the form message, who may use it for nothing else. We may also share it if the law requires it. We never sell your data."),
 ("Outside the UK", "Our team works in Europe and South America, so your enquiry may be read outside the UK. When that happens, we protect it in the ways UK data protection law requires. Ask us for details."),
 ("Cookies and analytics", "This site sets no cookies and runs no analytics. Its typeface is loaded from Google Fonts, so Google receives your IP address when a page opens."),
 ("Your right to object", "You can object at any time to our use of your data where we rely on our legitimate interest."),
 ("Your other rights", "You can ask to see, correct, delete, move or restrict the use of your personal data. It is free, and we reply within one month."),
 ("Complaints", "If you are unhappy with how we use your data, email us. We confirm that we have your complaint within 30 days, look into it and tell you the outcome. You can also complain to the UK regulator, the ICO, on 0303 123 1113 or at " + ext("https://ico.org.uk/make-a-complaint/", "ico.org.uk")),
 ("Changes to this policy", "If we change this policy, we will post the new version here with a new date.")]
start()
privacy = head("Privacy policy | MNC Studios","MNC Studios privacy policy.","white") + header("","white") + \
 scene("white", '<div class="txt wide"><h1>Privacy policy</h1><p>Last updated: 30 December 2026</p></div>' + rows([(a, b, 1) for a, b in POLICY] + [("Contact", f'<a href="mailto:{EMAIL}">{EMAIL}</a>', 1)], "policy"), cls="legal") + footer("white")

# ---------- LANGUAGES ----------
SITE = "https://www.mnc-studios.com/"   # hreflang needs full addresses: change if the live address changes
missing = []
def tr(text):
    """Spanish for one piece of text, keeping the spaces around it."""
    core = text.strip()
    if not core or core in es.SAME: return text
    if core not in es.TEXT: missing.append(core); return text
    return text.replace(core, es.TEXT[core])

def spanish(html):
    """Turn a finished English page into its Spanish twin in /es/: text, spoken labels, links and paths."""
    out = []
    for part in re.split(r"(<script.*?</script>|<style.*?</style>|<!--.*?-->|<[^>]+>)", html, flags=re.S):
        if part.startswith("<"):
            if part.startswith("<meta") and not re.search(r'(name="(description|claude:search)"|property="og:(title|description)")', part): pass
            else: part = re.sub(r'\b(content|aria-label|placeholder|data-name)="([^"]+)"', lambda m: f'{m[1]}="{tr(m[2])}"', part)
            part = re.sub(r'\b(href|src)="(assets/|favicon)', r'\1="../\2', part)
            part = re.sub(r'\bhref="(\w+\.html)', lambda m: f'href="{es.PAGES[m[1]]}', part)
            part = part.replace('<html lang="en-GB">', '<html lang="es">')
        else: part = tr(part)
        out.append(part)
    return "".join(out)

def finish(html, name, lang):
    """Add the language link in the header and tell search engines about the other version."""
    en, sp = SITE + ("" if name == "index.html" else name), SITE + "es/" + ("" if name == "index.html" else es.PAGES[name])
    alt = "\n".join(f'<link rel="alternate" hreflang="{h}" href="{u}">' for h, u in [("en", en), ("es", sp), ("x-default", en)])
    link = f'<a class="lang" href="es/{es.PAGES[name]}" hreflang="es" lang="es">Español</a>' if lang == "en" else f'<a class="lang" href="../{name}" hreflang="en" lang="en">English</a>'
    return html.replace("<!--alternates-->", alt).replace("<!--language-->", link)

pages = [("privacy.html",privacy),("index.html",home),("services.html",services),("about.html",about),("contact.html",contact)]
translated = [(name, spanish(html)) for name, html in pages]
if missing: sys.exit("Add these to es.py:\n" + "\n".join(dict.fromkeys(missing)))
os.makedirs(os.path.join(OUT, "es"), exist_ok=True)
for name, html in pages: open(os.path.join(OUT, name), "w", encoding="utf-8").write(finish(html, name, "en"))
for name, html in translated: open(os.path.join(OUT, "es", es.PAGES[name]), "w", encoding="utf-8").write(finish(html, name, "es"))
if "--logos" in sys.argv: make_logo_assets()   # only needed when the logo file changes
print("built")
