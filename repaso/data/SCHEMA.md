# Repaso B2: exercise data format

Same structure as the prepositions course (`preposiciones/data/SCHEMA.md`); this file lists the differences.
One JSON file per topic in `repaso/data/<id>.json` (UTF-8, 2-space indent), listed in display order in
`repaso/data/categories.json`. Topic ids must not clash with the other courses.

This course recaps the grammar up to B2 (gender and number, object pronouns, ser/estar, connectors) and
mixes in the other courses: subjunctive vs indicative, prepositions, verbos de cambio and se. Every
sentence practises one main point (the gap, or `words` in translations), but most sentences combine it
with something else from an earlier course.

```json
{
  "id": "pronombres-1",
  "title": "Pronombres de objeto: lo, la, le",
  "description": "One sentence on what the topic covers.",
  "keyLabel": "el pronombre",
  "gapHelp": "Optional instruction shown above the Completar list.",
  "rules": [ … ],
  "exercises": [
    {
      "id": "pronombres-1-001",
      "sentence": "¿Has visto a la nueva vecina? — Sí, ___ saludé ayer en el ascensor.",
      "answers": ["la"],
      "explanation": "saludar a alguien: objeto directo",
      "verb": "saludar (OD)"
    }
  ],
  "translations": [
    {
      "id": "pronombres-1-t001",
      "en": "Her boss called her yesterday, but she didn't answer him.",
      "answers": ["su jefe la llamó ayer, pero no le contestó", "su jefe la llamó ayer, pero ella no le contestó"],
      "words": ["la llamó"],
      "label": "el pronombre",
      "forms": [],
      "hints": [{ "word": "answer", "es": "contestar" }],
      "focus": "llamar (OD: la) · contestar (OI: le)"
    }
  ]
}
```

## Vocabulary

Use common B1–B2 words from the Cervantes *nociones específicas*
(https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/09_nociones_especificas_inventario_b1-b2.htm),
each topic from its own subject areas so the topics don't repeat each other. Prefer words a Spanish speaker
uses every week over rare or literary ones. Don't reuse whole sentences or recurring scenes from the other
courses.

## Rules (`rules`)

- Short and scannable: they are read aloud in the study video, whole heading included. Avoid `+` in headings
  and intros (the voice reads it as "más"); write "estar con un participio". `→` is read as a pause.
- Each item: a `rule` with the point in `**bold**`, then 1–2 short examples with the key word(s) in `**bold**`.

## Completar (`exercises`)

- The blank `___` replaces the word or short group being practised: an article, an adjective or participle
  with its ending, a pronoun or pronoun group (`se lo`, `me la`), a form of ser or estar, a connector, or
  a verb form where the topic needs it. Keep everything else outside the blank.
- `hint` (in brackets after the gap) is optional: the base form for an ending (`"caro"`), the infinitive
  for a verb (`"ser/estar"`, `"volverse"`), or the English meaning of a connector (`"however"`). Never give
  away the choice being practised (no hint "lo" for a pronoun gap).
- `answers`: every acceptable form, lowercase, canonical first. Only -ra for the imperfect subjunctive (the
  app also accepts -se). Leísmo: for a masculine singular person as direct object, `le` is accepted
  alongside `lo` (RAE), with `lo` first.
- The sentence must make the answer unambiguous: say who and what the pronoun refers to, and the gender and
  number of the noun.
- `verb` names the point (`ayudar (OD)`, `estar con un participio`, `el problema (masc.)`), `explanation` is
  Spanish, under 15 words.

## Traducir (`translations`)

- `en` may be longer than in the other courses (8–18 words, up to two clauses), but must have one natural
  translation with few variants. Make it unambiguous:
  - avoid "you" unless glossed with a hint (`{"word": "you", "es": "tú"}`), and then give only those forms;
  - name the people (Marta, my brother, the neighbours), so the gender of a pronoun is clear;
  - make the tense clear (yesterday → indefinido; used to → imperfecto; has … this week → perfecto).
- `answers`: lowercase, no final punctuation, no ¿¡, no leading subject pronoun. Cover the real variants:
  clitic placement (`te lo voy a dar` / `voy a dártelo`), leísmo for masculine singular person, common
  synonyms (`coche`/`auto` no; `móvil` is fine), optional comma before pero. Commas and punctuation are ignored
  by the app, so don't list variants that differ only in punctuation.
- `words`: the word(s) being practised, as they appear in the answers (whole words or phrases, matched ignoring
  accents): `["la llamó", "le contestó"]`, `["está"]`, `["sin embargo", "no obstante"]`. Every answer must contain
  at least one. A wrong answer that contains one gets "<Label>: bien; revisa el resto", otherwise "Revisa <label>".
- `label` overrides the topic's `keyLabel` (`"el pronombre"`, `"ser o estar"`, `"la concordancia"`,
  `"el conector"`).
- `forms`: imperfect subjunctive verbs in the answers (`["fuera"]`), so the -se form is also accepted. Omit otherwise.
- `hints`: gloss less common vocabulary (nouns with article). Never gloss the point being practised.
- `focus`: the points practised, shown after answering.

Ids: `<topic-id>-NNN` and `<topic-id>-tNNN`, zero-padded, consecutive.
