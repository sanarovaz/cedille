// Cédille: el viaje, la práctica, las palabras y los ajustes.
var E = null, N = Nucleo, vista = document.getElementById("vista"), nav = document.getElementById("nav"), actual = "viaje", elegida = null, nueva = null;
function nuevo() { return { v: 1, app: "cedille", lugar: null, hechas: {}, teoria: {}, historias: {}, nuevas: {}, dias: {}, mem: {}, fallos: [], ajustes: { meta: 2, palabras: 6, biologia: true, sonidos: true, escuchar: true, hablar: true, voz: "" } }; }
var gT = null;
function guardar() { clearTimeout(gT); gT = setTimeout(function () { Puente.pedir("guardar", { datos: JSON.stringify(E) }).catch(function (x) { ventana([Viaje.ue(0, true, 92), h("h2", null, "No pude guardar tu avance"), h("p", null, x.message)], [["Entendido", null]]); }); }, 150); }
function dia(t) { var d = new Date(t == null ? Date.now() : t); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
function hace(n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return dia(d.getTime()); }
function racha() { var n = 0, i = E.dias[hace(0)] ? 0 : 1; while (E.dias[hace(i)]) { n++; i++; } return n; }
function unidad(n) { return CURSO[n - 1]; }
function unidades() { var o = {}; for (var i = 1; i <= CURSO.length; i++) if (unidad(i)) o[i] = unidad(i); return o; }
function hechasEn(n) { return E.hechas[n] || 0; }
function recuerdos(f) { return Object.keys(E.mem).map(function (k) { return E.mem[k]; }).filter(f || function () { return true; }); }
function vencidos() { return N.vencidas(recuerdos(), Date.now()); }
/** Unidades ya hechas, para mezclar lo viejo con lo nuevo. */
function previas(n) { var o = []; for (var i = Math.max(1, n - 8); i < n; i++) if (unidad(i)) o.push([unidad(i), i]); return o; }
function opEj() { return { sinVoz: !E.ajustes.hablar, sinOir: !E.ajustes.escuchar, sinEcon: !E.ajustes.biologia }; }
var NUMS = ["cero", "una", "dos", "tres", "cuatro", "cinco"];
function minus(t) { return t.charAt(0).toLowerCase() + t.slice(1); }
/** De 0 a 1: qué parte de lo aprendido en la unidad ya toca repasar. Con eso se despinta la ciudad. */
function olvido(n) { var a = 0, t = 0, ya = Date.now(); recuerdos().forEach(function (m) { if (Viaje.ciudadDe(m.u) !== n) return; t++; if (m.vence <= ya) a++; }); return t ? a / t : 0; }

function ir(v) { actual = v; if (v !== "viaje") elegida = null; teclas = {}; callar(); pintarNav(); vista.className = v === "viaje" ? "via" : ""; vista.scrollTop = 0; llenar(vista, VISTAS[v]()); }
function pintarNav() {
  var n = vencidos().length;
  function b(k, t, i) { return h("button", { "aria-current": actual === k ? "page" : null, "aria-label": t, on: function () { elegida = null; ir(k); } }, h("span", { c: "ico" }, ic(i), k === "practicar" && n ? h("span", { c: "n" }, n > 99 ? "99+" : n) : null), h("span", { c: "nom" }, t)); }
  llenar(nav, b("viaje", "Viaje", "aprender"), b("practicar", "Practicar", "practicar"), b("historias", "Historias", "libro"), b("teoria", "Teoría", "ayuda"), b("palabras", "Palabras", "palabras"), b("ajustes", "Ajustes", "ajustes"));
}

// ---------- El viaje ----------
/** La unidad que muestra una ciudad: en la segunda vuelta, la última que hiciste ahí. */
function unidadEn(c) { return c; }
function vViaje() {
  var n = elegida || Math.min(E.lugar || 1, CURSO.length), m = Viaje.mapa({ lugar: E.lugar || 1, hechas: E.lugar > CURSO.length ? 5 : hechasEn(E.lugar) % 5, olvido: olvido, nueva: nueva, elegida: Viaje.ciudadDe(n), alElegir: toca }); nueva = null;
  function toca(c) { var u = Viaje.ciudadDe(E.lugar) === c ? E.lugar : unidadEn(c); elegida = u === E.lugar ? null : u; ir("viaje"); }
  teclas.ArrowRight = function () { toca(Viaje.ciudadDe(n) % CURSO.length + 1); }; teclas.ArrowLeft = function () { toca((Viaje.ciudadDe(n) + CURSO.length - 2) % CURSO.length + 1); }; teclas.Escape = function () { if (elegida) { elegida = null; ir("viaje"); } };
  return [m, panel(n), estado()];
}
function panel(n) {
  var c = Viaje.ciudadDe(n), L = LUGARES[c - 1], u = unidad(n), t = u.t, k = hechasEn(n), es = n === (E.lugar || 1), ya = n < E.lugar, v = ya ? vencidosEn(c) : [], f = 5 - k, bts = [], txt;
  function bt(x, fn, cl, no) { if (cl == null && !no) teclas.Enter = fn; return h("button", { c: cl == null ? "bt" : cl, disabled: no, on: fn }, x, cl == null && !no ? tk("⏎") : null); }
  function leer() { Teoria.abrir(n); } function ver() { visitar(n); } if (teoDe(n)) teclas.t = leer; if (ya) teclas.v = ver; var bl = teoDe(n) ? h("button", { c: "lk", on: leer }, "Teoría", tk("T")) : null, bv = h("button", { c: "lk", on: ver }, "Visitar", tk("V"));
  function lee() { Historia.abrir(n); } if ((ya || k >= 5)) { teclas.h = lee; var bh = h("button", { c: "lk", on: lee }, "Historia", tk("H")); }
  if (es) {
    txt = k ? f === 1 ? "Falta una lección para llegar." : "Faltan " + NUMS[f] + " lecciones para llegar." : "Son cinco lecciones hasta llegar.";
    bts = [bt(k ? "Seguir viaje" : "Subir al tren", function () { empezar(n, k); }), bl];
    var nw = cuantasNuevas();
    if (nw) { teclas.p = sumarPalabras; bts.push(h("button", { c: "lk", on: sumarPalabras }, nw + " palabras nuevas", tk("P"))); }
  } else if (ya) {
    txt = E.lugar > CURSO.length && n === CURSO.length && !v.length ? "Hasta acá llegan las vías, por ahora. Volvé para que no se despinte nada." : v.length ? (v.length === 1 ? "Se está despintando: hay 1 recuerdo" : "Se está despintando: hay " + v.length + " recuerdos") + " para repasar." : k >= 5 ? "Está bien pintada." : "La salteaste con una prueba.";
    bts = [v.length ? bt("Repintarla", function () { practica(conU(v.slice(0, 14)), c); }) : bt("Practicar", function () { empezar(n, 4, true); }), bh, bl, bv];
  } else { txt = "Si esto ya lo sabés, saltá hasta acá con una prueba corta."; bts = [bt("Hacer la prueba", function () { probarSalto(n); }), bl, bt("Volver a mi lugar", function () { elegida = null; ir("viaje"); }, "lk")]; }
  return h("section", { c: "panel" }, h("small", null, es ? "Próxima parada" : ya ? "Ya pasaste por" : "Más adelante"), h("h1", { c: L.n.length > 8 ? "lar" : L.n.length > 6 ? "med" : "" }, L.n), h("p", null, "Unidad " + n + ": " + minus(t) + ".", h("br"), txt),
    es && u ? h("div", { c: "paradas", "aria-hidden": "true" }, [0, 1, 2, 3, 4].map(function (i) { return h("i", { c: i < k ? "ya" : i === k ? "va" : "" }); })) : null, h("div", { c: "bts" }, bts));
}
function vencidosEn(c) { return vencidos().filter(function (m) { return Viaje.ciudadDe(m.u) === c; }); }
function estado() {
  var r = racha(), hoy = E.dias[dia()] || 0, m = E.ajustes.meta, pint = (E.lugar || 1) - 1;
  function d(a, b) { return h("div", null, h("b", null, a), b); }
  return h("div", { c: "estado" }, d(r === 1 ? "1 día" : r + " días", hoy || !r ? "viajando" : "hacé una hoy"), d(pint + " de " + CURSO.length, pint === 1 ? "ciudad pintada" : "ciudades pintadas"), d(Math.min(hoy, m) + " de " + m, m === 1 ? "lección de hoy" : "lecciones de hoy"));
}
function mostrarCiudad(n, llega, bots) { lec.hidden = false; lec.className = "ciudad"; llenar(lec, Viaje.ciudad(n, { llega: llega, botones: bots })); }
/** Con los números se escuchan las cosas de la ciudad; con S, el saludo, y con D, la palabra del dato. */
function atajosCiudad(n, sal) { teclas = { Enter: sal, Escape: sal, s: function () { lec.querySelector(".sal").click(); }, d: function () { lec.querySelector(".dato button").click(); } }; lec.querySelectorAll(".gl").forEach(function (b, i) { teclas[i + 1] = function () { b.click(); }; }); }
function visitar(n) { function sal() { callar(); lec.hidden = true; llenar(lec); ir(actual); } mostrarCiudad(n, null, h("button", { c: "bt", on: sal }, "Volver al mapa", tk("⏎"))); atajosCiudad(n, sal); decir(LUGARES[Viaje.ciudadDe(n) - 1].s[0]); }
function probarSalto(n) {
  var ej = [], a = Math.max(1, n - 4); for (var i = a; i < n; i++) ej = ej.concat(Ejercicios.sondeo(unidad(i))); ej = Ejercicios.mezclar(ej).slice(0, 10);
  correrLeccion({ ejercicios: ej, n: n, sinRepetir: true, alSalir: volver, alFinal: function (r) {
    var ok = r.total - r.bien <= 2; if (ok) { E.lugar = n; guardar(); sonido("fin"); }
    elegida = null; volver(); ventana([Viaje.ue(ok ? Viaje.ropa(n) : 0, !ok, 110), h("h2", null, ok ? "Próxima parada: " + LUGARES[n - 1].n : "Todavía no"), h("p", { c: "g" }, ok ? "Las ciudades anteriores quedaron pintadas, y podés volver cuando quieras." : "Hiciste " + r.bien + " de " + r.total + ". Seguí desde donde estás y probá más adelante.")], [["Seguir", null]]);
  } });
}
function volver() { ir(actual); }

/** Anota cada palabra y frase en la memoria: así vuelven cuando toca. */
function recordar(primeros, n) {
  primeros.forEach(function (p) {
    var e = p.e; if (!e.clave || e.sola) return; var m = E.mem[e.clave] || { de: e.clave, es: e.esp || e.es, u: p.e.u || n, p: e.palabra ? 1 : 0, creado: Date.now() };
    E.mem[e.clave] = N.repasar(m, p.ok ? 3 : 1, Date.now()); E.fallos = E.fallos.filter(function (x) { return x !== e.clave; }); if (!p.ok) E.fallos.push(e.clave);
  }); E.fallos = E.fallos.slice(-60);
}
function sumarDia() { var antes = racha(), d = dia(), hoy = E.dias[d] || 0; E.dias[d] = hoy + 1; return { nueva: !hoy, racha: racha(), meta: E.dias[d] === E.ajustes.meta, antes: antes }; }
function empezar(n, k, extra) {
  var u = unidad(n), nuevas = 0, T = teoDe(n);
  // Antes de la primera lección va la teoría: practicar una regla que nadie explicó es adivinar.
  if (!k && !extra && T && !E.teoria[n]) return Teoria.abrir(n, { boton: "Subir al tren", fin: function () { E.teoria[n] = 1; guardar(); empezar(n, k); } });
  correrLeccion({ ejercicios: Ejercicios.leccion(u, k, Object.assign(opEj(), { previas: previas(n), sinLibre: 1 })), n: n, alSalir: volver, alFinal: function (r) {
    r.primeros.forEach(function (p) { if (p.e.palabra && !E.mem[p.e.clave]) nuevas++; }); recordar(r.primeros, n);
    var paso = false; if (!extra) { E.hechas[n] = k + 1; if (k === 4) { paso = true; if (E.lugar === n && n <= CURSO.length) E.lugar = n + 1; nueva = Viaje.ciudadDe(n); } }
    var s = sumarDia(); guardar(); elegida = null; actual = "viaje"; if (paso) llegada(n, r, s); else fin(r, s, nuevas);
  } });
}
function pct(r) { return r.total ? Math.round(r.bien / r.total * 100) : 100; }
function reloj(r) { return Math.floor(r.segundos / 60) + ":" + ("0" + r.segundos % 60).slice(-2); }
function cerrarFin(s) { callar(); teclas = {}; lec.hidden = true; llenar(lec); if (s.nueva) festejo(s); else volver(); }
function llegada(n, r, s) {
  function sal() { cerrarFin(s); } sonido("fin"); var sig = n < CURSO.length ? "Seguir a " + LUGARES[n].n : "Seguir viaje";
  function lee() { callar(); Historia.abrir(n, { alSalir: sal }); } var hay = true;
  mostrarCiudad(n, "Unidad terminada, con " + pct(r) + "% de aciertos. Tocá las cosas para escuchar cómo se dicen.", hay ? [h("button", { c: "bt", on: lee }, "Leer la historia", tk("⏎")), h("button", { c: "lk", on: sal }, sig, tk("Esc"))] : h("button", { c: "bt", on: sal }, sig, tk("⏎"))); atajosCiudad(n, sal); if (hay) teclas.Enter = lee; setTimeout(papelitos, 900); setTimeout(function () { if (!lec.hidden) decir(LUGARES[Viaje.ciudadDe(n) - 1].s[0]); }, 1500);
}
/** x: t título, p texto, cerrar qué hacer después, para los finales que no son de una lección. */
function fin(r, s, nuevas, x) {
  x = x || {};
  var p = pct(r), n = E.lugar || 1; sonido("fin"); lec.hidden = false; lec.className = "final"; function cerrar() { if (!x.cerrar) return cerrarFin(s); callar(); teclas = {}; lec.hidden = true; llenar(lec); x.cerrar(); }
  var nw = x.p ? 0 : cuantasNuevas(); function suma() { callar(); teclas = {}; lec.hidden = true; llenar(lec); sumarPalabras(); }
  llenar(lec, h("div", { c: "fin" }, Viaje.ue(Viaje.ropa(n), p < 60, 190), h("h1", null, x.t || (p === 100 ? "Ni un solo error" : p >= 80 ? "¡Bien ahí!" : "Terminaste")), h("p", null, x.p || (p < 80 ? "Lo que te costó vuelve en los repasos." : s.meta ? "Y cumpliste la meta de hoy." : actual === "viaje" && hechasEn(n) ? (hechasEn(n) === 4 ? "Queda una lección para llegar a " : "Quedan " + NUMS[5 - hechasEn(n)] + " lecciones para llegar a ") + LUGARES[Viaje.ciudadDe(n) - 1].n + "." : "Un poco cada día alcanza.")),
    h("div", { c: "dat" }, h("div", null, h("b", null, p + "%"), "aciertos"), h("div", null, h("b", null, reloj(r)), "minutos"), nuevas ? h("div", null, h("b", null, nuevas), nuevas === 1 ? "palabra nueva" : "palabras nuevas") : null), h("div", { c: "bts" }, h("button", { c: "bt", on: cerrar }, "Seguir", tk("⏎")), nw ? h("button", { c: "lk", on: suma }, "Sumar " + nw + " palabras", tk("P")) : null)));
  teclas = { Enter: cerrar }; if (nw) teclas.p = suma; if (p >= 80) papelitos();
}
function festejo(s) {
  lec.hidden = false; lec.className = "final"; function cerrar() { teclas = {}; lec.hidden = true; llenar(lec); volver(); }
  var dow = (new Date().getDay() + 6) % 7;
  llenar(lec, h("div", { c: "fin" }, Viaje.ue(Viaje.ropa(E.lugar || 1), false, 150), h("h1", null, s.racha === 1 ? "Primer día de viaje" : s.racha + " días viajando"), h("p", null, s.racha === 1 ? "Volvé mañana y ya son dos." : "Volvé mañana para llegar a " + (s.racha + 1) + "."),
    h("div", { c: "sem" }, ["L", "M", "M", "J", "V", "S", "D"].map(function (d, i) { return h("div", { c: i === dow ? "hoy" : "" }, h("i", { c: i <= dow && E.dias[hace(dow - i)] ? "si" : "" }, i <= dow && E.dias[hace(dow - i)] ? ic("ok") : null), d); })), h("button", { c: "bt", on: cerrar }, "Seguir", tk("⏎")))); teclas = { Enter: cerrar };
}
// ---------- Palabras nuevas ----------
/** Las que suman las unidades que ya empezaste y todavía no viste: primero las de ahora, después hacia atrás. */
function porSumar() { var o = []; var tope = Math.min(CURSO.length, E.lugar || 1); if (!hechasEn(tope) && E.lugar <= CURSO.length) tope--; for (var u = tope; u > 0; u--) Ejercicios.extras(u).forEach(function (w) { if (!E.mem[w[0]]) o.push([w, u]); }); return o; }
/** Cuántas entran en la próxima tanda, sin pasar las que elegiste por día. */
function cuantasNuevas() { var hoy = E.nuevas.d === dia() ? E.nuevas.n : 0; return Math.min(6, Math.max(0, E.ajustes.palabras - hoy), porSumar().length); }
function anotarNuevas(n) { if (E.nuevas.d !== dia()) E.nuevas = { d: dia(), n: 0 }; E.nuevas.n += n; }
/** libre: aunque ya estén las de hoy. */
function sumarPalabras(libre) {
  var ps = porSumar().slice(0, libre === true ? 6 : cuantasNuevas()); if (!ps.length) return; var u = ps[0][1], ws = ps.map(function (p) { return p[0]; }), ej = Ejercicios.nuevas(ws, unidad(u).w.concat(Ejercicios.extras(u)), opEj());
  ej.forEach(function (e) { ps.forEach(function (p) { if (p[0][0] === e.clave) e.u = p[1]; }); });
  correrLeccion({ ejercicios: ej, n: u, alSalir: volver, alFinal: function (r) { recordar(r.primeros, u); var v = ws.filter(function (w) { return E.mem[w[0]]; }).length; anotarNuevas(v); var s = sumarDia(); guardar(); fin(r, s, v, { cerrar: function () { if (s.nueva) festejo(s); else volver(); } }); } });
}
/** Una palabra que ya sabías entra firme, y vuelve recién dentro de un mes para confirmarlo. */
function darPorSabida(w) { var y = Date.now(), u = 1; VOCAB.forEach(function (x, i) { if (x.indexOf(w) >= 0) u = i + 1; }); E.mem[w[0]] = { de: w[0], es: w[1], u: u, p: 1, creado: y, s: 30, d: 4, visto: y, vence: y + 30 * N.DIA, n: 1 }; guardar(); }

// ---------- Practicar ----------
function practica(ej, c) { if (!ej.length) return; correrLeccion({ ejercicios: ej, n: c || E.lugar || 1, alSalir: volver, alFinal: function (r) { recordar(r.primeros, 1); var s = sumarDia(); guardar(); fin(r, s, 0); } }); }
function conU(items, op) { var us = unidades(), out = Ejercicios.repaso(items, us, Object.assign(opEj(), op || {})); out.forEach(function (e) { var m = E.mem[e.clave]; if (m) e.u = m.u; }); return out; }
function practicarRepaso() { practica(conU(vencidos().slice(0, 14))); }
function frasesVistas(n) { var x = Ejercicios.mezclar(recuerdos(function (m) { return !m.p; })).slice(0, n); return x.length ? x : unidad(1).f.slice(0, 6).map(function (f) { return { de: f[0], es: f[1], u: 1 }; }); }
function ficha(a, b, fn, no) { return h("button", { disabled: no, on: fn }, h("b", null, a), h("small", null, b)); }
function vPracticar() {
  var v = vencidos().length, f = E.fallos.filter(function (k) { return E.mem[k]; }), nw = cuantasNuevas(), hay = porSumar();
  return h("div", { c: "ancho" }, h("h1", null, "Practicar"), h("p", null, "Sin límite: hacé las que quieras."), h("div", { c: "fic" },
    ficha("Repasar", v ? v === 1 ? "1 recuerdo está por borrarse" : v + " recuerdos están por borrarse" : "No hay nada pendiente", practicarRepaso, !v),
    ficha("Palabras nuevas", nw ? nw + " más, de «" + minus(unidad(hay[0][1]).t) + "»" : hay.length ? "Las de hoy ya están. Podés sumar otras 6" : "Ya viste todas las de tus unidades", function () { sumarPalabras(!nw); }, !hay.length),
    ficha("Arreglar errores", f.length ? f.length === 1 ? "1 pendiente" : f.length + " pendientes" : "No tenés pendientes", function () { practica(conU(f.slice(-12).map(function (k) { return E.mem[k]; }))); }, !f.length),
    ficha("Escuchar", "Entender y escribir lo que oís", function () { practica(conU(frasesVistas(10), { modo: "oir", sinOir: false })); }),
    ficha("Hablar", "Decir frases en voz alta", function () { practica(conU(frasesVistas(8), { modo: "hablar" })); })));
}

// ---------- Teoría ----------
function vTeoria() {
  var us = []; for (var i = 1; i <= CURSO.length; i++) if (unidad(i)) us.push(i);
  return h("div", { c: "ancho" }, h("h1", null, "Teoría"), h("p", null, "Todo lo que explica el curso, para leer antes o volver cuando dudes."), h("div", { c: "lista" }, us.map(function (n) { return h("button", { c: "uni" + (n === E.lugar ? " va" : ""), on: function () { Teoria.abrir(n); } }, h("b", null, n), h("span", null, h("b", null, unidad(n).t), h("small", null, teoDe(n).p.map(function (p) { return p.t; }).join(". ").replace(/([?…])\. /g, "$1 ")))); })));
}

// ---------- Palabras ----------
function vPalabras() {
  var ps = recuerdos(function (m) { return m.p; }).sort(function (a, b) { return a.de.replace(/^(le |la |une? |l')/, "").localeCompare(b.de.replace(/^(le |la |une? |l')/, ""), "fr"); }), lista = h("div", { c: "lista" }), q = h("input", { c: "cam", type: "search", placeholder: "Buscar en francés o español", "aria-label": "Buscar" });
  function pintar() { var t = q.value.trim().toLowerCase(); llenar(lista, ps.filter(function (p) { return !t || (p.de + " " + p.es).toLowerCase().indexOf(t) >= 0; }).map(function (p) { var z = p.s > 21 ? 4 : p.s > 7 ? 3 : p.s > 2.5 ? 2 : 1; return h("button", { c: "pal", "aria-label": "Escuchar " + p.de, on: function () { decir(p.de); } }, ic("voz"), h("b", null, articulo(p.de)), h("span", null, p.es), h("span", { c: "fza", title: "Qué tan firme la tenés" }, [1, 2, 3, 4].map(function (i) { return h("i", { c: i <= z ? "si" : "" }); }))); })); }
  q.addEventListener("input", pintar); pintar();
  return h("div", { c: "ancho" }, h("h1", null, "Tus palabras"), h("p", null, ps.length ? "Viste " + ps.length + (ps.length === 1 ? " palabra" : " palabras") + ". Tocá una para escucharla." : "Acá se juntan las que vas aprendiendo."), ps.length ? [q, lista] : null);
}

// ---------- Ajustes ----------
/** Vuelve a dibujar sin perder el lugar ni el botón que estaba elegido. */
function refrescar() { var y = vista.scrollTop, i = [].indexOf.call(vista.querySelectorAll("button"), document.activeElement); ir(actual); vista.scrollTop = y; var b = vista.querySelectorAll("button")[i]; if (b) b.focus({ preventScroll: true }); }
function vAjustes() {
  var A = E.ajustes; function sg(k, ops) { return h("div", { c: "sg" }, ops.map(function (o) { return h("button", { "aria-pressed": String(A[k] === o[0]), on: function () { A[k] = o[0]; guardar(); refrescar(); } }, o[1]); })); }
  function f(t, d, x) { return h("div", { c: "aj" }, h("div", null, h("b", null, t), d ? h("small", null, d) : null), x); } var SN = [[true, "Sí"], [false, "No"]], vs = vocesDe.filter(function (v) { return !v.robot; });
  var vz = h("select", { c: "cam", "aria-label": "Voz" }, h("option", { value: "" }, "Variadas"), vs.map(function (v) { return h("option", { value: v.id, selected: A.voz === v.id }, v.nombre); })); vz.addEventListener("change", function () { A.voz = vz.value; guardar(); decir("Bonjour, ça va ?"); });
  return h("div", { c: "ancho" }, h("h1", null, "Ajustes"), h("div", { c: "lista" },
    f("Meta diaria", "Una lección lleva unos 6 minutos", sg("meta", [[1, "1"], [2, "2"], [3, "3"], [5, "5"]])), f("Palabras nuevas por día", "Además de las de cada lección", sg("palabras", [[0, "0"], [6, "6"], [12, "12"], [18, "18"]])), f("Un poco de biología", "Una palabra y una frase por unidad, desde la 2", sg("biologia", SN)),
    f("Ejercicios de hablar", "Los transcribe el navegador, que puede mandar el audio a su propio servicio", sg("hablar", SN)), f("Ejercicios de escuchar", null, sg("escuchar", SN)), f("Sonidos", null, sg("sonidos", SN)),
    f("Voz en francés", vs.length ? "Salen de tu teléfono o tu computadora" : "Este aparato no tiene ninguna", vs.length ? vz : h("button", { c: "bt sec", on: sinVoces }, "Cómo sumar una")),
    f("Llevar mi avance a otro aparato", "Guardá el archivo acá y abrilo allá", h("div", { c: "par2" }, h("button", { c: "bt sec", on: function () { Puente.pedir("sacar", { datos: JSON.stringify(E), nombre: "cedille-avance-" + dia() + ".json" }).catch(function (x) { if (x.name !== "AbortError") aviso("No pude sacar el archivo", x.message); }); } }, "Guardar"), h("button", { c: "bt sec", on: traer }, "Abrir"))),
    tactil ? null : f("Atajos de teclado", "Se puede usar toda la app sin mouse", h("button", { c: "bt sec", on: ayuda }, "Ver")), f("Empezar de nuevo", "Borra el avance de este aparato", h("button", { c: "bt sec", on: function () { ventana([h("h2", null, "¿Borrar todo tu avance?"), h("p", { c: "g" }, "No se puede deshacer. Si querés conservarlo, guardá antes el archivo.")], [["Dejarlo como está", null], ["Borrar", function () { E = nuevo(); guardar(); arrancar(); }, "sec"]]); } }, "Borrar"))));
}
function aviso(t, p) { ventana([Viaje.ue(0, true, 92), h("h2", null, t), h("p", null, p)], [["Entendido", null]]); }
function sinVoces() { ventana([h("h2", null, "Sumar una voz en francés"), h("p", null, "En iPhone: Ajustes, Accesibilidad, Contenido leído, Voces, Francés."), h("p", null, "En Windows: Configuración, Hora e idioma, Voz, Agregar voces, Francés. Edge ya trae varias que suenan muy bien."), h("p", { c: "g" }, "Después cerrá la app y volvé a abrirla.")], [["Entendido", null]]); }
/** Abre un avance guardado en otro aparato, y muestra cuál es cuál antes de pisar el de acá. */
function traer() {
  Puente.pedir("traer").then(function (t) {
    if (!t) return; var d = null; try { d = JSON.parse(t); } catch (x) { d = null; } if (!valido(d)) return aviso("Ese archivo no es de Cédille", "Buscá uno que empiece con «cedille-avance».");
    function res(x) { var ds = Object.keys(x.dias || {}).sort(), n = Object.keys(x.mem || {}).length; return n + (n === 1 ? " recuerdo" : " recuerdos") + (ds.length ? ", última vez el " + ds.pop().split("-").reverse().slice(0, 2).join("/") : ""); }
    ventana([h("h2", null, "¿Usar el avance del archivo?"), h("p", null, h("b", null, "En el archivo: "), res(d) + "."), h("p", null, h("b", null, "En este aparato: "), res(E) + "."), h("p", { c: "g" }, "El de este aparato se reemplaza.")], [["Usar el del archivo", function () { E = completo(d); guardar(); ir("viaje"); }], ["Dejar el de acá", null, "sec"]]);
  }).catch(function (x) { aviso("No pude leer el archivo", x.message); });
}

// ---------- Bienvenida ----------
function bienvenida() { ventana([Viaje.ue(0, false, 130), h("h2", null, "Salut\u00a0! Vamos a Francia"), h("p", { c: "g" }, "Vas a cruzarla en tren, desde Toulouse. El mapa arranca sin pintar, y cada unidad que termines le pone color a una ciudad."), h("p", { c: "g" }, "No hace falta saber nada de francés.")], [["Empezar", function () { E.lugar = 1; guardar(); ir("viaje"); }]], false); }

var VISTAS = { viaje: vViaje, practicar: vPracticar, historias: vHistorias, teoria: vTeoria, palabras: vPalabras, ajustes: vAjustes };
function valido(d) { return !!d && d.app === "cedille" && d.v === 1 && typeof d.mem === "object" && !!d.mem && typeof d.hechas === "object" && !!d.hechas && (d.lugar === null || d.lugar >= 1 && d.lugar <= 99); }
/** Los datos guardados, con lo que les falte si vienen de una versión anterior. */
function completo(d) { var n = nuevo(), x = Object.assign(nuevo(), d); x.ajustes = Object.assign(n.ajustes, d.ajustes); x.lugar = d.lugar ? Math.min(d.lugar, CURSO.length + 1) : null; if (!Array.isArray(x.fallos)) x.fallos = []; ["teoria", "historias", "nuevas", "dias"].forEach(function (k) { if (!x[k] || typeof x[k] !== "object") x[k] = {}; }); return x; }
function arrancar() { if (!E.lugar) { E.lugar = 1; ir("viaje"); E.lugar = null; bienvenida(); } else ir("viaje"); }
Puente.alCambiarVoces(function (v) { vocesDe = v; });
Puente.pedir("cargar").then(function (r) {
  vocesDe = r.voces || []; var d = null; try { d = r.datos ? JSON.parse(r.datos) : null; } catch (x) { d = null; }
  E = valido(d) ? completo(d) : nuevo(); arrancar();
}).catch(function (x) { document.body.replaceChildren(h("div", { c: "fin" }, h("h1", null, "No pude abrir tus datos"), h("p", null, x.message))); });
