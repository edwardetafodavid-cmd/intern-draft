#!/usr/bin/env python3
"""Finds open student roles in employers' own public job feeds and writes data/openings.json.
Runs on GitHub every few hours (feed/workflows/openings.yml). Uses no keys and no accounts.
A role leaves the list when its employer takes it down. If a feed does not answer, its roles are kept for up to 7 days.
Run by hand:  python3 feed/openings.py data/openings.json"""
import concurrent.futures as cf, datetime as dt, html, json, os, re, sys, urllib.request as ur, urllib.robotparser as rp

TODAY = dt.datetime.now(dt.timezone.utc).date()
YEAR = TODAY.year + (TODAY.month >= 9)                       # the summer students are applying for now
PER_EMPLOYER, KEEP_DAYS = 24, 7
OLD_DAYS, HELD = 365, []                                     # a posting older than this has to name the coming year, or a person checks it first
OK_OLD = set()                                               # listing ids a person opened and confirmed are still hiring
# kind : feed address : name students see : major the employer belongs to (sport, hospitality...), or - when only the job title decides
SOURCES = [s.split('|') for s in """
gh|hudl|Hudl|sport
gh|monumentalsports|Monumental Sports & Entertainment|sport
gh|octagon|Octagon|sport
sr|RedBull|Red Bull|sport
sr|Continental|Continental|engineering
gh|oscar|Oscar Health|health
gh|onemedical|One Medical|health
gh|flatironhealth|Flatiron Health|health
sr|AbbVie|AbbVie|health
sr|Aramark|Aramark|hospitality
sr|Sodexo|Sodexo|hospitality
gh|sweetgreen|Sweetgreen|hospitality
gh|codeorg|Code.org|education
gh|aclu|ACLU|law
sr|CityofPhiladelphia|City of Philadelphia|law
sr|NBCUniversal3|NBCUniversal|media
gh|voxmedia|Vox Media|media
gh|buzzfeed|BuzzFeed|media
gh|a24|A24|arts
lv|cirquedusoleil|Cirque du Soleil|arts
gh|peloton|Peloton|sport
ab|strava|Strava|sport
gh|seatgeek|SeatGeek|sport
gh|pivotbio|Pivot Bio|ag
gh|hellofresh|HelloFresh|ag
gh|natera|Natera|science
gh|recursionpharmaceuticals|Recursion|science
gh|astranis|Astranis|engineering
gh|scaleai|Scale AI|tech
gh|celonis|Celonis|business
gh|point72|Point72|business
gh|imc|IMC Trading|business
gh|jumptrading|Jump Trading|tech
gh|reddit|Reddit|tech
gh|discord|Discord|tech
gh|nflcareers|NFL|sport
sr|Equinox|Equinox|sport
sr|USOlympicParalympicCommittee|US Olympic & Paralympic Committee|sport
gh|hearst|Hearst Newspapers|media
gh|thenewyorktimes|The New York Times|media
gh|propublica|ProPublica|media
gh|axios|Axios|media
gh|riotgames|Riot Games|arts
gh|epicgames|Epic Games|arts
gh|roblox|Roblox|tech
gh|duolingo|Duolingo|education
sr|KIPP|KIPP public schools|education
gh|achievementfirst|Achievement First|education
gh|greatminds|Great Minds|education
sr|TheWonderfulCompany|The Wonderful Company|ag
gh|airbnb|Airbnb|hospitality
sr|Hyatt|Hyatt|hospitality
gh|toast|Toast|hospitality
gh|southernpovertylawcenter|Southern Poverty Law Center|law
sr|CityofNewYork|City of New York|law
gh|ginkgobioworks|Ginkgo Bioworks|science
sr|WesternDigital|Western Digital|engineering
sr|BoschGroup|Bosch|engineering
gh|spacex|SpaceX|engineering
gh|rocketlab|Rocket Lab|engineering
gh|andurilindustries|Anduril|engineering
gh|formlabs|Formlabs|engineering
gh|verkada|Verkada|engineering
gh|waymo|Waymo|engineering
lv|zoox|Zoox|engineering
gh|figma|Figma|tech
gh|pinterest|Pinterest|tech
gh|stripe|Stripe|business
gh|robinhood|Robinhood|business
gh|coinbase|Coinbase|business
gh|mongodb|MongoDB|tech
gh|databricks|Databricks|tech
gh|cloudflare|Cloudflare|tech
gh|lyft|Lyft|tech
gh|dropbox|Dropbox|tech
gh|doordashusa|DoorDash|tech
gh|affirm|Affirm|tech
gh|datadog|Datadog|tech
lv|palantir|Palantir|tech
lv|matchgroup|Match Group|tech
lv|veeva|Veeva|tech
ab|ramp|Ramp|tech
ab|notion|Notion|tech
ab|benchling|Benchling|science
ab|snowflake|Snowflake|tech
gh|lucidmotors|Lucid Motors|engineering
ab|base-power|Base Power|engineering
gh|planetlabs|Planet|science
gh|fanaticscollectibles|Fanatics Collectibles|sport
ab|skydio|Skydio|engineering
gh|vardaspace|Varda Space|engineering
gh|schonfeld|Schonfeld|business
sr|Intuitive|Intuitive Surgical|health
gh|kairospower|Kairos Power|engineering
gh|jomboymedia|Jomboy Media|sport
gh|calicolabs|Calico Labs|science
sr|AECOM2|AECOM|engineering
ab|eightsleep|Eight Sleep|arts
ab|sierra|Sierra|tech
sr|AveryDennison|Avery Dennison|business
gh|ixllearning|IXL Learning|education
gh|drweng|DRW|business
gh|akunacapital|Akuna Capital|business
gh|upstart|Upstart|tech
gh|redwoodmaterials|Redwood Materials|engineering
gh|silananotechnologies|Sila|engineering
lv|allegiantair|Allegiant Air|hospitality
lv|logrocket|LogRocket|media
lv|pattern|Pattern|law
sr|PGAofAmerica|PGA of America|sport
sf|careers.underarmour.com|Under Armour|sport
sf|jobs.adidas-group.com|adidas|sport
sf|careers.amtrak.com|Amtrak|engineering
sf|careers.dominionenergy.com|Dominion Energy|engineering
sf|careers.mccormick.com|McCormick|ag
sf|careers.thehersheycompany.com|Hershey|ag
sf|jobs.kellanova.com|Kellanova|ag
sf|careers.paramount.com|Paramount|media
sf|careers.wyndhamhotels.com|Wyndham Hotels|hospitality
sf|careers.timken.com|Timken|engineering
sf|jobs.molsoncoors.com|Molson Coors|business
sf|jobs.nscorp.com|Norfolk Southern|engineering
sf|jobs.pseg.com|PSEG|engineering
sf|careers.coty.com|Coty|business
gh|geniussports|Genius Sports|sport
gh|sothebys|Sotheby's|arts
lv|commoncause|Common Cause|law
lv|hypebeast|Hypebeast|media
lv|cfsenergy|Commonwealth Fusion Systems|science
ab|helion|Helion|science
gh|hasbro|Hasbro|arts
gh|ogilvy|Ogilvy|media
lv|wpromote|Wpromote|media
sr|TheNielsenCompany|Nielsen|media
ab|handshake|Handshake|tech
""".strip().splitlines()]

STUDENT = re.compile(r'\b(interns?|internships?|co-?ops?|externs?|externships?)\b', re.I)
SKIP = re.compile(r"ph\.?\s?d|master'?s?\b|\bmba\b|\bms\b|m\.s\.|graduate (level|intern)|grad intern|\bmd\b|\bj\.?d\.?\b|post-?doc|high school|program manager|"
                  r"recruit(er|ing) (for|manager)|apprentice|pharmacy intern|\bgrad\b|coordinator|interested in|skillbridge|military|non-us|fellow|sportsbook|betting|casino|gambling|prediction market|doctora|pharmd", re.I)
LAWSCHOOL = re.compile(r'law student|law school|\bJ\.?D\.? (candidate|student|program)|\b[12]L\b', re.I)
GRADONLY = re.compile(r"graduat\w*[^.]{0,60}\bwith (a |an )?(master'?s|ph\.?d|doctoral|mba)\b(?!.{0,40}(bachelor|undergrad))|(currently )?(enrolled in|pursuing) (a |an )?(graduate|master'?s|ph\.?d|doctoral|mba)\b(?!.{0,40}(bachelor|undergrad))", re.I)
STATES = ("Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|"
          "Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|"
          "South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming")
CODES = "AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC".split()
US = re.compile(rf'United States|\bUSA?\b|\b({STATES})\b|San Francisco|Boston|Seattle|Chicago|Los Angeles|Atlanta')
US_CODE = re.compile(r'(?:,\s*|^|\s-\s?)(' + '|'.join(CODES) + r')\b(?=\s*(?:[;,•(/\d-]|$))')
FOREIGN = re.compile(r'Canada|Toronto|Vancouver|Ontario|Quebec|Montreal|London|United Kingdom|\bUK\b|Ireland|Dublin|Germany|Berlin|Munich|France|Paris|India|Bangalore|Hyderabad|China|Shanghai|Japan|Tokyo|Singapore|'
                     r'Poland|Warsaw|Spain|Madrid|Netherlands|Amsterdam|Brazil|Mexico|Israel|Australia|Sydney|Korea|Taiwan|Switzerland|Colombia|Peru|Qatar|Serbia|New Zealand|Auckland|Portugal|Italy', re.I)
FIELDS = [(k, re.compile(p, re.I)) for k, p in {
 'tech': r'software|data (scien|analy|eng)|machine learning|cyber|security (eng|soft)|\bIT\b|information tech|technology intern|product manage|developer|backend|frontend|full.?stack|\bios\b|android|\bAI\b|analytics|systems analyst|user experience|\bux\b|desktop support|firmware',
 'engineering': r'mechanical|electrical|construction|maintenance intern|hardware|manufactur|civil|propulsion|aerospace|structur|embedded|industrial|materials|robotic|process eng|packaging|quality eng|firmware|systems eng|test eng|field quality|drone|engineering (intern|co-?op)|supply chain eng|missile|avionics',
 'business': r'financ|account|audit|\btax\b|operations|strateg|\bsales\b|business|human resources|\bHR\b|people|procure|sourcing|supply chain|risk|treasury|partnership|marketing|capital markets|consult|logistic|merchandis|inventory|store (exec|lead)|corporate|commercial|underwriting|leadership development|buying|payments?\b',
 'media': r'marketing|communicat|content|social media|brand|reporter|journal|\bnews|audience|editor|video|photo|public relations|publicity|media|community manager|podcast|producer|broadcast|sports internship',
 'arts': r'design|\bart\b|artist|illustrat|animat|creative|motion|music|fashion|footwear|apparel|graphics',
 'law': r'legal|policy|government|advocacy|compliance|public affairs|law group|investigat|regulatory',
 'health': r'clinical|nurs|health|pharmac|medical|patient|surg|therap|wellness|dental|veterin|personal trainer|diagnostic',
 'science': r'scientist|\bR&D\b|research (and|&) development|biolog|chemi|\blab\b|laborator|genetic|physics|entomolog|microbio|assay|bioprocess',
 'hospitality': r'\bevents?\b|guest|hotel|culinary|restaurant|food service|travel|hospitality|catering',
 'education': r'teach|curriculum|education|tutor|learning design|instruction',
 'ag': r'agri|plant sci|crop|sustainab|environment|food safety|farm|animal|entomolog|agronom',
 'sport': r'\bsports?\b|athlet'}.items()]

def req(url, body=None):
    r = ur.Request(url, data=json.dumps(body).encode() if body else None,
                   headers={'User-Agent': 'Mozilla/5.0 (compatible; student internship board)', 'Content-Type': 'application/json', 'Accept': 'application/json'})
    for last in (False, True):                                    # one slow answer should not cost an employer their place
        try:
            with ur.urlopen(r, timeout=15) as f: return json.load(f)
        except (TimeoutError, ur.URLError) as e:
            if last or getattr(e, 'code', 500) < 500: raise
def text(s): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', html.unescape(s or '')))).strip()
def tidy(s): return re.sub(r'\s+', ' ', html.unescape(s or '').replace('\u2013', '-').replace('\u2014', '-')).strip()

# Each reader returns rows of (id, title, place, link, function that fetches the full posting as (text, pay, place), day first posted)
def gh(t):
    b = f'https://boards-api.greenhouse.io/v1/boards/{t}/jobs'
    def full(i):
        d = req(f'{b}/{i}?pay_transparency=true'); p = d.get('pay_input_ranges') or []
        return text(d.get('content')), money(p[0]['min_cents'] / 100, p[0]['max_cents'] / 100) if p and p[0].get('currency_type') == 'USD' and p[0].get('min_cents') else '', ''
    return [(str(j['id']), j['title'], (j.get('location') or {}).get('name') or '', j['absolute_url'], lambda i=j['id']: full(i), j.get('first_published')) for j in req(b)['jobs']]
def lv(t):
    out = []
    for j in req(f'https://api.lever.co/v0/postings/{t}?mode=json'):
        s = j.get('salaryRange') or {}; pay = money(s['min'], s['max']) if s.get('currency') == 'USD' and s.get('min') else ''
        body = text(' '.join([j.get('descriptionPlain', ''), j.get('additionalPlain', '')] + [x.get('content', '') for x in j.get('lists', [])]))
        c = j.get('categories') or {}
        out.append((j['id'], j['text'], '; '.join(c.get('allLocations') or [c.get('location') or '']), j['hostedUrl'], lambda b=body, p=pay: (b, p, ''), dt.datetime.fromtimestamp(j['createdAt'] / 1000, dt.timezone.utc).isoformat() if j.get('createdAt') else None))
    return out
def ab(t):
    return [(j['id'], j['title'], j.get('location') or '', j['jobUrl'], lambda j=j: (text(j.get('descriptionPlain')), '', ''), j.get('publishedAt')) for j in req(f'https://api.ashbyhq.com/posting-api/job-board/{t}')['jobs'] if j.get('isListed', True)]
def sr(t):
    b = f'https://api.smartrecruiters.com/v1/companies/{t}/postings'
    def full(i):
        d = req(f'{b}/{i}'); return text(' '.join((x or {}).get('text') or '' for x in d['jobAd']['sections'].values())), '', ''
    return [(j['id'], j['name'], ', '.join(x for x in [j['location'].get('city'), (j['location'].get('region') or '').upper() if len(j['location'].get('region') or '') == 2 else j['location'].get('region')] if x) + (' United States' if j['location'].get('country') == 'us' else ' (not US)'),
             f'https://jobs.smartrecruiters.com/{t}/{j["id"]}', lambda i=j['id']: full(i), j.get('releasedDate')) for j in req(f'{b}?q=intern&limit=100')['content']]
def page(url):
    r = ur.Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; student internship board)'})
    with ur.urlopen(r, timeout=20) as f: return f.read(3_000_000).decode('utf-8', 'replace')
def allowed(host, path):
    """Reads the site's robots.txt and only goes where it says anyone may."""
    try: txt = page(f'https://{host}/robots.txt')
    except ur.HTTPError as e: return e.code == 404
    p = rp.RobotFileParser(); p.parse(txt.splitlines()); return p.can_fetch('student internship board', f'https://{host}{path}')
def sf(host):
    """SuccessFactors career sites (Under Armour, adidas...). Reads the same search and job pages a visitor sees."""
    if not allowed(host, '/search/') or not allowed(host, '/job/x/1/'): raise PermissionError('asks not to be read')
    out, seen = [], set()
    todo = [(q, 0) for q in ('intern', 'internship', f'{YEAR}+summer+intern')]
    while todo:
        q, start = todo.pop(0); h = page(f'https://{host}/search/?q={q}&locale=en_US&startrow={start}'); new = 0; here = set()
        for m in re.finditer(r'<a\b([^>]*\bjobTitle-link\b[^>]*)>(.*?)</a>', h, re.S):
            link = re.search(r'href="(/[^"]*?/(\d{5,})/?)"', m[1]); title = text(m[2])
            if link: here.add(link[2])
            if not link or link[2] in seen or not title: continue
            seen.add(link[2]); new += 1
            near = h[m.end():m.end() + 9000].split('job-tile job-id')[0].split('class="data-row"')[0]
            at = re.search(r'section-location-value"[^>]*>([^<]+)</div>', near) or re.search(r'class="jobLocation"[^>]*>\s*([^<]+)', near); loc = text(at[1]) if at else ''
            us = re.match(r'(.*?),?\s*\bUSA?\b', loc); loc = us[1].strip(' ,') + ', United States' if us else f'{loc} (not US)'      # "Jakarta, ID" is Indonesia, so only a place that says US counts
            url = f'https://{host}' + html.unescape(link[1])
            out.append((link[2], title, loc or 'United States?', url, lambda u=url: job(u), None))
        if new and here and start < 75: todo.append((q, start + len(here)))
    return out
def job(url):
    h = page(url); m = re.search(r'<[^>]*itemprop="description"[^>]*>(.*?)(?:<div[^>]*class="[^"]*(?:applylink|job-social|similar)|Learn more about our Benefits|</body>)', h, re.S) or re.search(r'class="jobdescription"[^>]*>(.*?)</body>', h, re.S)
    body = text(re.sub(r'<(script|style).*?</\1>', '', m[1], flags=re.S)) if m else ''
    if len(body) < 300: raise ValueError('no description')
    return body, '', ''
READ = {'gh': gh, 'lv': lv, 'ab': ab, 'sr': sr, 'sf': sf}

def money(a, b):
    if a < 15 / 2: return ''
    f = lambda v: f'${v:,.2f}'.replace('.00', '')
    unit = ' an hour' if b < 200 else ' a month' if 4000 <= a < 20000 else ' yearly rate' if a >= 20000 else ''
    return (f(a) if a == b else f'{f(a)} to {f(b)}') + unit if unit else ''
HOURLY = re.compile(r'\$\s?(\d{2,3}(?:\.\d{1,2})?)(?:\s?(?:-|–|—|to|and)\s?\$?\s?(\d{2,3}(?:\.\d{1,2})?))?\s?(?:USD)?\s?(?:/|per|an|a)\s?(?:hour|hr)\b', re.I)
def pay_in(body):
    m = HOURLY.search(body) or re.search(r'hourly (?:rate|wage|pay) (?:of|is|:)\s*(?:US|USD)?\s*\$\s?(\d{2,3}(?:\.\d{1,2})?)()', body, re.I)
    if not m: return labelled(body)
    a, b = float(m[1]), float(m[2] or m[1]); return money(min(a, b), max(a, b)) if 7 <= min(a, b) and max(a, b) <= 150 else ''
NUM = r'(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)(?![\d]|,\d)'
AMT = rf'(?:USD?\s*)?\$\s?{NUM}(?:\s?(?:USD)?\s?(?:-|\u2013|\u2014|to|and)\s?\$?\s?{NUM})?'
GAP = r'(?:(?!stipend|housing|reimburs|allowance|wellness|benefit|bonus|starts at|up to)[^$]){0,70}?'
LABEL = [(re.compile(p, re.I), lo, hi, unit) for p, lo, hi, unit in (
    (rf'\bhourly\b{GAP}{AMT}', 7, 150, ' an hour'), (rf'\bpay rate\b{GAP}{AMT}\s?(?:USD)?\s?hourly', 7, 150, ' an hour'),
    (rf'\bweekly\b{GAP}{AMT}', 300, 6000, ' a week'), (rf'\bmonthly (?:base |salary |pay |rate )+{GAP}{AMT}', 1500, 25000, ' a month'),
    (rf'\b(?:salary|pay)\b{GAP}{AMT}\s?(?:USD)?\s?(?:/\s?month|monthly|per month|a month)', 1500, 25000, ' a month'),
    (rf'\b(?:annual(?:ized)? base|base) (?:salary|pay)\b{GAP}{AMT}(?!\s?(?:USD)?\s?(?:/\s?|per |an? )?(?:month|hour|week))', 20000, 400000, ' yearly rate'))]
def labelled(body):
    """Pay named right next to a word that says what it is: "Hourly Rate: $33.00", "annual base salary is $90,000". Perks like a housing stipend never count."""
    for r, lo, hi, unit in LABEL:
        for m in r.finditer(body):
            v = [float(x.replace(',', '')) for x in m.groups() if x]; a, b = min(v), max(v)
            if not lo <= a <= b <= hi: continue
            f = lambda x: f'${x:,.2f}'.replace('.00', ''); s = (f(a) if a == b else f'{f(a)} to {f(b)}') + unit
            return s + ', paid only for the weeks you work' if unit == ' yearly rate' and re.match(r'.{0,60}prorated', body[m.end():m.end() + 90], re.I) else s
    return ''
UNPAID = re.compile(r'\bunpaid (intern|position|role|opportunity)|(internship|position|role) is unpaid|(course|college|academic) credit only', re.I)
def citizenship(b):
    """usc = citizens only, us = citizens and permanent residents, auth = needs work authorization, check = the posting does not say."""
    only = re.search(r"(must be|requires?|required to be|only)( currently)? (a |an )?(U\.?S\.?|United States) (citizen|national)|(U\.?S\.?|United States) citizenship (is |status is )?required|requires? (U\.?S\.?|United States) citizenship", b, re.I)
    if only and not re.search(r'permanent resident|green card|refugee|asylee|U\.?S\.? person', b, re.I): return 'usc'
    if only or re.search(r"(must be|requires?|required to be|only) (a |an )?(U\.?S\.?|United States) person|\bITAR\b|security clearance|export control", b, re.I): return 'us'
    if re.search(r"(authori[sz]ed|authori[sz]ation|eligib\w+) to work|work authori[sz]ation|sponsor(ship)?\b.{0,60}(visa|employment|immigration)|(visa|immigration|employment).{0,40}sponsor", b, re.I): return 'auth'
    return 'check'
GRAD = re.compile(r"(?:\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|Fall|Winter)[a-z]*\.?,?\s+(?:of\s+)?)?\b(20[2-4]\d)\b", re.I)
LATER = re.compile(r"\b20[2-4]\d\b\W{0,3}(?:or|and|&)\W+(?:later|after|beyond)|\b20[2-4]\d\b\W{0,3}onwards?|(?:\bafter|no earlier than|not before|later than|no sooner than)\W+(?:\w+\W+){0,2}20[2-4]\d", re.I)
def grads(t):
    """Class years named in a stretch of text. Finishing in September to December puts you with the next spring's class."""
    return sorted({int(m[2]) + ((m[1] or '')[:3].lower() in ('sep', 'oct', 'nov', 'dec', 'fal')) for m in GRAD.finditer(t)})
def years(title, b):
    """Graduation years named in the posting, turned into this school year's classes."""
    first = TODAY.year + (TODAY.month >= 7)                          # the spring this year's seniors graduate
    names = {first: 'sr', first + 1: 'jr', first + 2: 'so', first + 3: 'fr'}; got = set()
    for m in re.finditer(r'\bgraduat\w*\b(?!\W+(?:degrees?|programs?|students?|school|stud(?:y|ies)|level|position|role))|expected (degree|completion)|class of', b, re.I):
        if re.match(r'[^.;]{0,50}\b(?:not|n.t) (?:be )?eligible', b[m.end():m.end() + 80], re.I): continue   # "graduating in May 2027 are not eligible"
        near = re.split(r'\.\s+(?=[A-Z])', b[m.end():m.end() + 110])[0]; ys = grads(near)            # the dates come after the word; look before it only when none do
        if not ys: near = b[max(0, m.start() - 60):m.end()]; ys = grads(near)
        if len(ys) >= 2: ys = range(ys[0], ys[-1] + 1)
        elif ys and (LATER.search(near) or re.search(r'\bnot\W+$', b[max(0, m.start() - 6):m.start()], re.I) and re.match(r'\W+(before|prior to|until)\b', near, re.I)): ys = range(ys[0] + bool(re.search(r'\baug\w*\.? 20', near, re.I)), ys[0] + 4)  # "2027 or later", but not "starting right after graduation"
        got |= {names[y] for y in ys if y in names}
    for w, c in (('freshm', 'fr'), ('sophomore', 'so'), ('junior', 'jr'), ('senior', 'sr')):
        if re.search(rf'\b{w}', title, re.I) or re.search(rf'(current(ly)?|class standing|college|undergraduate)\W+(\w+\W+){{0,3}}{w}', b, re.I): got.add(c)
    for w, c in (('sophomore', 'fr'), ('junior', 'so'), ('senior', 'jr')):
        if re.search(rf'rising (college )?{w}', b, re.I): got.add(c)
    order = ['fr', 'so', 'jr', 'sr']; NAMES = {'sophomore': 1, 'junior': 2, 'senior': 3}
    m = re.search(r'\b(rising|entering) (?:college )?(sophomore|junior)s?(?: year| standing)? (?:and|or) (?:beyond|above|later|higher|older|up)\b', b, re.I)     # "Rising Sophomores and beyond" = this year's freshmen, sophomores and juniors
    if m: return order[NAMES[m[2].lower()] - 1:3]
    m = re.search(r'\bat least (?:an? )?(?:current )?(?:college )?(sophomore|junior)\b', b, re.I) or re.search(r'\b(sophomore|junior)s?(?: year| standing)? (?:and|or) (?:above|higher|older|beyond)\b', b, re.I)
    if m: return order[NAMES[m[1].lower()]:]
    return [] if got == {'sr'} else [y for y in ('fr', 'so', 'jr', 'sr') if y in got]   # a lone 'senior' is usually a misread, and hiding a role from juniors is the worse mistake
MONTHS = 'January|February|March|April|May|June|July|August|September|October|November|December'
DUE = re.compile(rf"(?:deadline|apply by|appl(?:y|ications?)[^.]{{0,60}}(?:close|due|until|through|by)|(?:posting|position|job|requisition|window)[^.]{{0,40}}(?:close[sd]?|until|through))[^.]{{0,60}}?\b({MONTHS}|{'|'.join(m[:3] for m in MONTHS.split('|'))})\.? (\d{{1,2}})(?:st|nd|rd|th)?(?:,? (20\d\d))?", re.I)
def due(b):
    """The closing date, when the posting states one."""
    m = DUE.search(b)
    if not m: return None
    mon = [x[:3].lower() for x in MONTHS.split('|')].index(m[1][:3].lower()) + 1
    try: d = dt.date(int(m[3] or TODAY.year), mon, int(m[2]))
    except ValueError: return None
    if not m[3] and (TODAY - d).days > 120: d = d.replace(year=d.year + 1)
    return d if abs((d - TODAY).days) < 300 else None
def season_ok(t):
    ys = [int(y) for y in re.findall(r'\b(20\d\d)\b', t)]
    if ys and max(ys) < YEAR: return False
    if re.search(r'\b(winter|spring)\b', t, re.I) and not re.search(r'summer|fall|semester', t, re.I): return False    # these have started or are about to
    return True
def in_us(p):
    if '(not US)' in p or re.match(r'\s*(CA-Ontario|CA-Quebec|CA-British|[A-Z]{2}-)', p) and not re.match(r'\s*US-', p): return False
    good = bool(US.search(p) or US_CODE.search(p)); return good and not (FOREIGN.search(p) and not re.search(r'United States|\bUSA?\b', p) and not US_CODE.search(p))
KNOWN = re.compile(r'San Francisco|New York|Boston|Seattle|Chicago|Los Angeles|Atlanta|Austin|Remote', re.I)
def spot(x):
    """One location written the way people say it, or '' when the employer only gives a building name."""
    x = re.sub(r'\b(United States of America|United States|USA|US)\b', '', x).replace('(HQ)', ''); x = re.sub(r'^\s*hybrid\s*-\s*', '', x, flags=re.I)
    if re.match(r'\s*San Francisco, New York\b', x): return 'San Francisco; New York'
    bits = [b.strip() for b in re.split(r'\s*[,>:]\s*|\s*-\s*(?=[A-Z])', x) if b.strip(' -,.')]
    if re.search(r'remote|telework', x, re.I) and len(bits) < 3 and not re.search(STATES, x): return 'remote (US)'
    states = [i for i, b in enumerate(bits) if re.fullmatch(STATES, b) or b in CODES]
    at = states[-1] if len(states) > 1 and bits[0] in ('New York', 'Washington') else states[0] if states else -1; state = bits[at] if states else ''   # New York, NY and Washington, DC name a state twice
    city = next((b for i, b in enumerate(bits) if i != at and not re.search(r'\d|plant|office|center\b|corporate|hybrid|opco|all locations', b, re.I)), '')
    city = re.sub(r'^State of .*', '', city)
    if city.isupper(): city = city.title()
    if state and city: return f'{city}, {state}'
    return state or (city if KNOWN.fullmatch(city) else '')
def place(p):
    parts = list(dict.fromkeys(s for s in (spot(tidy(x)) for x in re.split(r'[;•|]| {2,}', p) if not FOREIGN.search(x)) if s))
    return f' in {"; ".join(parts[:2])}' + (f' and {len(parts) - 2} more' if len(parts) > 2 else '') if parts else ''
def fields(title, home):
    got = [k for k, r in FIELDS if r.search(title)]
    if home not in got and (home == 'sport' or home in ('hospitality', 'ag') and 'tech' not in got): got.insert(0, home)   # these employers count for their major whatever the job
    if home == 'media' and got == ['law']: got = ['media']                             # an investigative reporter is not a law job
    if re.search(r'mergers|acquisitions', title, re.I) and 'business' not in got: got = ['business']
    if 'arts' in got and re.search(r'circuit|asic|hardware|signal|vlsi|verification|mechanical|dft|construction|design engineer', title, re.I): got[got.index('arts')] = 'engineering'; got = list(dict.fromkeys(got))
    if re.search('software', title, re.I) and 'engineering' in got and not re.search('embedded|hardware|firmware', title, re.I): got.remove('engineering')
    return (got or [home])[:4]

THIN = {'sport', 'hospitality', 'education', 'arts', 'law', 'health', 'ag'}       # majors with the fewest listings go first
def stale(posted, words):
    """True when a posting went up over a year ago and never names the summer students are applying for."""
    try: age = (TODAY - dt.date.fromisoformat(str(posted)[:10])).days
    except ValueError: return False                                   # no date given: nothing to judge by
    return age > OLD_DAYS and not re.search(rf'\b({YEAR}|{YEAR + 1})\b', words)
def one(src):
    kind, addr, name, home = src
    try: rows = READ[kind](addr)
    except Exception as e: return src, None, f'{type(e).__name__} {str(e)[:60]}'
    picks, seen = [], set()
    for i, title, loc, link, full, posted in rows:
        title = tidy(title); key = re.sub(r'\W+', ' ', re.sub(r'\([^)]*\)|\b20\d\d\b', '', title)).strip().lower()
        if not STUDENT.search(title) or SKIP.search(title) or FOREIGN.search(title) or not season_ok(title) or key in seen: continue
        if not in_us(loc): continue
        seen.add(key); picks.append((i, title, loc, link, full, posted))
    # Named for the coming summer first, then spread across majors so one kind of job can't fill the list.
    picks.sort(key=lambda p: (str(YEAR) not in p[1], not THIN & set(fields(p[1], home)), p[1])); out, count = [], {}
    for i, title, loc, link, full, posted in picks[:70]:
        if len(out) >= PER_EMPLOYER: break
        fs = fields(title, home); lead = fs[1] if len(fs) > 1 and fs[0] == home else fs[0]
        if count.get(lead, 0) >= 9: continue
        try: body, pay, better = full()
        except Exception: continue
        loc = better or loc
        if not in_us(loc) or GRADONLY.search(body) or (('law' in fs or 'legal' in title.lower()) and LAWSCHOOL.search(body)): continue
        if not re.match(r'^https://[^\s"<>]+$', link): continue
        jid = re.sub(r'[^a-z0-9]+', '-', f'job-{addr.split(":")[0]}-{i}'.lower()).strip('-')[:60]
        if jid not in OK_OLD and stale(posted, f'{title} {body}'): HELD.append(f'{jid}  posted {posted[:10]}  {name}: {title}  {link}'); continue
        end = due(body)
        if end and end < TODAY: continue
        ys = years(title, body); count[lead] = count.get(lead, 0) + 1
        out.append({'id': jid, 'name': (title if name.lower() in title.lower() else f'{name}: {title}')[:160], 'type': 'Internship',
                    'fields': fs, 'years': ys or ['fr', 'so', 'jr', 'sr'], 'dates': [{'d': str(end), 'k': 'close'}] if end else [], 'roll': '' if end else 'Open now', 'pay': pay or pay_in(body) or ('Unpaid' if UNPAID.search(body) else 'See listing'), 'what': f'Student role at {name}{place(loc)}.',
                    'cit': citizenship(body), 'gpa': (re.search(r'(?:GPA|grade point average)\D{0,40}([23]\.\d{1,2})', body, re.I) or re.search(r'([23]\.\d{1,2})\+?\s*(?:cumulative )?GPA', body, re.I) or ['', ''])[1],
                    'need': [], 'note': 'It can close early, so apply soon.' if end else 'No closing date is posted, so it can close any day.', 'anyYear': not ys, 'src': 'official', 'hbcu': 0, 'url': link,
                    'checked': str(TODAY), 'feed': src[0] + ':' + addr})
    return src, out, len(rows)

# Paid summer research: every "REU Site" the National Science Foundation is funding through this summer, from its public award list (api.nsf.gov).
REU_F = [('health', r'health|medic|cancer|neuro|biomed|injury|disease|clinic|rehab'), ('engineering', r'engineer|material|robot|manufactur|energy|nano|sensor|aero|infrastructure|transport|photonic|semicond'),
         ('tech', r'comput|cyber|data|software|\bAI\b|machine learning|artificial|security|internet|quantum'), ('ag', r'plant|agri|soil|food|ecolog|environment|water|marine|climat|conserv|forest|animal'), ('education', r'educat|teach|learning scien'), ('law', r'policy|social|community|justice|politic')]
def state_name(s):
    s = re.sub(r'\s+', ' ', s).strip(); s = re.sub(r'( Research)? (Foundation|Corporation|Foundation,? Inc\.?|Inc\.?|Research Corporation)$', '', re.sub(r',? Inc\.?$', '', s)); return s.title() if s.isupper() else s
def reu():
    q = lambda o: req('https://api.nsf.gov/services/v1/awards.json?keyword=%22REU+Site%22&printFields=id,title,awardeeName,perfLocation,awardeeStateCode,awardeeCity,startDate,expDate,abstractText&expDateStart=08%2F01%2F' + f'{YEAR}&rpp=100&offset={o}')['response'].get('award') or []
    with cf.ThreadPoolExecutor(4) as p: rows = [r for page in p.map(q, range(0, 1000, 100)) for r in page]
    out, seen = [], set()
    for r in rows:
        m = re.match(r'\s*(?:Collaborative Research:\s*)?REU Site\s*[:\-]\s*(.+)', r['title'], re.I | re.S); body = text(r.get('abstractText'))
        if not m or 'summer' not in body.lower() or r.get('awardeeStateCode') not in CODES: continue
        mon, _, yr = r['startDate'].split('/')
        if (int(yr), int(mon)) > (YEAR, 6): continue
        name = tidy(m[1]); name = name.title() if name.isupper() else name; who = state_name(r.get('perfLocation') or r['awardeeName']); key = re.sub(r'\W+', '', name).lower()[:60]
        if key in seen: continue
        seen.add(key); wk = re.search(r'\b(\d{1,2}|six|seven|eight|nine|ten|eleven|twelve)[ -]weeks?\b', body, re.I)
        out.append({'id': 'job-nsf-' + str(r['id']), 'name': f'{who}: {name}'[:160], 'type': 'Research', 'fields': (['science'] + [k for k, p in REU_F if re.search(p, name, re.I)])[:4], 'years': ['fr', 'so', 'jr'], 'dates': [],
            'roll': 'Dates vary. Check now', 'pay': 'Paid. The program sets the stipend', 'what': f'Paid summer research{f" for {wk[1].lower()} weeks" if wk else ""} in {r["awardeeCity"].title()}, {r["awardeeStateCode"]}. It takes students from other colleges.', 'cit': 'us', 'gpa': '', 'need': [],
            'note': 'The National Science Foundation funds this. Search the program name to find its own page and date. Many take applications at etap.nsf.gov, and many close in winter.', 'anyYear': False, 'src': 'official', 'hbcu': 0,
            'url': f'https://www.nsf.gov/awardsearch/show-award?AWD_ID={r["id"]}', 'checked': str(TODAY), 'feed': 'nsf:reu'})
    if len(out) < 50: raise ValueError(f'only {len(out)} research sites came back')
    return out if TODAY.month < 5 or TODAY.month > 9 else []          # nobody can apply for this summer any more

def main(path):
    old = json.load(open(path)) if os.path.exists(path) else []; was = {o['id']: o for o in old}; new, bad = [], []
    with cf.ThreadPoolExecutor(12) as p: done = list(p.map(one, SOURCES))
    for src, out, info in done:
        f = src[0] + ':' + src[1]
        if out is None:
            bad.append(f'{src[2]}: {info}'); new += [o for o in old if o.get('feed') == f and (TODAY - dt.date.fromisoformat(o['checked'])).days <= KEEP_DAYS]
        else: new += out
    try: new += reu()
    except Exception as e: bad.append(f'NSF research: {str(e)[:60]}'); new += [o for o in old if o.get('feed') == 'nsf:reu' and (TODAY - dt.date.fromisoformat(o['checked'])).days <= KEEP_DAYS]
    # Workday employers (Nike, FOX, Target...) block automated reading, so they are not in SOURCES. What was read before that stays up for KEEP_DAYS, then drops off.
    new += [o for o in old if o.get('feed', '').startswith('wd:') and (TODAY - dt.date.fromisoformat(o['checked'])).days <= KEEP_DAYS]
    if len(bad) > len(SOURCES) / 2: sys.exit(f'Too many feeds failed ({len(bad)}). Nothing changed.')
    new = list({o['id']: o for o in new}.values())
    for o in new: o['added'] = was.get(o['id'], {}).get('added', str(TODAY))
    new.sort(key=lambda o: (o['added'], o['id']), reverse=True); json.dump(new, open(path, 'w'), ensure_ascii=False, indent=0)
    ids = {o['id'] for o in new}; print(f'{len(new)} open roles, {len(ids - was.keys())} new, {len(was.keys() - ids)} closed, {len(bad)} feeds quiet'); [print('  quiet:', b) for b in bad]
    if HELD: print(f'{len(HELD)} old postings held back. Open each one, and add its id to OK_OLD if it is really hiring:'); [print('  held:', h) for h in sorted(HELD)]
if __name__ == '__main__': main(sys.argv[1] if len(sys.argv) > 1 else 'data/openings.json')
