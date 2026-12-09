# Subjuntivo: exercise data format

Same structure as the prepositions course (`preposiciones/data/SCHEMA.md`); this file lists the differences.
One JSON file per topic in `subjuntivo/data/<id>.json` (UTF-8, 2-space indent), listed in display
order in `subjuntivo/data/categories.json`. Topic ids must not clash with the prepositions topics.

```json
{
  "id": "deseo-influencia",
  "title": "Deseo e influencia",
  "description": "One sentence on what the topic covers.",
  "source": "https://espanol.lingolia.com/es/gramatica/tiempos-subjuntivo/verbos",
  "rules": [
    {
      "title": "querer que + subjuntivo",
      "intro": "Optional short paragraph.",
      "items": [
        { "rule": "**querer que** + subjuntivo: el otro sujeto hace la acción",
          "examples": ["Quiero que **vengas** a la fiesta."] }
      ]
    }
  ],
  "exercises": [
    {
      "id": "deseo-influencia-001",
      "sentence": "Mis padres quieren que ___ medicina, pero a mí me gusta más el diseño.",
      "hint": "estudiar, yo",
      "answers": ["estudie"],
      "trigger": "querer que",
      "explanation": "querer que + subjuntivo: sujetos distintos"
    }
  ],
  "translations": [
    {
      "id": "deseo-influencia-t001",
      "en": "I want you to come with me.",
      "answers": ["quiero que vengas conmigo", "quiero que venga conmigo", "quiero que vengáis conmigo", "quiero que vengan conmigo"],
      "forms": ["vengas", "venga", "vengáis", "vengan"],
      "hints": [{ "word": "come", "es": "venir" }],
      "focus": "querer que + subjuntivo (sujetos distintos)"
    }
  ]
}
```

## Rules (`rules`)

- Short and scannable: they are read aloud in the study video. Each item is a `rule` of the form
  `**trigger** + modo: meaning`, followed by 1–2 short example sentences with the verb in `**bold**`.
- Always include the contrast cases: when the same trigger takes the indicative or the infinitive.

## Completar (`exercises`, 40 per topic)

- The blank `___` replaces exactly the verb form being practised: one word (`vengas`) or a compound
  form (`haya venido`, `hubiera sabido`). Never the connector, never a clitic pronoun (keep `me lo`
  outside the blank, and avoid enclitic forms such as `dármelo`).
- `hint` is shown in brackets after the gap: the infinitive, plus the subject when the sentence does not
  make it clear (`"estudiar, yo"`, `"venir, vosotros"`). Use the infinitive only, never the mood or tense.
- `answers`: every acceptable form, lowercase, canonical first. For the imperfect subjunctive write only
  the -ra form (`tuviera`); the app also accepts -se (`tuviese`). Where both moods are correct
  (`quizás`, `tal vez`), list both.
- Roughly 3 in 4 answers are subjunctive. The rest are the contrast cases of the topic (indicative,
  or infinitive when the subject is the same), so the learner must choose the mood, not just conjugate.
- `trigger` names what decides the mood (`para que`, `no creo que`, `cuando + futuro`).
- `explanation` is Spanish, under 15 words, and names the rule.

## Traducir (`translations`, 30 per topic)

- `en`: a natural English sentence of 4–14 words. The learner has to choose the Spanish connector and
  the mood themselves, so the English must not give the connector away.
- `answers`: lowercase, no final punctuation, no ¿¡, no leading subject pronoun. Cover the real variants:
  "you" as tú / usted / vosotros / ustedes, past tenses where natural, ir a + infinitive vs future,
  clitic placement, synonymous connectors (`para que` / `a fin de que`, `aunque` / `a pesar de que`, `quizás` / `tal vez`),
  and common vocabulary synonyms. Only the -ra imperfect is needed.
- `forms`: the key verb as it appears in the answers, across all variants (`["vengas", "venga", "vengáis", "vengan"]`;
  for an infinitive answer `["ir"]`). Every answer must contain at least one of them. The app uses it to say
  whether the verb is right when an answer is wrong.
- `hints`: glosses for hovering. The key verb is glossed by its infinitive. **Never gloss the connector or the
  trigger** (no hint on "so that", "unless", "I doubt"), as finding it is part of the exercise. Harder vocabulary
  may be glossed (nouns with article). `word` must occur literally in `en`.
- `focus`: the rule practised, shown after answering.
- About 1 in 4 sentences is a contrast case (indicative or infinitive).

Ids: `<topic-id>-NNN` and `<topic-id>-tNNN`, zero-padded, consecutive.
