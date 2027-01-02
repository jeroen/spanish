"use strict";
// Each course is a folder (preposiciones/, subjuntivo/, pronominales/, repaso/) whose index.html sets window.COURSE: its folder name,
// title, intro HTML and localStorage prefix. Paths to data/, audio/ and video/ are relative to that page.
const C = window.COURSE;
const COURSES = [["preposiciones", "Preposiciones"], ["subjuntivo", "Subjuntivo"], ["pronominales", "Pronominales"], ["repaso", "Repaso B2"]];
const app = document.getElementById("app");
const cache = {};

const store = {
  key: id => C.store + ":" + id,
  load(id) { try { return JSON.parse(localStorage.getItem(this.key(id))) || {}; } catch { return {}; } },
  save(id, s) { try { localStorage.setItem(this.key(id), JSON.stringify(s)); } catch {} },
  clear(id) { try { localStorage.removeItem(this.key(id)); } catch {} },
};

// Each category is worked through in three steps: study (video + rules), gap-fill, translation.
const MODES = {
  study: { hash: "" },
  gap: { key: "exercises", hash: "-completar", store: id => id },
  tr: { key: "translations", hash: "-traducir", store: id => id + ":t" },
};

const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
const norm = s => s.toLowerCase().replace(/[.,;:!?¿¡"«»“”()…—]/g, " ").replace(/\s+/g, " ").trim();
const deaccent = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
// A leading subject pronoun is optional in Spanish, so it is ignored on both sides.
const normT = s => norm(s).replace(/^(yo|tú|él|ella|usted|nosotros|nosotras|vosotros|vosotras|ellos|ellas|ustedes) /, "");

async function getJSON(path) {
  if (!cache[path]) {
    const r = await fetch(path);
    if (!r.ok) throw new Error(path + ": " + r.status);
    cache[path] = await r.json();
  }
  return cache[path];
}

// The imperfect subjunctive has two endings; the data lists only -ra (tuviera), so the -se form (tuviese)
// is accepted too. In translations only the key verb (`forms`) is converted, as other words may end in -ra.
const raToSe = w => w.replace(/([aeáé])(ra|ras|ramos|rais|ran)$/,
  (m, v, e) => v + { ra: "se", ras: "ses", ramos: "semos", rais: "seis", ran: "sen" }[e]);
function withSe(answers, forms) {
  if (!C.seForms) return answers;
  const set = new Set((forms || []).flatMap(f => f.split(" ")));
  const out = answers.flatMap(a => {
    const se = a.split(" ").map(w => !forms || set.has(w) ? raToSe(w) : w).join(" ");
    return se === a ? [a] : [a, se];
  });
  return out;
}

function checkGap(value, x) {
  const v = norm(value);
  if (!v) return { status: "" };
  const answers = withSe(x.answers);
  if (answers.some(a => norm(a) === v)) return { status: "ok" };
  if (answers.some(a => deaccent(norm(a)) === deaccent(v))) return { status: "accent", msg: "Falta la tilde: " + x.answers[0] };
  return { status: "bad" };
}

function checkTr(value, x) {
  const v = normT(value);
  if (!v) return { status: "" };
  const answers = withSe(x.answers, x.forms || []);
  if (answers.some(a => normT(a) === v)) return { status: "ok" };
  const near = answers.find(a => deaccent(normT(a)) === deaccent(v));
  if (near) return { status: "accent", msg: "Revisa las tildes: " + near };
  // `key` (pronominales): stems of the verb being practised; a word starting with one counts as that verb.
  if (x.key && x.key.length) {
    const words = deaccent(v).split(" ");
    const hasKey = x.key.some(k => words.some(w => w.startsWith(deaccent(k))));
    return { status: "bad", msg: hasKey ? "✗ El verbo parece correcto; revisa el resto" : "✗ Revisa el verbo" };
  }
  // `words` (repaso): words or phrases a correct answer contains (the pronoun, ser/estar, the connector…);
  // `label` (or the topic's `keyLabel`) names them in the message.
  if (x.words && x.words.length) {
    const padded = " " + deaccent(v) + " ";
    const has = x.words.some(p => padded.includes(" " + deaccent(norm(p)) + " "));
    const label = x.label || (C.topic && C.topic.keyLabel) || "la palabra clave";
    return { status: "bad", msg: has ? `✗ ${label[0].toUpperCase() + label.slice(1)}: bien; revisa el resto` : `✗ Revisa ${label}` };
  }
  // `prep` (preposiciones) or `forms` (subjuntivo) lists the key words a correct answer contains.
  const keys = x.prep || (x.forms && withSe(x.forms));
  if (!keys || !keys.length) return { status: "bad" };
  // conmigo/contigo/consigo count as containing "con".
  const padded = (" " + deaccent(v) + " ").replace(/ con(migo|tigo|sigo)(?= )/g, " con $1");
  const has = keys.some(p => padded.includes(" " + deaccent(norm(p)) + " "));
  if (x.prep) return { status: "bad", msg: has ? "✗ La preposición parece correcta; revisa el resto" : "✗ Revisa la preposición" };
  return { status: "bad", msg: has ? "✗ El verbo parece correcto; revisa el resto" : "✗ Revisa el verbo: ¿indicativo, subjuntivo o infinitivo? ¿Qué tiempo?" };
}

// Each sentence is recorded by a random voice (tools/make_audio.py), to get used to different accents.
const audio = new Audio();
let playingBtn = null;

function speak(src, btn, toggle = true) {
  const stop = () => { if (playingBtn) playingBtn.classList.remove("playing"); playingBtn = null; };
  const same = playingBtn === btn;
  audio.pause();
  stop();
  if (same && toggle) return;
  audio.src = src;
  audio.onended = audio.onerror = stop;
  playingBtn = btn;
  btn.classList.add("playing");
  audio.play().catch(stop);
}

function hintHTML(en, hints) {
  const spans = [];
  for (const h of hints || []) {
    let i = en.indexOf(h.word);
    while (i >= 0 && spans.some(s => i < s.end && i + h.word.length > s.start)) i = en.indexOf(h.word, i + 1);
    if (i >= 0) spans.push({ start: i, end: i + h.word.length, es: h.es });
  }
  spans.sort((a, b) => a.start - b.start);
  let out = "", pos = 0;
  for (const s of spans) {
    out += esc(en.slice(pos, s.start)) + `<span class="hint" data-es="${esc(s.es)}">${esc(en.slice(s.start, s.end))}</span>`;
    pos = s.end;
  }
  return out + esc(en.slice(pos));
}

async function route() {
  audio.pause();
  let id = decodeURIComponent(location.hash.replace(/^#\/?/, "")), mode = "study";
  for (const m of ["gap", "tr"]) if (id.endsWith(MODES[m].hash)) { id = id.slice(0, -MODES[m].hash.length); mode = m; }
  try {
    if (id) await renderCategory(id, mode); else await renderHome();
  } catch (e) {
    app.innerHTML = `<h1>Error</h1><p>${esc(e.message)}</p>
      <p class="muted">The app loads its exercises with <code>fetch</code>, which browsers block on <code>file://</code>.
      Start a local server in the repository folder, e.g. <code>python3 -m http.server 8000</code>, and open
      <a href="http://localhost:8000/">http://localhost:8000/</a>.</p>`;
  }
  window.scrollTo(0, 0);
}

async function renderHome() {
  document.title = C.title;
  const ids = await getJSON("data/categories.json");
  const cats = await Promise.all(ids.map(id => getJSON(`data/${id}.json`).catch(() => null)));
  const score = (c, mode) => {
    const items = c[MODES[mode].key] || [];
    const s = store.load(MODES[mode].store(c.id));
    return `${items.filter(x => s[x.id] && s[x.id].status === "ok").length} / ${items.length}`;
  };
  const rows = cats.map((c, i) => {
    if (!c) return `<li><span>${esc(ids[i])} <span class="desc">No se pudo cargar data/${esc(ids[i])}.json</span></span></li>`;
    const h = encodeURIComponent(c.id);
    return `<li><a class="main" href="#${h}">${esc(c.title)}<span class="desc">${esc(c.description || "")}</span></a>
      <span class="modes"><a href="#${h}${MODES.gap.hash}">Completar ${score(c, "gap")}</a>
      ${(c.translations || []).length ? `<a href="#${h}${MODES.tr.hash}">Traducir ${score(c, "tr")}</a>` : ""}</span></li>`;
  }).join("");
  app.innerHTML = `<nav class="courses">${COURSES.map(([dir, name]) => dir === C.id
      ? `<b>${name}</b>` : `<a href="../${dir}/">${name}</a>`).join(" · ")}</nav>
    <h1>${esc(C.title)}</h1>
    <p class="muted">${C.intro}</p>
    <ul class="cats">${rows}</ul>`;
}

async function renderCategory(id, mode) {
  const c = await getJSON(`data/${encodeURIComponent(id)}.json`);
  C.topic = c;
  const voices = await getJSON(`audio/${encodeURIComponent(id)}/index.json`).catch(() => ({}));
  const audioSrc = x => `audio/${encodeURIComponent(c.id)}/${encodeURIComponent(x.id)}.mp3`;
  document.title = c.title + " · " + C.short;
  const h = encodeURIComponent(c.id);
  const rules = (c.rules || []).map(sec => `<h3>${md(sec.title)}</h3>
    ${sec.intro ? `<p>${md(sec.intro)}</p>` : ""}
    <ul>${(sec.items || []).map(it => `<li>${md(it.rule)}${(it.examples || []).map(e =>
      `<br><span class="ex">${md(e)}</span>`).join("")}</li>`).join("")}</ul>`).join("");
  const steps = [["study", "1 · Estudiar"], ["gap", `2 · Completar (${c.exercises.length})`]];
  if ((c.translations || []).length) steps.push(["tr", `3 · Traducir (${c.translations.length})`]);
  const header = `<a class="crumb" href="#">← Todos los temas</a>
    <h1>${esc(c.title)}</h1>
    <p class="muted">${esc(c.description || "")}
      ${c.source ? ` <a class="small" href="${esc(c.source)}" target="_blank" rel="noopener">Fuente</a>` : ""}</p>
    <nav class="tabs">${steps.map(([m, label]) =>
      `<a href="#${h}${MODES[m].hash}" ${m === mode ? 'aria-current="page"' : ""}>${label}</a>`).join("")}</nav>`;

  if (mode === "study") {
    const v = c.video;
    app.innerHTML = header + (v
      ? `<video class="lesson" controls preload="metadata" ${v.poster ? `poster="${esc(v.poster)}"` : ""} src="${esc(v.src)}">
          ${v.captions ? `<track kind="subtitles" srclang="es" label="Español" src="${esc(v.captions)}">` : ""}</video>`
      : `<p class="muted small">Todavía no hay vídeo para este tema. Lee las reglas y pasa a los ejercicios.</p>`)
      + `<h2>Reglas</h2><div class="rules">${rules}</div>
      <p><a class="button" href="#${h}${MODES.gap.hash}">Siguiente: completar frases →</a></p>`;
    return;
  }

  const M = MODES[mode];
  const all = c[M.key] || [];
  const skey = M.store(c.id);
  const check = mode === "tr" ? checkTr : checkGap;
  const state = store.load(skey);
  const byId = Object.fromEntries(all.map(x => [x.id, x]));
  let order = state._order && state._order.length === all.length ? state._order : all.map(x => x.id);
  if (!order.every(k => byId[k])) order = all.map(x => x.id);

  const help = mode === "tr"
    ? `Traduce al español. Pasa el ratón por las palabras subrayadas para ver una pista
       (o pulsa <kbd>Alt</kbd>+<kbd>H</kbd>). <kbd>Tab</kbd> o <kbd>Enter</kbd>: comprobar ·
       <kbd>Shift</kbd>+<kbd>Enter</kbd>: mostrar la respuesta · <kbd>Alt</kbd>+<kbd>L</kbd>: escuchar la frase. Si tu traducción es correcta pero no se acepta, pulsa <b>Es correcta</b>.`
    : (c.gapHelp ? esc(c.gapHelp) + "<br>" : "") + `<kbd>Tab</kbd> o <kbd>Enter</kbd>: comprobar y pasar a la siguiente · <kbd>Shift</kbd>+<kbd>Enter</kbd>: mostrar la respuesta · <kbd>Alt</kbd>+<kbd>L</kbd>: escuchar la frase`;

  app.innerHTML = header + `
    <details class="rules"><summary>Reglas</summary>${rules}</details>
    <p class="small muted">${help}</p>
    <div class="bar">
      <span class="stats" id="stats"></span>
      <label class="toggle"><input type="checkbox" id="onlyMistakes"> Solo fallos</label>
      <button id="shuffle">Barajar</button>
      <button id="reset">Reiniciar</button>
    </div>
    <ol class="ex" id="list"></ol>
    <div id="done"></div>`;

  const inputAttrs = `type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"`;
  const list = document.getElementById("list");
  list.innerHTML = order.map((k, i) => {
    const x = byId[k];
    const v = voices[x.id];
    const reveal = `<span class="actions"><button class="reveal" tabindex="-1" title="Mostrar la respuesta (Shift+Enter)" aria-label="Mostrar">👁</button>
      ${v ? `<button class="listen" tabindex="-1" title="Escuchar la frase completa (Alt+L) · voz: ${esc(v.speaker)}" aria-label="Escuchar">🔊</button>` : ""}</span>`;
    if (mode === "tr") {
      return `<li class="tr" data-id="${esc(x.id)}">
        <span class="num">${i + 1}</span>
        <span class="en">${hintHTML(x.en, x.hints)}</span>
        ${reveal}
        <input ${inputAttrs} aria-label="Traducción ${i + 1}">
        <div class="note"><span class="verdict"></span>${x.focus ? `<span class="verb">${esc(x.focus)}</span>` : ""}<span class="expl"></span>
          <button class="accept" tabindex="-1">Es correcta</button></div>
      </li>`;
    }
    const [pre, post] = x.sentence.split("___");
    return `<li data-id="${esc(x.id)}">
      <span class="num">${i + 1}</span>
      <span class="sent">${esc(pre)}<input ${inputAttrs} aria-label="Respuesta ${i + 1}">${x.hint ? ` <span class="base">(${esc(x.hint)})</span>` : ""}${esc(post)}</span>
      ${reveal}
      <div class="note"><span class="verdict"></span>${x.verb || x.trigger ? `<span class="verb">${esc(x.verb || x.trigger)}</span>` : ""}<span class="expl">${esc(x.explanation || "")}</span></div>
    </li>`;
  }).join("");

  const items = [...list.children];

  function alternatives(x, value) {
    const v = normT(value);
    const others = x.answers.filter(a => normT(a) !== v).slice(0, 3);
    return others.length ? "También: " + others.join(" · ") : "";
  }

  function setStatus(li, res, persist = true) {
    const x = byId[li.dataset.id];
    const input = li.querySelector("input");
    const status = res.status;
    const before = ["ok", "bad", "accent", "shown"].find(k => li.classList.contains(k)) || "";
    li.classList.remove("ok", "bad", "accent", "shown");
    if (status) li.classList.add(status);
    li.querySelector(".verdict").textContent =
      { ok: "✓", shown: "Respuesta:", accent: res.msg, bad: res.msg || "✗ Inténtalo otra vez" }[status] || "";
    if (mode === "tr") li.querySelector(".expl").textContent = status === "ok" || status === "shown" ? alternatives(x, input.value) : "";
    const locked = status === "ok" || status === "shown";
    input.readOnly = locked;
    input.tabIndex = locked ? -1 : 0;
    sizeInput(input);
    if (persist) {
      const prev = state[x.id] || {};
      state[x.id] = { value: input.value, status,
                      missed: prev.missed || status === "bad" || status === "shown" || status === "accent" };
      store.save(skey, state);
      // Read the full sentence once it is answered; a wrong translation is not read, as that would give it away.
      const listen = li.querySelector(".listen");
      if (listen && status && status !== before && !(mode === "tr" && status === "bad")) speak(audioSrc(x), listen, false);
    }
    updateStats();
  }

  function sizeInput(input) {
    if (mode === "gap") input.style.width = Math.max(6, input.value.length + 2) + "ch";
  }

  function evaluate(li) {
    const input = li.querySelector("input");
    if (input.readOnly) return;
    setStatus(li, check(input.value, byId[li.dataset.id]));
  }

  function focusNext(li) {
    const next = items.slice(items.indexOf(li) + 1).concat(items)
      .find(n => !n.classList.contains("hidden") && !n.querySelector("input").readOnly);
    if (next) next.querySelector("input").focus();
  }

  function reveal(li) {
    li.querySelector("input").value = byId[li.dataset.id].answers[0];
    setStatus(li, { status: "shown" });
  }

  function updateStats() {
    const n = items.length;
    const count = cls => items.filter(li => li.classList.contains(cls)).length;
    const ok = count("ok"), shown = count("shown"), bad = count("bad");
    const missed = all.filter(x => state[x.id] && state[x.id].missed).length;
    document.getElementById("stats").innerHTML =
      `<b>${ok + shown}</b> / ${n} completadas · ${ok} correctas · ${shown} mostradas · ${bad} pendientes de corregir · ${missed} con algún fallo`;
    document.getElementById("done").innerHTML = n && ok + shown === n
      ? `<div class="done">¡Terminado! ${ok} de ${n} correctas${missed ? `, ${missed} con algún fallo. Marca <b>Solo fallos</b> y pulsa <b>Reiniciar</b> para repetirlas.` : "."}
         ${mode === "gap" && (c.translations || []).length ? `<p><a class="button" href="#${h}${MODES.tr.hash}">Siguiente: traducir →</a></p>` : ""}</div>`
      : "";
  }

  for (const li of items) {
    const input = li.querySelector("input");
    const x = byId[li.dataset.id];
    const saved = state[li.dataset.id];
    if (saved) {
      input.value = saved.value || "";
      setStatus(li, saved.status === "bad" || saved.status === "accent" ? check(input.value, x) : { status: saved.status }, false);
    }
    input.addEventListener("input", () => {
      sizeInput(input);
      // Mark correct or missing accents the moment it matches; other errors only show on leaving the field.
      // An accent hint is only shown here, not saved: it counts as a mistake once the field is left or Enter pressed.
      const r = check(input.value, x);
      if (r.status === "ok") setStatus(li, r);
      else if (r.status === "accent") setStatus(li, r, false);
      else if (li.classList.contains("bad") || li.classList.contains("accent")) setStatus(li, { status: "" }, false);
    });
    input.addEventListener("blur", () => evaluate(li));
    input.addEventListener("keydown", e => {
      if (e.key === "Enter" && e.shiftKey) { e.preventDefault(); reveal(li); focusNext(li); }
      else if (e.key === "Enter") { e.preventDefault(); evaluate(li); if (li.classList.contains("ok")) focusNext(li); }
      else if (e.altKey && e.code === "KeyH") { e.preventDefault(); li.classList.toggle("hints-on"); }
      else if (e.altKey && e.code === "KeyL" && listen) { e.preventDefault(); speak(audioSrc(x), listen); }
    });
    li.querySelector(".reveal").addEventListener("click", () => reveal(li));
    const listen = li.querySelector(".listen");
    // Listening is a hint: keep focus in the input so the unfinished answer isn't checked on blur.
    if (listen) {
      listen.addEventListener("mousedown", e => e.preventDefault());
      listen.addEventListener("click", () => { speak(audioSrc(x), listen); if (!input.readOnly) input.focus(); });
    }
    const accept = li.querySelector(".accept");
    if (accept) accept.addEventListener("click", () => {
      setStatus(li, { status: "ok" });
      state[x.id].missed = false;
      store.save(skey, state);
      updateStats();
      focusNext(li);
    });
  }

  // Touch screens have no hover: tapping a hint word toggles its gloss.
  list.addEventListener("click", e => {
    if (e.target.classList.contains("hint")) { closeHints(e.target); e.target.classList.toggle("open"); }
  });

  const only = document.getElementById("onlyMistakes");
  only.addEventListener("change", () => {
    for (const li of items) {
      const s = state[li.dataset.id];
      li.classList.toggle("hidden", only.checked && !(s && s.missed));
    }
  });

  document.getElementById("reset").addEventListener("click", () => {
    // With "Solo fallos" checked, only the missed sentences are cleared (and stay marked as missed).
    if (only.checked) {
      for (const li of items) if (!li.classList.contains("hidden")) {
        li.querySelector("input").value = "";
        state[li.dataset.id] = { value: "", status: "", missed: true };
        setStatus(li, { status: "" }, false);
      }
      store.save(skey, state);
    } else {
      const btn = document.getElementById("reset");
      if (!btn.dataset.armed) {
        btn.dataset.armed = "1";
        btn.textContent = "¿Borrar todo? Pulsa otra vez";
        setTimeout(() => { delete btn.dataset.armed; btn.textContent = "Reiniciar"; }, 4000);
        return;
      }
      store.clear(skey);
      renderCategory(id, mode);
      return;
    }
    focusNext(items[items.length - 1]);
  });

  document.getElementById("shuffle").addEventListener("click", () => {
    const ids = all.map(x => x.id);
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    state._order = ids; store.save(skey, state);
    renderCategory(id, mode);
  });

  updateStats();
}

// Any other tap, focus change or keypress closes open hint glosses so they don't linger.
const closeHints = except => document.querySelectorAll(".hint.open").forEach(h => h !== except && h.classList.remove("open"));
document.addEventListener("pointerdown", e => { if (!e.target.classList?.contains("hint")) closeHints(); });
document.addEventListener("focusin", () => closeHints());
document.addEventListener("keydown", () => closeHints());

window.addEventListener("hashchange", route);
route();
