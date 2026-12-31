#!/usr/bin/env python3
"""Check every topic of every course against <course>/data/SCHEMA.md.

    python3 validate.py              # all courses
    python3 validate.py subjuntivo   # one course
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

HERE = Path(__file__).parent
COURSES = {name: HERE / name / "data" for name in ("preposiciones", "subjuntivo", "pronominales", "repaso")}
errors = []
topic_ids = set()


def deaccent(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if not unicodedata.combining(c))


def lower_strings(xs):
    return bool(xs) and all(isinstance(a, str) and a and a == a.strip().lower() for a in xs)


def check_topic(root, cid, course):
    subj = course == "subjuntivo"
    path = root / f"{cid}.json"
    try:
        d = json.loads(path.read_text())
    except Exception as e:
        errors.append(f"{path.name}: {e}")
        return 0
    if cid in topic_ids:
        errors.append(f"{path.name}: topic id {cid} is used by both courses")
    topic_ids.add(cid)
    if d.get("id") != cid:
        errors.append(f"{path.name}: id is {d.get('id')!r}")
    for key in ("title", "rules", "exercises"):
        if not d.get(key):
            errors.append(f"{path.name}: missing {key}")
    seen = set()
    for i, x in enumerate(d.get("exercises", []), 1):
        where = f"{path.name} #{i} ({x.get('id')})"
        s = x.get("sentence", "")
        if x.get("id") != f"{cid}-{i:03d}":
            errors.append(f"{where}: expected id {cid}-{i:03d}")
        if s.count("___") != 1 or re.search(r"_{4,}", s):
            errors.append(f"{where}: sentence must have exactly one ___")
        if not lower_strings(x.get("answers")):
            errors.append(f"{where}: answers must be non-empty lowercase strings")
        if subj and not x.get("hint"):
            errors.append(f"{where}: missing hint (the infinitive)")
        if s in seen:
            errors.append(f"{where}: duplicate sentence")
        seen.add(s)
    for i, x in enumerate(d.get("translations", []), 1):
        where = f"{path.name} t#{i} ({x.get('id')})"
        if x.get("id") != f"{cid}-t{i:03d}":
            errors.append(f"{where}: expected id {cid}-t{i:03d}")
        if not x.get("en"):
            errors.append(f"{where}: missing en")
        ans = x.get("answers") or []
        if not lower_strings(ans):
            errors.append(f"{where}: answers must be non-empty lowercase strings")
        if any(re.search(r"[.¿?¡!]$|^[¿¡]", a) for a in ans):
            errors.append(f"{where}: answers must not have ¿¡ or final punctuation")
        if len(set(ans)) != len(ans):
            errors.append(f"{where}: duplicate answers")
        for h in x.get("hints", []):
            if h.get("word") not in x.get("en", ""):
                errors.append(f"{where}: hint word {h.get('word')!r} not in sentence")
        words = lambda t: " " + re.sub(r"\s+", " ", re.sub(r"[.,;:!?¿¡\"«»“”()…—]", " ", t)).strip() + " "
        stems = x.get("key") or []
        if course == "pronominales" and not stems:
            errors.append(f"{where}: missing key (verb stems)")
        if stems and not any(deaccent(w).startswith(deaccent(k)) for w in ans[0].split() for k in stems):
            errors.append(f"{where}: canonical answer has no word starting with any of {stems}")
        if course == "repaso":
            ws = x.get("words") or []
            if not ws:
                errors.append(f"{where}: missing words")
            bad = [a for a in ans if not any(words(deaccent(w)) in words(deaccent(a)) for w in ws)]
            if ws and bad:
                errors.append(f"{where}: answers without any of {ws}: {bad[:3]}")
            if not (x.get("label") or d.get("keyLabel")):
                errors.append(f"{where}: no label and no topic keyLabel")
            for f in x.get("forms") or []:
                if not f.endswith(("ra", "ras", "ramos", "rais", "ran")):
                    errors.append(f"{where}: forms are only for -ra imperfect subjunctives: {f!r}")
            continue
        key = "forms" if subj else "prep"
        keys = x.get(key) or []
        if subj and not keys:
            errors.append(f"{where}: missing forms")
        # Subjunctive: every answer must contain a key form; prepositions: at least one answer.
        # Punctuation is ignored, as in the app (commas are allowed in answers).
        has = [any(words(p) in words(a) for p in keys) for a in ans]
        if keys and not (all(has) if subj else any(has)):
            bad = [a for a, h in zip(ans, has) if not h]
            errors.append(f"{where}: answers without any of {keys}: {bad[:3]}")
    n, t = len(d.get("exercises", [])), len(d.get("translations", []))
    print(f"{cid:26} {n:3} exercises, {t:3} translations, {len(d.get('rules', []))} rule sections")
    return n + t


total = 0
for course in sys.argv[1:] or COURSES:
    root = COURSES[course]
    print(f"== {course}")
    for cid in json.loads((root / "categories.json").read_text()):
        total += check_topic(root, cid, course)

print(f"{'total':26} {total:3} items")
for e in errors:
    print("ERROR", e)
sys.exit(1 if errors else 0)
