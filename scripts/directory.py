"""Build the Hangtime snapshot. Run from repository root with Python 3."""

import csv
import json
import math
import re
import subprocess
import sys
import zipfile
from collections import Counter, defaultdict
from pathlib import Path

cache = Path(sys.argv[1])
cache.mkdir(exist_ok=True, parents=True)


def download(file, url, query=None):
    if not (cache / file).exists():
        cmd = [
            "curl",
            "-fsSL",
            "--max-time",
            "200",
            "-A",
            "HangtimeDirectoryCheck/1.0",
            url,
            "-o",
            str(cache / file),
        ]
        if query:
            cmd.extend(["--data-urlencode", "data=" + query])
        subprocess.run(cmd, check=True)
    return cache / file


def osm(key, query):
    data = json.loads(
        download(
            key + ".json", "https://overpass-api.de/api/interpreter", query
        ).read_text()
    )
    assert "remark" not in data, data.get("remark")
    return data["elements"]


world = osm(
    "gyms",
    '[out:json][timeout:160];(nwr["sport"~"climbing|bouldering"]["leisure"~"sports_centre|sports_hall|fitness_centre"]["name"];nwr["sport"~"climbing|bouldering"]["indoor"="yes"]["name"];nwr["climbing"="gym"]["name"];nwr["sport"~"climbing|bouldering"]["building"]["name"];);out center tags;',
)
extra = osm(
    "moreau",
    '[out:json][timeout:85];area["ISO3166-1"="AU"]["admin_level"="2"]->.au;nwr["name"~"Bouldering|Urban Climb|Wall Walkers|9 Degrees|Climbing Gym|Boulder Lab|Climb Fit|Frog Climber|Crank Indoor|BlocHaus|Pulse Climbing|Beyond Bouldering|Northside Boulders",i](area.au);out center tags;',
)
bris = osm(
    "bris",
    '[out:json][timeout:60];(nwr["addr:street"~"Kessels Road|Jones Road"]["addr:housenumber"~"^(537|6)$"](-27.61,153.04,-27.44,153.25);nwr["name"~"Wall Walkers|CRANK|Crank|Frog Climber|Climb|Boulder",i](-27.65,152.89,-27.32,153.25););out center tags;',
)
extra += osm(
    "extras",
    '[out:json][timeout:60];area["ISO3166-1"="AU"]["admin_level"="2"]->.au;(nwr["name"~"Rock It Climbing|Rock It Hobart|Rock It Bouldering|Portside Boulders|Northern Rocks|Northside Boulders|Venture Climb|Vortex Climbing|Alien Bloc|Boulder Co|Skywood|Stomping Ground Bould|Boulder Project|Freestone Climb|Hardrock Climbing|The Climbing Centre|Sydney Indoor Climbing|The Boulder Project|South Bloc|Boulder State|Boulderhaus|Bouldering Project|Climb Oz|Climb ICP|Indoor Climb South Coast|Dynomite|Western Sydney Bouldering",i](area.au);nwr["addr:street"="Bathurst Street"]["addr:housenumber"="54"](-42.91,147.30,-42.85,147.36););out center tags;',
)
au = {int(i): row for i, *row in csv.reader(open("scripts/au.tsv"), delimiter="\t")}
base = "https://download.geonames.org/export/dump/"
countries = {
    r[0]: r[4]
    for r in csv.reader(
        open(download("countryInfo.txt", base + "countryInfo.txt")), delimiter="\t"
    )
    if r and not r[0].startswith("#")
}
cities = defaultdict(list)
with zipfile.ZipFile(download("cities1000.zip", base + "cities1000.zip")).open(
    "cities1000.txt"
) as f:
    for line in f:
        r = line.decode().split("\t")
        y, x = float(r[4]), float(r[5])
        cities[math.floor(y), math.floor(x)].append(
            (y, x, r[1], r[2], r[8], int(r[14]))
        )


def nearby(y, x):
    c = math.cos(math.radians(y))
    candidates = [
        (((a - y) ** 2 + ((b - x) * c) ** 2) ** 0.5 * 111, n, latin, cc, pop)
        for i in range(math.floor(y) - 1, math.floor(y) + 2)
        for j in range(math.floor(x) - 2, math.floor(x) + 3)
        for a, b, n, latin, cc, pop in cities[i, j]
    ]
    return sorted(candidates)


# Duplicate halls, adventure activities, obsolete listings and outdoor sites
skip = {
    8899615378,
    8869037434,
    11477339198,
    9470328791,
    2365234204,
    4028264370,
    5624657599,
    5910645996,
    6884051922,
    8808668962,
    9294815670,
    9824058770,
    9886391951,
    9894131822,
    10786050908,
    11052120803,
    11585570341,
    11609706038,
    11993277572,
    12466896472,
    14197287054,
    48440185,
    48789464,
    48987462,
    58060472,
    246546147,
    477061298,
    477061305,
    1007540511,
    1011385480,
    1112595727,
    1241106671,
    1465430429,
    1478574563,
    3393618934,
}
regular_hours = {
    **dict.fromkeys(
        [3791238419, 4501451889, 416813521], "Mon–Fri 6am–10pm · Sat–Sun 8am–8pm"
    ),
    11908889369: "Daily 9am–10pm",
    9886721510: "Mon, Tue, Thu 9am–10pm · Wed, Fri 6am–10pm · Sat–Sun 8am–10pm",
    32228289: "Mon–Fri 9am–9:30pm · Sat 8am–8pm · Sun 9am–6pm",
    513383538: "Mon–Fri 10am–9pm · Sat–Sun 10am–6pm",
    4525732904: "24/7 for eligible members · Check staffed hours before your first visit",
}
gyms = []
for e in {
    (e["type"], e["id"]): e
    for e in world
    + [e for e in extra + bris if e["id"] in au or e["id"] == 13665988201]
}.values():
    i = e["id"]
    t = e["tags"]
    p = e.get("center", e)
    y, x = p["lat"], p["lon"]
    name = t.get("name", "").strip()
    sports = t.get("sport", "").split(";")
    if i in skip:
        continue
    if i not in au and i != 13665988201:
        if (
            not {"climbing", "bouldering"}.intersection(sports)
            and t.get("climbing") != "gym"
        ):
            continue
        if (
            t.get("indoor") == "no"
            or t.get("access") == "private"
            or t.get("leisure") in ("playground", "high_ropes_course")
        ):
            continue
        if t.get("outdoor") == "yes" and t.get("indoor") != "yes":
            continue
        if re.search(
            r"kletterwald|kletterpark|hochseil|accrobranche|adventure park|ropes course|treetop|via ferrata|zipline|outdoor climbing|abseil|waldseil|forest adventure|klettergarten",
            name,
            re.IGNORECASE,
        ):
            continue
        if (
            t.get("leisure") not in ("fitness_centre", "sports_centre", "sports_hall")
            and t.get("indoor") != "yes"
            and t.get("climbing") != "gym"
            and not re.search(
                "boulder|climb|kletterhalle|escalade", name, re.IGNORECASE
            )
        ):
            continue
        # Missing indoor evidence is especially common for outdoor crags.
        if (
            t.get("natural")
            or t.get("climbing") in ("crag", "area", "route")
            or t.get("climbing:rock")
        ):
            continue
        if re.search(
            r"falesia|falésia|falaise|climbing sector|klettersteig|climbing tower|kletterturm|climbing rock|seilpark|tree adventure|accropark|site d.escalade|high ropes|outdoor adventure|parco avventura|escalada en roca|adventure valley|zip line",
            name,
            re.IGNORECASE,
        ):
            continue
        if (
            t.get("indoor") != "yes"
            and not any(
                k in t
                for k in [
                    "addr:street",
                    "building",
                    "opening_hours",
                    "website",
                    "contact:website",
                    "phone",
                    "contact:phone",
                ]
            )
            and not re.search(
                r"boulder|climbing gym|climbing cent|kletterhalle|kletterzentrum|escalade indoor|climbing club|climbing wall|rocódromo|攀岩馆|クライミング|볼더링|클라이밍",
                name,
                re.IGNORECASE,
            )
            and i not in (12922574471, 14317411442, 1594556567, 1153115325)
        ):
            continue
    if not name and i not in au:
        continue
    close = nearby(y, x)
    if not close:
        continue
    d, city, latin, cc, _ = close[0]
    cc = t.get("addr:country", cc).upper()
    if cc not in countries:
        cc = close[0][3]
    country = countries.get(cc, cc)
    metro = next(
        (v[2] for v in close if v[0] < 32 and v[3] == cc and v[4] >= 250000), ""
    )
    loc = ", ".join(
        dict.fromkeys(
            filter(
                None,
                [t.get("addr:suburb"), t.get("addr:city") or city, t.get("addr:state")],
            )
        )
    )
    site = t.get("website") or t.get("contact:website", "")
    features = []
    if i in au:
        name, loc, domain, *tags = au[i]
        site = "https://" + domain
        features = tags[0].split() if tags else []
    if (
        t.get("climbing:boulder") == "yes"
        or "bouldering" in sports
        or "boulder" in name.lower()
    ):
        features.append("boulder")
    if t.get("climbing:toprope") == "yes" or t.get("climbing:sport") == "yes":
        features.append("ropes")
    for key, label in [
        ("service:climbing_shoes:rental", "shoes"),
        ("shower", "showers"),
        ("cafe", "cafe"),
        ("lockers", "lockers"),
        ("sauna", "sauna"),
    ]:
        if t.get(key) == "yes":
            features.append(label)
    if "yoga" in sports:
        features.append("yoga")
    if not re.match(r"^https?://[a-z0-9.-]+\.[a-z]{2,}(/|$)", site, re.IGNORECASE):
        site = ""
    address = " ".join(filter(None, [t.get("addr:housenumber"), t.get("addr:street")]))
    if i == 4525732904:
        address = "Unit 10, 6 Jones Road"
    if i == 32228289:
        address = "Rear warehouse, 537 Kessels Road"
    if i == 11908889369:
        address = "Unit 3, 500 Lytton Road"
    if i == 9886721510:
        address = "72 Pickering Street"
    if i == 4501451889:
        address = "5 Morse Street"
    if i == 416813521:
        address = "17 Roy Street"
    if i == 3791238419:
        address = "2/220 Montague Road"
    alt = " ".join(
        dict.fromkeys(
            v
            for v in [latin, metro, t.get("name:en"), cc]
            if v and v not in loc and v != name
        )
    )
    if cc == "AU" and i not in au:
        for cy, cx, label in [
            (-33.87, 151.2, "Sydney NSW"),
            (-37.81, 144.96, "Melbourne VIC"),
            (-34.93, 138.6, "Adelaide SA"),
            (-16.92, 145.77, "Cairns QLD"),
        ]:
            if abs(y - cy) + abs(x - cx) < 0.7:
                loc += ", " + label
    if i == 12922574471:
        loc = "Cootamundra NSW"
    if i == 14317411442:
        loc = "Manunda, Cairns QLD"
        features.append("boulder")
    if i == 1594556567:
        loc = "Footscray, Melbourne VIC"
    if i == 1153115325:
        loc = "Lavington, Albury NSW"
    if cc == "AU":
        alt += " " + (
            {
                "QLD": "Queensland",
                "NSW": "New South Wales",
                "VIC": "Victoria",
                "WA": "Western Australia",
                "TAS": "Tasmania",
                "SA": "South Australia",
                "NT": "Northern Territory",
                "ACT": "Australian Capital Territory",
            }.get(loc.split()[-1], "")
        )
    if i in au and loc.endswith("QLD"):
        alt = "AU Queensland"
    for cy, cx, label in [
        (35.68, 139.69, "Tokyo 東京"),
        (40.71, -74.01, "New York NYC"),
        (51.5, -0.12, "London"),
        (48.86, 2.35, "Paris"),
        (34.05, -118.24, "Los Angeles"),
        (37.56, 126.98, "Seoul 서울"),
    ]:
        if (y - cy) ** 2 + ((x - cx) * math.cos(math.radians(y))) ** 2 < 0.065:
            alt += " " + label
    gym = dict(
        id=e["type"][0] + str(i),
        name=name,
        location=loc + ", " + country,
        country=country,
        lat=round(y, 6),
        lon=round(x, 6),
        facilities=sorted(set(features)),
        website=site,
        alt=alt,
        address=address,
        hours=regular_hours.get(i, t.get("opening_hours", "") if i not in au else ""),
        checked=i in au,
        approx=i in (4525732904, 32228289),
    )
    gyms.append(
        {k: v for k, v in gym.items() if v or k in ("lat", "lon", "facilities")}
    )
gyms.sort(key=lambda g: (not g.get("checked"), -len(g)))
unique = defaultdict(list)
for g in gyms:
    group = unique[re.sub(r"\W", "", g["name"].lower())]
    if not any(
        abs(h["lat"] - g["lat"]) < 0.001 and abs(h["lon"] - g["lon"]) < 0.001
        for h in group
    ):
        group.append(g)
out = [g for group in unique.values() for g in group]
assert len(out) > 3000 and sum(bool(g.get("checked")) for g in out) == len(au)
out.sort(key=lambda g: g["id"])
Path("public/gyms.json").write_text(
    "[\n"
    + ",\n".join(json.dumps(g, ensure_ascii=False, separators=(",", ":")) for g in out)
    + "\n]\n"
)
print(
    len(out),
    len(set(g["country"] for g in out)),
    len(au),
    Counter(f for g in out for f in g["facilities"]),
)
for g in out:
    if g["country"] == "Australia" and not g.get("checked"):
        print(g["name"], g["location"])
