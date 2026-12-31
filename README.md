# Spanish B1–B2

Practice apps for Spanish, live at https://jeroen.github.io/spanish/. There are four courses, each in its own folder, sharing the same design and code (`app.js`, `app.css`):

- **Preposiciones** (`preposiciones/`, https://jeroen.github.io/spanish/preposiciones/), based on https://espanol.lingolia.com/es/gramatica/preposiciones.
- **Subjuntivo** (`subjuntivo/`, https://jeroen.github.io/spanish/subjuntivo/), based on https://espanol.lingolia.com/es/gramatica/tiempos-subjuntivo. In *Completar* you conjugate the verb given in brackets. In *Traducir* you choose the connector (dudo que, para que, sin que…) yourself and decide between indicative, subjunctive and infinitive. When a translation is wrong, the app tells you whether the verb looks right.
- **Verbos pronominales** (`pronominales/`, https://jeroen.github.io/spanish/pronominales/): verbos de cambio (ponerse, quedarse, hacerse, volverse, convertirse en, llegar a ser), verbs with and without se, and the values of se (reflexive, reciprocal, causative, middle, accidental, impersonal, pasiva refleja, emphatic). In *Completar* you type the verb with its pronouns (*se puso*, *se le cayó*).
- **Repaso B2** (`repaso/`, https://jeroen.github.io/spanish/repaso/): a recap of the grammar up to B2 with new vocabulary from the [Plan Curricular's B1–B2 nociones específicas](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/09_nociones_especificas_inventario_b1-b2.htm): gender and number, object pronouns (lo/la/le, se lo, placement and doubling), ser and estar, and discourse connectors, each mixed with the subjunctive, prepositions and verbos de cambio, plus a final topic that combines everything. When a translation is wrong, the app tells you whether the key part (the pronoun, ser/estar, the connector…) looks right.

## Run

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000/preposiciones/, http://localhost:8000/subjuntivo/, http://localhost:8000/pronominales/ or http://localhost:8000/repaso/. A server is needed because browsers block `fetch` on `file://`.

## Use

- Each topic has three steps:
  - **Estudiar**: a narrated video (where available) that shows and pronounces each combination and its example, plus the full rules.
  - **Completar** (easier): 40–50 sentences with a gap for the preposition, or for the verb (infinitive in brackets).
  - **Traducir** (harder): 30–50 short English sentences to translate into Spanish. Hover over an underlined word to see its Spanish (for verbs: the infinitive without the preposition), or press **Alt+H** to show all hints for the current sentence. Several translations are accepted, and a leading subject pronoun is optional. When an answer is wrong, the app tells you whether the preposition looks right. If your translation is correct but not in the list, press **Es correcta**.
- Type the preposition, then press **Tab** or **Enter**. A correct answer turns green as soon as you type it. A wrong answer turns red when you leave the field. A missing accent is marked separately.
- **Shift+Enter** or the **Mostrar** button shows the answer.
- **Solo fallos** shows only the sentences you got wrong at least once. With it checked, **Reiniciar** clears only those sentences, so you can redo them.
- Progress is saved in your browser's localStorage.

## Data

Each course folder has its exercises as plain JSON in `data/`, one file per topic, plus `audio/` and `video/`. `data/categories.json` sets the display order, and `data/SCHEMA.md` describes the format. Run `python3 validate.py` after editing them. Topic ids are unique across courses, so the tools below only need the topic id.

## Videos

`python3 tools/make_video.py <topic-id>` renders the study video for a topic (of either course) from its `rules`. It uses Google Cloud TTS (es-ES-Chirp3-HD-Laomedeia) for speech, headless Google Chrome to draw the slides, and ffmpeg to combine them. It writes `<course>/video/<id>.mp4`, a `.vtt` transcript and a poster image, and adds a `video` key to the topic's JSON file.

## Audio

`python3 tools/make_audio.py [course | topic-id …]` records every completar and traducir sentence with a random Deepgram Aura-2 voice into `<course>/audio/<topic>/`. It only records sentences that changed, so rerun it after hitting the daily API limit.
