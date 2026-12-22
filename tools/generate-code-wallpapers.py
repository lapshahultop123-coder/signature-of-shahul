#!/usr/bin/env python3
"""Create ten original, deterministic vector wallpapers and encode them as WebP.

Requires Python 3 and FFmpeg built with SVG input and libwebp support.
Run from the repository root: python tools/generate-code-wallpapers.py
"""

from __future__ import annotations

import json
import random
import re
import shutil
import subprocess
import tempfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "downloads" / "wallpapers" / "desktop"
WIDTH, HEIGHT = 2560, 1440

SCENES = [
    {
        "title": "Prism Harbor", "slug": "prism-harbor", "category": "Abstract",
        "tags": ["Glass", "Ocean"], "kind": "harbor",
        "description": "Layered translucent glass ribbons sweep above a deep indigo sea at a soft rose-gold horizon.",
        "sky": ("#07132f", "#40346e", "#e7a48a"), "land": "#122449", "accent": "#a5d9f4", "glow": "#ffc69d",
    },
    {
        "title": "Moon Garden", "slug": "moon-garden", "category": "Nature",
        "tags": ["Night", "Garden"], "kind": "garden",
        "description": "A quiet moonlit garden glows with luminous flowers, sculpted pines, and a still reflecting pool.",
        "sky": ("#061326", "#17354a", "#53627a"), "land": "#0d2630", "accent": "#9ef4da", "glow": "#e5e7ff",
    },
    {
        "title": "Sunfire Dunes", "slug": "sunfire-dunes", "category": "Travel",
        "tags": ["Desert", "Sunset"], "kind": "dunes",
        "description": "Copper dunes roll toward a blazing sunset, crossed by a lone explorer beneath a vast open sky.",
        "sky": ("#351943", "#b74742", "#ffbf69"), "land": "#a84832", "accent": "#ffdc91", "glow": "#fff1b5",
    },
    {
        "title": "Arcadia Above the Clouds", "slug": "arcadia-above-the-clouds", "category": "Architecture",
        "tags": ["Fantasy", "Sky City"], "kind": "arcadia",
        "description": "A delicate city of warm-lit towers rests on floating islands above a sea of blue and lilac clouds.",
        "sky": ("#142853", "#5688ac", "#e4b8b1"), "land": "#2d536d", "accent": "#d3f3ef", "glow": "#ffd6a1",
    },
    {
        "title": "Aurora Shard Valley", "slug": "aurora-shard-valley", "category": "Nature",
        "tags": ["Aurora", "Mountains"], "kind": "aurora",
        "description": "Sculptural ice peaks mirror flowing ribbons of emerald aurora beneath a clear polar night.",
        "sky": ("#030d24", "#123b58", "#19546a"), "land": "#132b46", "accent": "#50f2c5", "glow": "#8afbe3",
    },
    {
        "title": "Biolume Cascade", "slug": "biolume-cascade", "category": "Nature",
        "tags": ["Forest", "Waterfall"], "kind": "cascade",
        "description": "A hidden forest waterfall spills through glowing blue mushrooms and emerald moss after dark.",
        "sky": ("#031321", "#07516a", "#087a78"), "land": "#092b2a", "accent": "#42d9ed", "glow": "#a2ff85",
    },
    {
        "title": "Rainlight Atrium", "slug": "rainlight-atrium", "category": "Architecture",
        "tags": ["Glass", "Botanical"], "kind": "atrium",
        "description": "A monumental glass conservatory shelters a fern garden beside a rain-polished reflecting pool.",
        "sky": ("#030813", "#101b3d", "#33234e"), "land": "#10162d", "accent": "#49c8ff", "glow": "#ffb985",
    },
    {
        "title": "Velvet Nebula Gardens", "slug": "velvet-nebula-gardens", "category": "Space",
        "tags": ["Nebula", "Botanical"], "kind": "nebula",
        "description": "A glass botanical sanctuary floats among violet nebula clouds and quiet pinpoints of starlight.",
        "sky": ("#100d32", "#50356d", "#b05b91"), "land": "#242042", "accent": "#b5f1d2", "glow": "#ffc7dc",
    },
    {
        "title": "Glass Tide", "slug": "glass-tide", "category": "Abstract",
        "tags": ["Ocean", "Minimal"], "kind": "tide",
        "description": "Satin-blue and pale-gold glass waves overlap in a calm, luminous abstract seascape.",
        "sky": ("#06112e", "#233d72", "#b68cab"), "land": "#101c3c", "accent": "#a6dcff", "glow": "#ffe1b9",
    },
    {
        "title": "Cinderworld Basin", "slug": "cinderworld-basin", "category": "Nature",
        "tags": ["Volcanic", "Geothermal"], "kind": "cinder",
        "description": "A quiet volcanic basin is traced by glowing lava seams beneath a smoky rust-red dusk.",
        "sky": ("#100d20", "#522837", "#bd593b"), "land": "#251a25", "accent": "#ff704b", "glow": "#ffc06a",
    },
]
RETIRED_SLUGS = {"obsidian-orbit", "cinderworld-passage"}


def esc(value: str) -> str:
    return value.replace("&", "&amp;").replace('"', "&quot;")


def scene_svg(scene: dict, seed: int) -> str:
    rng = random.Random(seed)
    top, middle, horizon = scene["sky"]
    accent, glow, land = scene["accent"], scene["glow"], scene["land"]
    parts = [f'''<svg xmlns="http://www.w3.org/2000/svg" width="{WIDTH}" height="{HEIGHT}" viewBox="0 0 {WIDTH} {HEIGHT}">
<defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="{top}"/><stop offset=".64" stop-color="{middle}"/><stop offset="1" stop-color="{horizon}"/></linearGradient>
 <linearGradient id="metal" x2="0" y2="1"><stop stop-color="#e7f0f2"/><stop offset=".35" stop-color="{accent}"/><stop offset=".68" stop-color="#243552"/><stop offset="1" stop-color="#090d1a"/></linearGradient>
 <linearGradient id="ground" x2="0" y2="1"><stop stop-color="{land}"/><stop offset="1" stop-color="#070d18"/></linearGradient>
 <linearGradient id="ribbon" x2="1" y2=".5"><stop stop-color="{accent}" stop-opacity=".08"/><stop offset=".42" stop-color="{glow}" stop-opacity=".8"/><stop offset=".7" stop-color="{accent}" stop-opacity=".35"/><stop offset="1" stop-color="#ffffff" stop-opacity=".06"/></linearGradient>
 <radialGradient id="planet"><stop stop-color="#fff4d8"/><stop offset=".62" stop-color="{glow}"/><stop offset="1" stop-color="{middle}"/></radialGradient>
 <radialGradient id="halo"><stop stop-color="{glow}" stop-opacity=".7"/><stop offset="1" stop-color="{glow}" stop-opacity="0"/></radialGradient>
 <filter id="blur"><feGaussianBlur stdDeviation="38"/></filter>
 <filter id="soft"><feGaussianBlur stdDeviation="12"/></filter>
 <clipPath id="planetClip"><circle cx="0" cy="0" r="1"/></clipPath>
</defs>
<rect width="2560" height="1440" fill="url(#sky)"/>
<ellipse cx="{rng.randint(300, 2260)}" cy="{rng.randint(170, 600)}" rx="420" ry="220" fill="url(#halo)" opacity=".44" filter="url(#blur)"/>
''']

    kind = scene["kind"]
    # Starfields are reserved for night scenes; daytime and abstract work stays clean.
    if kind in ("garden", "aurora", "cascade", "nebula"):
        for _ in range(155 if kind != "cascade" else 52):
            x, y = rng.randrange(WIDTH), rng.randrange(25, 900)
            radius = rng.choice((1.2, 1.5, 2, 2.8))
            opacity = rng.uniform(.28, .9)
            parts.append(f'<circle cx="{x}" cy="{y}" r="{radius:.1f}" fill="#f5f6ff" opacity="{opacity:.2f}"/>')

    if kind in ("garden", "aurora", "nebula"):
        px, py, pr = (1930, 350, 210) if kind == "orbit" else (1980, 310, 175)
        parts.extend([
            f'<circle cx="{px}" cy="{py}" r="{pr * 1.85}" fill="url(#halo)" opacity=".55"/>',
            f'<circle cx="{px}" cy="{py}" r="{pr}" fill="url(#planet)"/>',
            f'<path d="M {px-pr*1.8} {py+pr*.3} Q {px} {py-pr*.6} {px+pr*1.8} {py+pr*.15}" fill="none" stroke="{accent}" stroke-opacity=".42" stroke-width="7"/>',
        ])

    if kind == "aurora":
        for n in range(5):
            x = 360 + n * 410
            shift = n * 38
            parts.append(f'<path d="M {x} 0 C {x-180} 220 {x+200} 360 {x-30} 610 Q {x-140} 760 {x+60} 850" fill="none" stroke="{accent}" stroke-width="88" stroke-opacity=".16" filter="url(#soft)"/>')
            parts.append(f'<path d="M {x} 0 C {x-180} 220 {x+200} 360 {x-30} 610 Q {x-140} 760 {x+60} 850" fill="none" stroke="{accent if n % 2 == 0 else glow}" stroke-width="13" stroke-opacity=".36"/>')
        parts.extend([
            '<path d="M0 970 L250 680 410 815 740 510 990 815 1290 560 1530 850 1830 575 2110 835 2390 620 2560 790 V1440H0Z" fill="#102746"/>',
            '<path d="M0 1110 L300 810 480 950 740 650 980 930 1290 715 1540 970 1830 720 2140 955 2420 770 2560 900 V1440H0Z" fill="#183c55"/>',
            '<path d="M0 1072L300 810l180 140 260-300 112 137-117 36-88 98-88-42-90 105-92-17-82 120ZM1150 814l140-99 123 126 114-121 143 235-110-44-98 32-88-71-106 42Z" fill="#c8eeef" fill-opacity=".78"/>',
            '<path d="M0 1180 Q620 1100 1240 1185 T2560 1155 V1440H0Z" fill="#0a253e"/>',
        ])
        for i in range(11):
            y = 1210 + i * 19
            x = 960 + rng.randrange(-220, 220)
            parts.append(f'<path d="M{x} {y}q260 -10 570 0" stroke="{accent}" stroke-opacity="{.08+i*.008:.2f}" stroke-width="5"/>')

    if kind in ("harbor", "tide"):
        parts.append('<path d="M0 820 Q 430 730 840 835 T 1660 820 T 2560 800 V1440 H0Z" fill="url(#ground)"/>')
        for i in range(12):
            y = 900 + i * 42
            x = rng.randrange(150, 2050)
            length = rng.randrange(160, 690)
            parts.append(f'<path d="M{x} {y} q {length*.25:.0f} -14 {length*.5:.0f} 0 t {length*.5:.0f} 0" fill="none" stroke="{accent if i % 3 else glow}" stroke-opacity="{.14 + i*.008:.2f}" stroke-width="{rng.randrange(4, 12)}"/>')
        for i, d in enumerate([
            'M-180 780 C360 490 740 565 1160 785 S2010 1060 2740 600',
            'M-180 940 C380 640 820 700 1240 905 S2100 1140 2740 780',
            'M-180 1120 C380 835 780 865 1190 1045 S2020 1290 2740 945',
        ]):
            parts.append(f'<path d="{d}" fill="none" stroke="url(#ribbon)" stroke-width="{140-i*20}" stroke-linecap="round" opacity=".78"/>')
            parts.append(f'<path d="{d}" fill="none" stroke="#fff5df" stroke-width="3" stroke-opacity=".52"/>')

    elif kind == "dunes":
        parts.append('<circle cx="580" cy="580" r="180" fill="url(#halo)"/><circle cx="580" cy="580" r="92" fill="url(#planet)"/>')
        for idx, (y, color, height) in enumerate([(770, "#884039", 220), (910, "#b45639", 270), (1080, "#db7842", 250), (1270, "#7a3933", 240)]):
            parts.append(f'<path d="M0 {y} Q 460 {y-height} 880 {y-22} T 1650 {y-76} T 2560 {y-10} V1440 H0Z" fill="{color}" opacity="{.8+idx*.05:.2f}"/>')
            parts.append(f'<path d="M0 {y} Q 460 {y-height} 880 {y-22} T 1650 {y-76} T 2560 {y-10}" fill="none" stroke="{glow}" stroke-width="5" stroke-opacity=".28"/>')
        # Tiny explorer vehicle gives the open landscape a focal scale cue.
        parts.append(f'<g transform="translate(1610 1030)"><path d="M0 30 L45 0 H175 L220 30 L205 58 H20Z" fill="#172333" stroke="{glow}" stroke-width="5"/><circle cx="55" cy="62" r="24" fill="#111826" stroke="{accent}" stroke-width="6"/><circle cx="170" cy="62" r="24" fill="#111826" stroke="{accent}" stroke-width="6"/><path d="M62 7h76v23H44z" fill="{accent}" opacity=".44"/></g>')

    elif kind == "arcadia":
        parts.append('<path d="M0 910 Q300 810 650 900 T1300 880 T2000 910 T2560 830 V1440H0Z" fill="#c5c1d2" opacity=".25"/>')
        for x, y, scale in [(420, 760, 1.0), (1850, 700, 1.15), (1240, 850, .75)]:
            parts.append(f'<g transform="translate({x} {y}) scale({scale})"><path d="M-245 36Q-150 9-92 37L-43 54 14 25 78 46 128 18 240 39 190 91 143 105 90 99 39 121-40 103-98 114-172 92Z" fill="#29434e" stroke="{accent}" stroke-opacity=".32" stroke-width="5"/><path d="M-185 32V-80h55V32M-75 27V-155h62V27M28 30V-115h52V30M115 36V-55h52V36" fill="#20334c" stroke="{glow}" stroke-width="5"/><path d="M-185-80h55M-75-155h62M28-115h52" stroke="{glow}" stroke-width="8"/><path d="M-170-45h24m-24 22h24M-61-116h27m-27 22h27M43-77h22m-22 22h22M128-24h24" stroke="{accent}" stroke-width="5" opacity=".85"/><path d="M-120 50q28-75 61 0M85 60q26-66 56-4" fill="none" stroke="#7dba8d" stroke-width="8"/></g>')
        for x in range(100, 2600, 380):
            y = 1070 + (x % 3) * 55
            parts.append(f'<path d="M{x} {y} q90 -48 210 0 t210 0" fill="none" stroke="#f4d1d2" stroke-opacity=".35" stroke-width="36" filter="url(#soft)"/>')

    elif kind == "garden":
        parts.append('<path d="M0 940 Q640 850 1250 935 T2560 900 V1440H0Z" fill="url(#ground)"/>')
        for x, y, size in [(360, 990, 1.1), (710, 1040, .78), (2220, 980, 1.2), (1890, 1080, .7)]:
            parts.append(f'<g transform="translate({x} {y}) scale({size})"><path d="M0 0Q-20 -130 10 -275M0 -85L-100 -180M7 -145L115 -240" fill="none" stroke="#44554b" stroke-width="17"/><g fill="#142b31" stroke="{accent}" stroke-opacity=".13" stroke-width="4"><ellipse cx="-95" cy="-193" rx="93" ry="65"/><ellipse cx="8" cy="-260" rx="106" ry="73"/><ellipse cx="120" cy="-246" rx="92" ry="61"/><ellipse cx="-5" cy="-155" rx="122" ry="69"/></g></g>')
        for i in range(65):
            x, y = rng.randrange(40, 2520), rng.randrange(1040, 1415)
            color = accent if i % 3 else glow
            parts.append(f'<circle cx="{x}" cy="{y}" r="{rng.randrange(4, 10)}" fill="{color}" opacity=".8"/>')
        parts.append(f'<path d="M0 1160 Q620 1080 1300 1180 T2560 1120 V1440H0Z" fill="none" stroke="{accent}" stroke-opacity=".25" stroke-width="28"/>')

    elif kind == "cascade":
        parts.append('<path d="M0 680 L300 520 520 705 760 480 1030 690 1300 450 1540 700 1820 500 2130 710 2380 500 2560 670 V1440H0Z" fill="#092325"/>')
        for x, y, scale in [(120, 760, 1.2), (400, 830, .85), (2260, 770, 1.4), (1960, 920, .82), (740, 900, .7)]:
            parts.append(f'<g transform="translate({x} {y}) scale({scale})"><path d="M0 0V-240" stroke="#173a32" stroke-width="22"/><path d="M0 -40C-180 -70 -205 -240 -90 -260C-10 -273 60 -180 0 -40ZM0 -115C65 -265 220 -270 230 -176C240 -95 120 -65 0 -115Z" fill="#0b392e"/></g>')
        parts.append(f'<path d="M1320 560 Q1380 720 1310 840 T1400 1120" fill="none" stroke="{accent}" stroke-width="98" stroke-opacity=".72" filter="url(#soft)"/><path d="M1320 560 Q1380 720 1310 840 T1400 1120" fill="none" stroke="#a6faff" stroke-width="26" stroke-opacity=".82"/>')
        for _ in range(55):
            x, y = rng.randrange(30, 2530), rng.randrange(860, 1425)
            parts.append(f'<circle cx="{x}" cy="{y}" r="{rng.randrange(5, 14)}" fill="{accent if rng.random() < .72 else glow}" opacity=".78"/>')

    elif kind == "atrium":
        parts.extend([
            '<path d="M0 850Q1280 700 2560 850V1440H0Z" fill="url(#ground)"/>',
            f'<path d="M300 980V520Q300 265 1280 195Q2260 265 2260 520V980" fill="#a8d9ec" fill-opacity=".06" stroke="{accent}" stroke-opacity=".72" stroke-width="18"/>',
            f'<path d="M420 980V610Q420 365 1280 305Q2140 365 2140 610V980" fill="none" stroke="{glow}" stroke-opacity=".28" stroke-width="7"/>',
            '<path d="M1280 205V980M301 520H2259M430 680H2130M560 835H2000" stroke="#c9eff2" stroke-opacity=".22" stroke-width="8"/>',
            '<path d="M0 1150Q660 1040 1280 1140T2560 1120V1440H0Z" fill="#0a1e2c"/>',
            f'<path d="M200 1230Q1280 1160 2360 1230" fill="none" stroke="{accent}" stroke-opacity=".36" stroke-width="8"/>',
        ])
        for x, y, scale in [(650, 980, 1.3), (880, 1060, .9), (1640, 1010, 1.15), (1910, 1080, .75)]:
            parts.append(f'<g transform="translate({x} {y}) scale({scale})"><path d="M0 0Q-22-105 0-230M0-80L-95-160M0-130L90-205" fill="none" stroke="#6c9479" stroke-width="17"/><ellipse cx="-92" cy="-175" rx="78" ry="37" fill="#214b44"/><ellipse cx="85" cy="-210" rx="81" ry="39" fill="#2c6754"/><ellipse cx="-3" cy="-243" rx="77" ry="39" fill="#34705c"/></g>')

    elif kind == "nebula":
        for i, (x, y, rx, ry, color) in enumerate([(500, 470, 650, 190, "#d75ba9"), (1330, 340, 720, 260, "#6157d4"), (2070, 610, 560, 210, "#57b5dc")]):
            parts.append(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{color}" opacity=".2" filter="url(#blur)"/>')
        parts.append('<path d="M0 1020 Q1280 850 2560 1010 V1440H0Z" fill="#10152b"/>')
        parts.append(f'<path d="M520 1040V590Q520 390 1280 360Q2040 390 2040 590V1040" fill="#a6d8df" fill-opacity=".06" stroke="{accent}" stroke-opacity=".58" stroke-width="12"/>')
        parts.append(f'<path d="M660 1020V700H850V1020M930 1020V520H1110V1020M1210 1020V610H1400V1020M1510 1020V735H1740V1020" fill="#172c3c" stroke="{glow}" stroke-opacity=".38" stroke-width="7"/>')
        for i in range(14):
            x = 650 + i * 86
            y = 1010 - rng.randrange(70, 280)
            parts.append(f'<path d="M{x} 1010q-40 -80 0 -{1010-y}q42 70 6 {1010-y}Z" fill="{accent}" opacity=".35"/>')

    elif kind == "cinder":
        parts.append('<path d="M0 990 L280 690 430 810 730 520 900 820 1210 650 1490 870 1770 580 1990 820 2280 590 2560 860 V1440H0Z" fill="#1c1725"/>')
        parts.append(f'<path d="M0 1180 Q600 970 1180 1170 T2560 1110 V1440H0Z" fill="url(#ground)"/>')
        parts.append(f'<path d="M760 1440 Q900 1240 1040 1340 T1350 1120 T1580 1440" fill="none" stroke="{glow}" stroke-width="58" stroke-opacity=".7" filter="url(#soft)"/><path d="M760 1440 Q900 1240 1040 1340 T1350 1120 T1580 1440" fill="none" stroke="{accent}" stroke-width="19"/>')
        # Fine basalt strata and glowing vent fields add a natural volcanic focal point.
        parts.append(f'<path d="M0 1050Q480 980 920 1085T1710 1060T2560 1010V1440H0Z" fill="#30212a"/><path d="M150 1360Q480 1110 710 1310T1120 1320T1500 1120T2020 1370T2560 1180" fill="none" stroke="{glow}" stroke-width="36" stroke-opacity=".74" filter="url(#soft)"/><path d="M150 1360Q480 1110 710 1310T1120 1320T1500 1120T2020 1370T2560 1180" fill="none" stroke="{accent}" stroke-width="13"/>')

    if kind in ("dunes", "arcadia", "garden", "cascade", "cinder"):
        # Fine atmospheric lines add depth without obscuring the composition.
        for i in range(18):
            y = 760 + i * 37
            x = rng.randrange(-180, 2200)
            width = rng.randrange(220, 700)
            parts.append(f'<path d="M{x} {y}q{width//2} -{rng.randrange(8, 30)} {width} 0" fill="none" stroke="{glow}" stroke-opacity=".07" stroke-width="3"/>')

    # Keep all color and details edge-to-edge with no frame or border.
    parts.append('</svg>')
    return "\n".join(parts)


def main() -> None:
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        raise SystemExit("FFmpeg was not found in PATH; install it with SVG and libwebp support.")
    OUTPUT.mkdir(parents=True, exist_ok=True)
    created = []
    with tempfile.TemporaryDirectory(prefix="codex-vector-wallpapers-") as temp_dir:
        temp = Path(temp_dir)
        for index, scene in enumerate(SCENES, start=1):
            svg_path = temp / f"{scene['slug']}.svg"
            output_path = OUTPUT / f"{scene['slug']}.webp"
            svg_path.write_text(scene_svg(scene, 101 + index), encoding="utf-8")
            subprocess.run([
                ffmpeg, "-hide_banner", "-loglevel", "error", "-y", "-i", str(svg_path),
                "-frames:v", "1", "-c:v", "libwebp", "-q:v", "86", "-compression_level", "6",
                "-map_metadata", "-1", str(output_path),
            ], check=True)
            created.append(output_path)
            print(f"Created {output_path.relative_to(ROOT)} ({output_path.stat().st_size / 1024 / 1024:.2f} MB)")
    register_wallpapers(created)
    print(f"\nCreated {len(created)} original {WIDTH}x{HEIGHT} WebP wallpapers.")


def register_wallpapers(files: list[Path]) -> None:
    projects_path = ROOT / "projects.js"
    source = projects_path.read_text(encoding="utf-8")
    prefix = "const SITE = "
    assignment = source.find(prefix)
    if assignment < 0 or not source.rstrip().endswith(";"):
        raise SystemExit("projects.js does not have the expected SITE JSON format.")
    header = source[:assignment]
    site = json.loads(source[assignment + len(prefix):].rstrip()[:-1])
    entries = []
    metadata_path = ROOT / "js" / "wallpaper-metadata.js"
    metadata_source = metadata_path.read_text(encoding="utf-8")
    match = re.fullmatch(r"window\.WALLPAPER_METADATA = Object\.freeze\((\{.*\})\);\s*", metadata_source, re.DOTALL)
    if not match:
        raise SystemExit("wallpaper-metadata.js does not have the expected metadata format.")
    metadata = json.loads(match.group(1))
    for scene, image_path in zip(SCENES, files, strict=True):
        relative = image_path.relative_to(ROOT).as_posix()
        size_mb = image_path.stat().st_size / (1024 * 1024)
        entries.append({
            "title": scene["title"],
            "category": scene["category"],
            "tags": scene["tags"],
            "description": scene["description"],
            "size": f"WEBP, {size_mb:.2f} MB",
            "type": "Wallpaper",
            "link": "",
            "download": relative,
            "image": relative,
            "addedAt": "2026-12-20",
        })
        metadata[relative] = {"width": WIDTH, "height": HEIGHT}
    generated_paths = {entry["image"] for entry in entries}
    retired_paths = {f"downloads/wallpapers/desktop/{slug}.webp" for slug in RETIRED_SLUGS}
    site["projects"] = entries + [
        project for project in site["projects"]
        if project.get("image") not in generated_paths | retired_paths
    ]
    for retired_path in retired_paths:
        metadata.pop(retired_path, None)
        image_file = ROOT / retired_path
        preview_file = ROOT / "downloads" / "wallpapers" / "previews" / image_file.relative_to(ROOT / "downloads" / "wallpapers")
        image_file.unlink(missing_ok=True)
        preview_file.unlink(missing_ok=True)
    projects_path.write_text(header + "const SITE = " + json.dumps(site, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
    metadata_path.write_text(
        "window.WALLPAPER_METADATA = Object.freeze(" + json.dumps(metadata, separators=(",", ":")) + ");\n",
        encoding="utf-8",
    )
    print("Registered ten wallpapers in projects.js and js/wallpaper-metadata.js.")


if __name__ == "__main__":
    main()
