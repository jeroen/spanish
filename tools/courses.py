"""Each course is a folder with index.html, data/, audio/ and video/. Topic ids are unique across courses."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
COURSES = {
    "preposiciones": dict(root=ROOT / "preposiciones", title="Preposiciones B1–B2"),
    "subjuntivo": dict(root=ROOT / "subjuntivo", title="Subjuntivo B1–B2"),
    "pronominales": dict(root=ROOT / "pronominales", title="Verbos pronominales B1–B2"),
    "repaso": dict(root=ROOT / "repaso", title="Repaso B2"),
}


def topics(course):
    return json.loads((COURSES[course]["root"] / "data" / "categories.json").read_text())


def find(cid):
    """(course name, course root) of a topic id."""
    for name, c in COURSES.items():
        if (c["root"] / "data" / f"{cid}.json").exists():
            return name, c["root"]
    raise SystemExit(f"No topic {cid!r} in any course")
