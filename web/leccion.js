// Utilidades de pantalla y la lección: un ejercicio por vez, corrección al instante y los errores vuelven al final.
function h(tag, at) {
  var e = document.createElement(tag); at = at || {};
  Object.keys(at).forEach(function (k) { if (at[k] == null || at[k] === false) return; if (k === "c") e.className = at[k]; else if (k === "on") e.addEventListener("click", at[k]); else e.setAttribute(k, at[k] === true ? "" : at[k]); });
  poner(e, Array.prototype.slice.call(arguments, 2)); return e;
}
function poner(e, x) { if (x == null || x === false) return; if (Array.isArray(x)) x.forEach(function (y) { poner(e, y); }); else e.append(x.nodeType ? x : String(x)); }
function llenar(e) { e.replaceChildren(); poner(e, Array.prototype.slice.call(arguments, 1)); return e; }
function ic(n) { var s = document.createElement("span"); s.innerHTML = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + (ICONOS[n] || "") + "</svg>"; return s.firstChild; }
/** El artículo lleva siempre su color: azul el masculino, rojo el femenino. */
function articulo(t) { var m = /^(le|la|un|une) (.+)$/.exec(t); return m ? [h("span", { c: /^(le|un)$/.test(m[1]) ? "masc" : "fem" }, m[1]), " " + m[2]] : t; }
/** Texto con **resaltado**. */
function rico(t) { return t.split("**").map(function (x, i) { return i % 2 ? h("b", x.length < 16 ? { c: "c" } : null, x) : x; }); }
function al(a) { return a[Math.floor(Math.random() * a.length)]; }

// ---------- Voz y sonidos ----------
var vocesDe = [], audio = null;
function vozDe() { if (E.ajustes.voz) return E.ajustes.voz; var b = vocesDe.filter(function (v) { return v.buena; }); if (!b.length) b = vocesDe.filter(function (v) { return !v.robot; }); return b.length ? al(b).id : ""; }
function decir(t, lento, voz) { return Puente.pedir("hablar", { texto: t, voz: voz || vozDe(), tempo: lento ? 0.3 : 0.47 }).catch(function () {}); }
/** Una voz para cada personaje: la ç lleva la elegida en Ajustes y los demás se reparten el resto. */
function elenco(quienes) {
  var vs = vocesDe.filter(function (v) { return !v.robot; }), b = vs.filter(function (v) { return v.buena; }); if (b.length > 1) vs = b; var m = {}, mia = E.ajustes.voz || (vs[0] || {}).id || "", otras = vs.filter(function (v) { return v.id !== mia; }), i = 0;
  quienes.forEach(function (q) { if (!(q in m)) m[q] = q === "Ç" || !otras.length ? mia : otras[i++ % otras.length].id; }); return m;
}
function callar() { Puente.pedir("callar").catch(function () {}); }
function sonido(k) {
  if (!E.ajustes.sonidos) return;
  try {
    audio = audio || new AudioContext(); var t = audio.currentTime;
    ({ bien: [[660, 0], [990, 0.09]], mal: [[220, 0], [175, 0.12]], par: [[880, 0]], fin: [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36]] })[k].forEach(function (n) {
      var o = audio.createOscillator(), g = audio.createGain(); o.type = k === "mal" ? "triangle" : "sine"; o.frequency.value = n[0]; o.connect(g); g.connect(audio.destination);
      g.gain.setValueAtTime(0, t + n[1]); g.gain.linearRampToValueAtTime(0.16, t + n[1] + 0.015); g.gain.exponentialRampToValueAtTime(0.0008, t + n[1] + 0.32); o.start(t + n[1]); o.stop(t + n[1] + 0.34);
    });
  } catch (e) { /* sin sonido */ }
}
function papelitos() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var c = h("canvas", { c: "pap" }), D = devicePixelRatio || 1, W = innerWidth, H = innerHeight, x, t0 = performance.now(), col = ["#E3262E", "#2F9FB0", "#FFCB2E", "#17130F", "#8ED08A", "#B79AE8"];
  document.body.append(c); c.width = W * D; c.height = H * D; x = c.getContext("2d"); x.scale(D, D);
  var ps = Array.from({ length: 130 }, function () { return { x: W / 2 + (Math.random() - 0.5) * 220, y: H * 0.42, vx: (Math.random() - 0.5) * 15, vy: -7 - Math.random() * 11, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.35, s: 7 + Math.random() * 7, c: al(col) }; });
  (function paso(t) { var v = (t - t0) / 2600; if (v >= 1 || !c.isConnected) { c.remove(); return; } x.clearRect(0, 0, W, H); x.globalAlpha = Math.min(1, (1 - v) * 3); ps.forEach(function (p) { p.vy += 0.42; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.62); x.restore(); }); requestAnimationFrame(paso); })(t0);
}

// ---------- Teclado y ventanas ----------
var tactil = matchMedia("(pointer: coarse)").matches, teclas = {}, lec = document.getElementById("lec"), modal = document.getElementById("modal");
var teo = document.getElementById("teo"), FLECHA = /^Arrow/;
document.addEventListener("keydown", function (ev) {
  var a = document.activeElement, texto = /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName), k = ev.key, libre = lec.hidden && modal.hidden && teo.hidden;
  if ((ev.metaKey || ev.ctrlKey) && !ev.altKey) { if (k === "Enter" && modal.hidden && teclas.saltar) { ev.preventDefault(); teclas.saltar(); } return; }
  if (ev.altKey && !texto) return;
  if (!modal.hidden) { if (k === "Escape" && modal.cerrar) modal.cerrar(); else if (FLECHA.test(k)) { ev.preventDefault(); foco(k, modal); } return; }
  if (k === "Enter" && a.tagName === "BUTTON" && a.matches(":focus-visible")) return;
  if (texto && !/^(Enter|Escape|ArrowUp|ArrowDown)$/.test(k)) return;
  if (libre && E && E.lugar && /^[1-6]$/.test(k)) { ev.preventDefault(); ir(Object.keys(VISTAS)[k - 1]); return; }
  if (texto && k === "Enter" && ev.shiftKey) return;
  if (k === "?" && !teclas.letra) { ev.preventDefault(); ayuda(); return; }
  if (teclas.letra && k.length === 1 && k !== " ") { ev.preventDefault(); teclas.letra(k); return; }
  var t = teclas[k] || k.length === 1 && teclas[k.toLowerCase()];
  if (t) { ev.preventDefault(); if (!ev.repeat || FLECHA.test(k) || k === "Backspace") t(); return; }
  if (FLECHA.test(k) && a.tagName !== "SELECT") { var z = teo.hidden ? lec.hidden ? vista : lec : teo; if (teo.hidden && lec.className === "clase" && !lec.hidden) return; ev.preventDefault(); foco(k, z); }
});
/** Con las flechas se pasa al botón más cercano en esa dirección. */
function foco(k, z) {
  var bs = [].slice.call(z.querySelectorAll("button:not([disabled]):not([tabindex='-1']),input,select")).filter(function (b) { return b.getClientRects().length; }), a = document.activeElement; if (!bs.length) return;
  if (bs.indexOf(a) < 0) { bs[0].focus(); return; }
  var r = a.getBoundingClientRect(), ax = r.left + r.width / 2, ay = r.top + r.height / 2, v = k === "ArrowUp" || k === "ArrowDown", s = k === "ArrowDown" || k === "ArrowRight" ? 1 : -1, mejor = null, m = 1e9;
  bs.forEach(function (b) { if (b === a) return; var q = b.getBoundingClientRect(), dx = q.left + q.width / 2 - ax, dy = q.top + q.height / 2 - ay, d = (v ? dy : dx) * s, l = Math.abs(v ? dx : dy); if (d < 6) return; var c = d + l * (v ? 1.2 : 4); if (c < m) { m = c; mejor = b; } });
  if (mejor) { mejor.focus(); mejor.scrollIntoView({ block: "nearest" }); }
}
/** Tecla escrita en chiquito, al lado de lo que hace. */
function tk(t) { return h("kbd", { c: "tk", "aria-hidden": "true" }, t); }
function ayuda() {
  function g(t, fs) { return [h("h3", null, t), h("dl", null, fs.map(function (f) { return [h("dt", null, f[0].split(" ").map(tk)), h("dd", null, f[1])]; }))]; }
  ventana([h("h2", null, "Todo con el teclado"), h("div", { c: "cols" }, h("div", null, g("En la lección", [["⏎", "Comprobar y seguir"], ["1 2 3", "Elegir una opción"], ["↑ ↓", "Escuchar, y escuchar más lento"], ["Espacio", "Hablar, o elegir la palabra que estás escribiendo"], ["⌫", "Sacar la última palabra"], ["Ctrl+⏎", "No sé, o ahora no"], ["T", "Abrir la teoría, después de responder"], ["M", "Mi respuesta también vale"], ["Esc", "Salir"]])), h("div", null, g("Afuera", [["← →", "Recorrer las ciudades del mapa"], ["⏎", "Subir al tren, o abrir lo elegido"], ["T H V", "Teoría, historia y visita de la ciudad"], ["↑ ↓", "Moverse entre botones"], ["P", "Palabras nuevas"], ["1 6", "Cambiar de sección"]])))], [["Entendido", null]]); modal.firstChild.classList.add("ayu");
}
/** Ventana chica. bts: [texto, acción, clase]. Escape cierra si se puede. */
function ventana(cont, bts, cierra) {
  function cerrar() { modal.hidden = true; llenar(modal); }
  modal.cerrar = cierra === false ? null : cerrar;
  var caja = h("div", { role: "dialog", "aria-modal": "true" }, cont, h("div", { c: "bts" }, bts.map(function (b) { return h("button", { c: "bt " + (b[2] || ""), on: function () { cerrar(); if (b[1]) b[1](); } }, b[0]); })));
  llenar(modal, caja); modal.hidden = false; modal.onclick = function (ev) { if (ev.target === modal && modal.cerrar) cerrar(); }; var p = caja.querySelector(".bts .bt"); if (p) p.focus({ preventScroll: true });
}

// ---------- La lección ----------
/** op: ejercicios, n (unidad, para el paisaje), alFinal(resumen), alSalir, sinRepetir (pruebas). resumen = {bien, total, segundos, primeros:[{e, ok}]}. */
function correrLeccion(op) {
  var cola = op.ejercicios.slice(), total = cola.length, hechos = 0, seguidas = 0, primeros = [], t0 = Date.now(), cerrada = false, sinVoz = false;
  var tira = Viaje.tira(op.n || 1), seg = h("span", { c: "seg", hidden: true }), medio = h("div", { c: "lm" }), pie = h("div", { c: "lb" });
  lec.className = "clase"; lec.hidden = false;
  llenar(lec, tira.el, h("button", { c: "salir", "aria-label": "Salir", on: salir }, ic("x")), seg, medio, pie);
  var pap = document.querySelector("canvas.pap"); if (pap) pap.remove();
  function cerrar() { cerrada = true; teclas = {}; callar(); Puente.pedir("cancelar").catch(function () {}); lec.hidden = true; llenar(lec); }
  function salir() { ventana([h("h2", null, "¿Te bajás del tren?"), h("p", { c: "g" }, "Lo que hiciste en esta lección no se guarda.")], [["Seguir viaje", null], ["Bajarme", function () { cerrar(); op.alSalir(); }, "sec"]]); }
  function siguiente() {
    if (cerrada) return; callar(); teclas = { Escape: salir, t: function () { regla(null); } };
    if (!cola.length) { cerrar(); op.alFinal({ bien: primeros.filter(function (p) { return p.ok; }).length, total: primeros.length, segundos: Math.round((Date.now() - t0) / 1000), primeros: primeros }); return; }
    var e = cola.shift(); if (/^(hablar|decir)$/.test(e.t) && sinVoz) { hechos++; avance(); return siguiente(); }
    mostrar(e);
  }
  /** Abre la teoría donde se explica lo que se acaba de preguntar. */
  function regla(e) { var u = e && e.u || op.n || 1, x = unidad(u), q = e && e.hueco && x ? x.h.indexOf(e.hueco) : -1, t = teoDe(u); if (t) Teoria.abrir(u, { punto: q >= 0 && t.hs ? Math.max(0, t.hs[q]) : 0 }); }
  function avance() { tira.avanzar(hechos / total); seg.hidden = seguidas < 3; seg.textContent = seguidas + " seguidas"; } avance();

  /** Saca de la lección lo que queda de una palabra que ya se sabía. */
  function quitar(k) { var n = cola.length; cola = cola.filter(function (e) { return e.clave !== k; }); total -= n - cola.length; avance(); }
  function mostrar(e) {
    var r = null, listo = false, voz = /^(hablar|decir)$/.test(e.t), escribe = /^(escribir|traer|forma|dictado)$/.test(e.t);
    var comp = h("button", { c: "bt", disabled: true, on: probar }, e.t === "vocab" ? "Seguir" : "Comprobar", tk("⏎")), saltar = h("button", { c: "lk", on: saltea }, voz ? "Ahora no" : "No sé", tk("Ctrl+⏎"));
    tira.animo(true); pie.className = "lb"; llenar(pie, h("div", null, saltar, h("div", { c: "der" }, comp))); teclas.Enter = probar; teclas.saltar = saltea;
    var api = { poner: function (x) { r = x; comp.disabled = x == null || x === ""; }, probar: probar, cerrado: function () { return listo || cerrada; }, terminar: terminar, boton: comp, quitar: quitar };
    llenar(medio, DIBUJA[e.t](e, api)); medio.scrollTop = 0; if (e.t === "vocab") saltar.hidden = true;
    function pasar() { if (listo) return; listo = true; Puente.pedir("cancelar").catch(function () {}); hechos++; avance(); siguiente(); }
    function saltea() { if (listo) return; if (voz) { sinVoz = true; return pasar(); } if (e.t !== "vocab") terminar({ ok: false, nada: true }); }
    function probar() { if (listo || r == null || r === "") { if (!listo && api.vacio) api.vacio(); return; } if (e.t === "vocab") return pasar(); terminar(Ejercicios.corregir(e, r)); }
    function terminar(res) {
      if (listo) return; listo = true; if (document.activeElement) document.activeElement.blur(); if (api.marcar) api.marcar(res);
      var nota = { e: e, ok: res.ok }, otra = null, antes = seguidas; if (!e.vuelta) primeros.push(nota);
      if (res.ok) { hechos++; seguidas++; } else { seguidas = 0; if (op.sinRepetir || (e.vuelta || 0) > 1) hechos++; else { otra = Object.assign({}, e, { vuelta: (e.vuelta || 0) + 1 }); if (otra.fichas) otra.fichas = Ejercicios.mezclar(otra.fichas); cola.push(otra); } }
      avance(); tira.animo(res.ok, true); sonido(res.ok ? "bien" : "mal"); var frase = e.frase || e.clave; if (frase && (escribe || e.t === "decir" || !/^(oirpal|hablar)$/.test(e.t) && !e.oido)) decir(frase);
      var ver = e.t === "hueco" || e.t === "forma" ? frase : e.t === "entender" ? e.src : e.dst, conEs = !e.haciaFr && !/^(escribir|traer|decir|imagen)$/.test(e.t) ? e.es : null, dijo = res.nada ? "" : typeof r === "string" ? r : "";
      var titulo = res.ok ? res.casi === "acentos" ? "Bien, ojo con los acentos" : res.casi === "apostrofo" ? "Bien, pero lleva apóstrofo" : res.casi ? "Bien, con un error de tipeo" : al(["¡Muy bien!", "¡Genial!", "¡Eso!", "¡Perfecto!", "¡Correcto!"]) : voz ? "Casi. Escuchala y probá de nuevo" : res.articulo ? "La palabra está, pero el artículo es " + res.articulo : "La respuesta correcta es";
      var muestra = res.ok ? res.casi || /^(hueco|forma|entender|decir|oirpal|hablar|dictado)$/.test(e.t) || e.t === "traer" ? ver : "" : ver;
      var texto = h("p", { c: "sel" }, !res.ok && res.c && dijo && escribe && e.t !== "forma" ? marcada(res.c) : muestra, conEs && muestra ? h("span", { c: "tr" }, conEs) : null), bots = [];
      var rg = !res.ok && !e.palabra && !e.sola && teoDe(e.u || op.n || 1) ? h("button", { c: "lk", on: function () { regla(e); } }, "La regla", tk("T")) : null, vale = !res.ok && (dijo && escribe || voz) && !op.sinRepetir ? h("button", { c: "lk", on: aceptar }, voz ? "Lo dije bien" : "La mía vale", tk("M")) : null;
      function aceptar() { if (nota.ok) return; nota.ok = true; var k = cola.indexOf(otra); if (k >= 0) { cola.splice(k, 1); hechos++; } seguidas = antes + 1; avance(); tira.animo(true, true); pie.className = "lb ok"; pie.querySelector("h3").textContent = "Anotada como buena"; [vale, rg].forEach(function (b) { if (b) b.remove(); }); }
      pie.className = "lb " + (res.ok ? "ok" : "no");
      llenar(pie, h("div", { role: "status" }, h("div", { style: "min-width:0" }, h("h3", null, titulo), texto), h("div", { c: "der" }, vale, rg, h("button", { c: "bt", on: siguiente }, "Seguir", tk("⏎")))));
      teclas = { Enter: siguiente, Escape: salir, t: function () { regla(e); }, ArrowUp: function () { if (frase) decir(frase); }, ArrowDown: function () { if (frase) decir(frase, true); } }; if (vale) teclas.m = aceptar;
    }
  }
  /** La respuesta correcta, con lo que falló subrayado. */
  function marcada(c) { return c.pasos.filter(function (p) { return p.va; }).map(function (p, i) { return [i ? " " : "", p.ok ? p.va : h("u", null, p.va)]; }); }
  siguiente();
}

// ---------- Cómo se dibuja cada ejercicio ----------
function burbuja(t, suena) { if (suena) oirCon(t); return h("div", { c: "dice" + (t.length > 34 ? " lar" : "") }, suena ? h("button", { c: "son", "aria-label": "Escuchar", on: function () { decir(t); } }, ic("voz")) : null, h("span", { c: "sel" }, t)); }
/** Flecha arriba escucha, abajo más lento: sirven también mientras se escribe. */
function oirCon(t) { teclas.ArrowUp = function () { decir(t); }; teclas.ArrowDown = function () { decir(t, true); }; }
function parlantes(t) { oirCon(t); teclas[" "] = teclas.ArrowUp; setTimeout(function () { decir(t); }, 260); return h("div", { c: "gran" }, h("button", { c: "bt", "aria-label": "Escuchar", on: function () { decir(t); } }, ic("voz"), tk("↑")), h("button", { c: "bt sec", "aria-label": "Escuchar más lento", on: function () { decir(t, true); } }, ic("lento"), tk("↓"))); }
function opciones(ops, e, api, dibujar, clase) {
  var bs = ops.map(function (o, i) { var v = o.de || o; return h("button", { c: clase, on: function () { elegir(i); } }, dibujar(o, i)); });
  function elegir(i) { if (api.cerrado() || !bs[i]) return; var v = ops[i].de || ops[i]; bs.forEach(function (b, j) { b.classList.toggle("on", i === j); }); api.poner(v); if (e.haciaFr || e.t === "imagen" || e.t === "oirpal" || e.t === "hueco") decir(v); if (api.alElegir) api.alElegir(v); }
  ops.forEach(function (o, i) { teclas[i + 1] = function () { elegir(i); }; });
  api.marcar = function (res) { bs.forEach(function (b, i) { var v = ops[i].de || ops[i]; b.disabled = true; if (v === e.dst) b.classList.add("bien"); else if (b.classList.contains("on")) b.classList.add("mal"); b.classList.remove("on"); }); };
  return bs;
}
/** Se arma tocando las palabras o escribiéndolas: con las primeras letras y espacio alcanza. */
function armar(e, api) {
  var puestas = [], pre = "", resp = h("div", { c: "resp" }), ban = h("div", { c: "ban" }), pista = h("p", { c: "pis" });
  function pelar(t) { return N.pelada(N.palabras(t).join("")); }
  function quedan() { var p = pelar(pre), l = e.fichas.map(function (f, i) { return i; }).filter(function (i) { return puestas.indexOf(i) < 0 && pelar(e.fichas[i]).indexOf(p) === 0; }); return l.sort(function (a, b) { return e.fichas[a].length - e.fichas[b].length; }); }
  function mete(i) { puestas.push(i); pre = ""; decir(e.fichas[i]); pintar(); }
  function pintar() {
    var c = pre ? quedan() : [];
    llenar(resp, puestas.map(function (i, k) { return h("button", { c: "fi", tabindex: "-1", on: function () { if (api.cerrado()) return; puestas.splice(k, 1); pintar(); } }, e.fichas[i]); }), pre ? h("span", { c: "pre" }, pre) : null);
    llenar(ban, e.fichas.map(function (f, i) { var u = puestas.indexOf(i) >= 0; return h("button", { c: "fi" + (u ? " usada" : c[0] === i ? " va" : pre && c.indexOf(i) < 0 ? " no" : ""), tabindex: "-1", disabled: u, on: function () { if (!api.cerrado()) mete(i); } }, f); }));
    llenar(pista, pre ? c.length ? ["Espacio pone «" + e.fichas[c[0]] + "»"] : ["Ninguna empieza así. Borrá con ", tk("⌫")] : tactil ? "Tocalas en orden. Para sacar una, tocala arriba" : ["Tocalas, o escribí las primeras letras y ", tk("Espacio")]);
    api.poner(puestas.map(function (i) { return e.fichas[i]; }).join(" "));
  }
  teclas.letra = function (k) { if (api.cerrado() || !/[a-zà-ÿœç]/i.test(k)) return; pre += k; pintar(); };
  teclas[" "] = function () { if (api.cerrado() || !pre) return; var c = quedan(); if (c.length) mete(c[0]); };
  teclas.Backspace = function () { if (api.cerrado()) return; if (pre) pre = pre.slice(0, -1); else puestas.pop(); pintar(); };
  teclas.Enter = function () { if (pre) teclas[" "](); if (!pre) api.probar(); };
  api.marcar = function () { pista.hidden = true; }; pintar(); return [resp, ban, pista];
}
/** Renglón para escribir. Con botones para las letras que no están en el teclado. */
function campo(api, ph, chico) {
  var t = h(chico ? "input" : "textarea", { c: "cam esc" + (chico ? " chi" : ""), placeholder: ph, "aria-label": ph, autocomplete: "off", autocorrect: "off", autocapitalize: "off", spellcheck: "false", lang: "fr", enterkeyhint: "go" });
  t.addEventListener("input", function () { api.poner(t.value.trim()); }); if (!tactil) setTimeout(function () { if (!api.cerrado() && modal.hidden && teo.hidden) t.focus(); }, 60); api.marcar = function () { t.disabled = true; };
  return [t, h("div", { c: "umls" }, ["é", "è", "ê", "à", "ç", "œ", "'"].map(function (l) { return h("button", { c: "fi", tabindex: "-1", on: function () { if (api.cerrado()) return; t.setRangeText(l, t.selectionStart, t.selectionEnd, "end"); t.focus(); api.poner(t.value.trim()); } }, l); }))];
}
var DIBUJA = {
  imagen: function (e, api) { return h("div", { c: "ej" }, h("h2", null, "¿Cuál es «" + e.src + "»?"), h("div", { c: "tars" }, opciones(e.ops, e, api, function (o, i) { return [h("span", null, o.e), h("div", null, articulo(o.de)), h("kbd", null, i + 1)]; }, "tar"))); },
  elegir: function (e, api) { if (!e.haciaFr) setTimeout(function () { decir(e.src); }, 260); return h("div", { c: "ej" }, h("h2", null, e.haciaFr ? "¿Cómo se dice en francés?" : "¿Qué significa?"), burbuja(e.src, !e.haciaFr), h("div", { c: "ops" }, opciones(e.ops, e, api, function (o, i) { return [h("kbd", null, i + 1), o]; }, "op"))); },
  oirpal: function (e, api) { return h("div", { c: "ej" }, h("h2", null, "¿Qué palabra escuchás?"), parlantes(e.src), h("div", { c: "ops" }, opciones(e.ops, e, api, function (o, i) { return [h("kbd", null, i + 1), o]; }, "op"))); },
  hueco: function (e, api) { var u = h("u", null, "\u00a0"); api.alElegir = function (v) { u.textContent = v; }; return h("div", { c: "ej" }, h("h2", null, e.es), h("p", { c: "hue sel" }, e.pre, u, e.post), h("div", { c: "ops fil" }, opciones(e.ops, e, api, function (o, i) { return [h("kbd", null, i + 1), o]; }, "op"))); },
  vocab: function (e, api) {
    api.poner("ok"); teclas.ArrowRight = null; e.ws.forEach(function (w, i) { teclas[i + 1] = function () { decir(w[0]); }; setTimeout(function () { if (!api.cerrado() && teo.hidden) decir(w[0]); }, 300 + i * 1500); });
    // Las que suma cada unidad vienen con un ejemplo, y las que ya sabías se pueden sacar.
    function sabida(w, i, col) { var b = h("button", { c: "lk", tabindex: "-1", on: ya }, "Ya la sé", tk("QWE"[i])); function ya() { if (api.cerrado() || b.disabled) return; b.disabled = true; b.textContent = "Anotada"; col.classList.add("ida"); darPorSabida(w); api.quitar(w[0]); } teclas["qwe"[i]] = ya; return b; }
    return h("div", { c: "ej" + (e.nuevas ? " anc" : "") }, h("h2", null, e.ws.length > 1 ? "Palabras nuevas. En un rato te las pregunto" : "Una palabra nueva"), h("div", { c: "voc" }, e.ws.map(function (w, i) {
      var b = h("button", { on: function () { decir(e.nuevas ? w[3].replace(/\*/g, "") : w[0]); } }, w[2] ? h("span", { c: "emo" }, w[2]) : null, h("b", null, articulo(w[0])), h("small", null, w[1]), e.nuevas ? h("span", { c: "eje" }, rico(w[3].replace(/\*/g, "**")), h("small", null, w[4])) : null, h("kbd", null, i + 1)); if (!e.nuevas) return b;
      teclas[i + 1] = function () { b.click(); }; var col = h("div", null, b); col.append(sabida(w, i, col)); return col;
    })));
  },
  orden: function (e, api) { return h("div", { c: "ej" }, h("h2", null, "Decilo en francés"), burbuja(e.src, false), armar(e, api)); },
  entender: function (e, api) {
    var de = h("div", { hidden: e.oido }, burbuja(e.src, true)); if (e.oido) de = parlantes(e.src); else setTimeout(function () { if (!api.cerrado()) decir(e.src); }, 260);
    return h("div", { c: "ej" }, h("h2", null, e.oido ? "¿Qué dice?" : "¿Qué quiere decir?"), de, h("div", { c: "ops anc" }, opciones(e.ops, e, api, function (o, i) { return [h("kbd", null, i + 1), o]; }, "op")));
  },
  traer: function (e, api) { return h("div", { c: "ej" }, h("h2", null, /^(le|la|un|une|l') ?/.test(e.dst) && /^(el|la|un|una|los|las) /.test(e.src) ? "En francés, con su artículo" : "En francés"), burbuja(e.src, false), campo(api, "Escribila", true)); },
  escribir: function (e, api) { return h("div", { c: "ej" }, h("h2", null, "Escribilo en francés"), burbuja(e.src, false), campo(api, "En francés")); },
  forma: function (e, api) { var c = campo(api, "…", true); c[0].style.width = Math.max(4, e.dst.length + 2) + "ch"; return h("div", { c: "ej" }, h("h2", null, e.es), h("p", { c: "hue fo" }, e.pre, c[0], e.post), e.esp ? h("p", { c: "pis esp" }, e.esp) : null, c[1]); },
  pregunta: function (e, api) { return h("div", { c: "ej" }, h("p", { c: "cons" }, e.src), h("div", { c: "ops anc" }, opciones(e.ops, e, api, function (o, i) { return [h("kbd", null, i + 1), o]; }, "op"))); },
  dictado: function (e, api) { return h("div", { c: "ej" }, h("h2", null, "Escribí lo que escuchás"), parlantes(e.src), campo(api, "En francés")); },
  hablar: function (e, api) {
    var est = "quieto", puede = Puente.puedeOir(), av = h("p", { c: "g avi", role: "status" }), b = h("button", { c: "bt mic", on: tocar }), otro = h("button", { c: "lk", on: conTeclado }, "Usar el teclado"), zona = h("div");
    function pinta() { b.className = "bt mic" + (est === "graba" ? " gr" : ""); b.disabled = est === "lee"; api.boton.hidden = true; llenar(b, est === "lee" ? "Escuchándote…" : [ic("mic"), est === "graba" ? "Terminé" : "Hablar", tk("Espacio")]); }
    /** Si el reconocimiento del navegador falla, queda el renglón: el teclado del celular tiene su propio micrófono. */
    function conTeclado() { Puente.pedir("cancelar"); est = "quieto"; api.boton.hidden = false; b.hidden = otro.hidden = true; delete teclas[" "]; teclas.Enter = api.probar; llenar(zona, campo(api, tactil ? "Tocá acá y usá el micrófono del teclado" : "Decila en voz alta y escribila", false)); var t = zona.querySelector("textarea"); api.marcar = function () { t.disabled = true; }; if (tactil) av.textContent = "El teclado tiene que estar en francés para entenderte."; }
    function falla(x) { if (api.cerrado()) return; est = "quieto"; pinta(); conTeclado(); av.textContent = x.message; }
    function tocar() {
      if (api.cerrado() || est === "lee") return;
      if (est === "quieto") { av.textContent = ""; est = "graba"; pinta(); Puente.pedir("grabar", { alFinal: function () { if (est === "graba") tocar(); } }).catch(falla); return; }
      est = "lee"; pinta(); Puente.pedir("parar").then(function (r) { if (api.cerrado()) return; est = "quieto"; pinta(); if (!r || !r.texto) { av.textContent = "No te escuché. Probá otra vez, más cerca del micrófono."; return; } var c = Ejercicios.corregir(e, r.texto); av.textContent = "Escuché: " + r.texto; api.terminar(c); }, falla);
    }
    api.marcar = function () { b.disabled = true; otro.hidden = true; }; pinta(); if (puede) teclas[" "] = teclas.Enter = tocar; else conTeclado();
    if (e.t === "hablar") setTimeout(function () { if (!api.cerrado() && est === "quieto") decir(e.src); }, 260);
    return h("div", { c: "ej" }, h("h2", null, e.t === "decir" ? "Decilo en francés, en voz alta" : "Repetila en voz alta"), burbuja(e.src, e.t === "hablar"), b, zona, av, otro);
  }
};
DIBUJA.decir = DIBUJA.hablar;
