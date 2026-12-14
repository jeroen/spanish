# Verbos pronominales: exercise data format

Same structure as the prepositions course (`preposiciones/data/SCHEMA.md`); this file lists the differences.
One JSON file per topic in `pronominales/data/<id>.json` (UTF-8, 2-space indent), listed in display
order in `pronominales/data/categories.json`. Topic ids must not clash with the other courses.

```json
{
  "id": "se-1",
  "title": "Valores de se I: reflexivo, recíproco, causativo y medio",
  "description": "One sentence on what the topic covers.",
  "source": "https://…",
  "gapHelp": "Optional instruction shown above the Completar list.",
  "rules": [ … ],
  "exercises": [
    {
      "id": "se-1-001",
      "sentence": "Al camarero ___ la bandeja con todas las copas.",
      "hint": "caer",
      "answers": ["se le cayó"],
      "explanation": "al camarero: se le",
      "verb": "se accidental"
    }
  ],
  "translations": [
    {
      "id": "se-1-t001",
      "en": "I dropped my phone.",
      "answers": ["se me cayó el móvil", "se me ha caído el móvil"],
      "key": ["ca"],
      "hints": [{ "word": "dropped", "es": "caer" }],
      "focus": "se accidental"
    }
  ]
}
```

## Rules (`rules`)

- Short and scannable: they are read aloud in the study video, whole heading included. Avoid `+` in
  headings and intros (the voice reads it as "más"); write "se con un verbo intransitivo" instead.
  `→` is read as a pause and `≈` as "como".

## Completar (`exercises`)

- The blank `___` replaces the conjugated verb **with its pronouns** (`se puso`, `se le cayó`,
  `se convirtió en`, `me voy a volver`).
- `hint` is shown in brackets after the gap. Leave it out when choosing the verb is the exercise
  (Verbos de cambio I: ponerse, quedarse, hacerse…). Give both forms when the choice is with or without se
  (`"dormir/dormirse"`), or just the infinitive when the learner must work out the pronouns (`"caer"`).
- `answers`: every acceptable form, canonical first. When both the form with and without se are correct
  (se enfático), list both and say so in the explanation ("las dos son correctas; …").
- `verb` names the construction or the value of se (`quedarse + adjetivo`, `pasiva refleja`).

## Traducir (`translations`)

- `key` lists stems of the verb being practised (`"qued"`, `"pus"`, `"pon"`). A wrong answer with a word
  starting with one of them gets "El verbo parece correcto; revisa el resto", otherwise "Revisa el verbo".
  The canonical answer must contain one (checked by `validate.py`, ignoring accents).
- Hints never give away the choice being practised: in Verbos de cambio, don't gloss "became"; for
  with/without se, gloss both forms (`"acordar / acordarse"`).
