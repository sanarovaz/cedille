// Arma las lecciones a partir del curso. Sin interfaz: se prueba aparte.
var Ejercicios = (function () {
  var N = typeof Nucleo !== "undefined" ? Nucleo : require("./nucleo.js");
  function mezclar(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function norm(t) { return N.palabras(t).join(" "); }
  function fichasDe(t) { return t.split(/\s+/).map(function (x) { return x.replace(/^[¿¡«"]+|[.,!?»":;]+$/g, ""); }).filter(Boolean); }
  /** Fichas de la respuesta más algunas que sobran, sacadas de otras frases. */
  function banco(resp, otras, n) {
    var si = fichasDe(resp), ya = {}, extra = []; si.forEach(function (x) { ya[norm(x)] = 1; });
    mezclar(otras).forEach(function (o) { mezclar(fichasDe(o)).slice(0, 2).forEach(function (x) { if (extra.length < n && !ya[norm(x)]) { ya[norm(x)] = 1; extra.push(x); } }); });
    return mezclar(si.concat(extra));
  }
  function deUnidad(u) { return { de: u.f.map(function (f) { return f[0]; }), es: u.f.map(function (f) { return f[1]; }) }; }
  function ordenar(f, u, haciaFr) { var o = deUnidad(u); return { t: "orden", haciaFr: haciaFr, src: haciaFr ? f[1] : f[0], dst: haciaFr ? f[0] : f[1], alts: haciaFr ? f[2] || [] : [], fichas: banco(haciaFr ? f[0] : f[1], (haciaFr ? o.de : o.es).filter(function (x) { return x !== f[0] && x !== f[1]; }), haciaFr ? 3 : 4), clave: f[0], es: f[1] }; }
  function dictado(f) { return { t: "dictado", src: f[0], dst: f[0], clave: f[0], es: f[1] }; }
  function hablar(f) { return { t: "hablar", src: f[0], dst: f[0], clave: f[0], es: f[1] }; }
  function hueco(h) { var p = h[0].split("___"), c = p[0] + h[1] + p[1]; return { t: "hueco", pre: p[0], post: p[1], dst: h[1], ops: mezclar(h[2].split("|").concat(h[1])), clave: c, es: h[3], hueco: h }; }
  function imagen(w, todas) { if (todas.filter(function (x) { return x[2]; }).length < 4) return elegir(w, todas, false); return { t: "imagen", src: w[1], dst: w[0], ops: mezclar(mezclar(todas.filter(function (x) { return x[2] && x[0] !== w[0] && x[1] !== w[1]; })).slice(0, 3).concat([w])).map(function (x) { return { de: x[0], e: x[2] }; }), clave: w[0], es: w[1], palabra: true }; }
  function elegir(w, todas, haciaFr) { var a = haciaFr ? 0 : 1; return { t: "elegir", haciaFr: haciaFr, src: w[1 - a], dst: w[a], ops: mezclar(mezclar(todas.filter(function (x) { return x[0] !== w[0] && x[1] !== w[1]; })).slice(0, 2).concat([w])).map(function (x) { return x[a]; }), clave: w[0], es: w[1], palabra: true }; }
  function oirPalabra(w, todas) { return { t: "oirpal", src: w[0], dst: w[0], ops: mezclar(mezclar(todas.filter(function (x) { return x[0] !== w[0]; })).slice(0, 2).concat([w])).map(function (x) { return x[0]; }), clave: w[0], es: w[1], palabra: true }; }
  /** Palabras nuevas: primero se muestran, después se preguntan. No llevan nota. */
  function vocab(ws) { return { t: "vocab", ws: ws }; }
  /** De memoria y con el artículo: español → francés, sin opciones. */
  function traer(w) { return { t: "traer", src: w[1], dst: w[0], alts: [], clave: w[0], es: w[1], palabra: true }; }
  function escribir(f) { return { t: "escribir", src: f[1], dst: f[0], alts: f[2] || [], clave: f[0], es: f[1] }; }
  function decirla(f) { return { t: "decir", src: f[1], dst: f[0], alts: f[2] || [], clave: f[0], es: f[1] }; }
  /** El mismo hueco, sin opciones a la vista. */
  function forma(h) { var e = hueco(h); e.t = "forma"; delete e.ops; return e; }
  /** La palabra en su frase de ejemplo: [francés, español, emoji, «frase con *palabra*», traducción]. Con verbos partidos no hay un solo hueco. */
  function contexto(w) { var p = (w[3] || "").split("*"); if (p.length !== 3) return traer(w); return { t: "forma", pre: p[0], post: p[2], dst: p[1], clave: w[0], frase: p.join(""), es: w[4], esp: w[1], palabra: true }; }
  /** Palabras nuevas de a tres: verlas con su ejemplo, reconocerlas, usarlas en la frase y al final traerlas de memoria. */
  function nuevas(ws, otras, op) {
    var out = [], fin = [];
    for (var i = 0; i < ws.length; i += 3) {
      var g = ws.slice(i, i + 3); out.push(Object.assign(vocab(g), { nuevas: true }));
      mezclar(g).forEach(function (w, j) { out.push(j % 2 ? oirPalabra(w, otras) : elegir(w, otras, false)); }); mezclar(g).forEach(function (w) { out.push(contexto(w)); }); fin = fin.concat(g);
    }
    return ajustar(out.concat(mezclar(fin).map(traer)), { f: [] }, op || {});
  }
  function extras(n) { return typeof VOCAB !== "undefined" && VOCAB[n - 1] || []; }
  /** Pregunta con opciones sobre algo leído u oído: no va a la memoria. */
  function pregunta(q) { return { t: "pregunta", src: q[0], dst: q[1], ops: mezclar(q[2].split("|").concat(q[1])), sola: true }; }
  /** Entender una frase, leyéndola o sólo de oído. Las otras opciones son las que más se le parecen. */
  function entender(f, u, oido) {
    var mias = N.palabras(f[1]), otras = mezclar(u.f.filter(function (x) { return x[0] !== f[0] && x[1] !== f[1]; })).map(function (x) { var p = N.palabras(x[1]); return { es: x[1], n: p.filter(function (y) { return mias.indexOf(y) >= 0; }).length - Math.abs(p.length - mias.length) * 0.2 }; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 2);
    return { t: "entender", oido: !!oido, src: f[0], dst: f[1], ops: mezclar(otras.map(function (x) { return x.es; }).concat(f[1])), clave: f[0], es: f[1] };
  }
  /** Huecos de unidades anteriores, para que haya que elegir la regla y no sólo aplicarla. */
  function deAntes(previas, n) { return mezclar(previas || []).slice(0, n).map(function (p) { var e = hueco(al(p[0].h)); e.u = p[1]; return e; }); }
  function al(a) { return a[Math.floor(Math.random() * a.length)]; }

  /** Cinco lecciones por unidad, de más ayuda a menos: dos presentan, una junta, una es de oído y voz, y la última es toda de memoria.
      op: sinVoz, sinOir, sinEcon, previas [[unidad, número]], consigna. */
  function leccion(u, n, op) {
    op = op || {}; var w = u.w, f = u.f, h = u.h, x0 = op.sinEcon ? null : u.x, ant = deAntes(op.previas, 3), out;
    if (n <= 1) {
      var a = mezclar(w.slice(n * 6, n * 6 + 6)), g = f.slice(n * 4, n * 4 + 4);
      out = [vocab(a.slice(0, 3)), a[1][2] ? imagen(a[1], w) : elegir(a[1], w, false), traer(a[0]), entender(g[0], u), hueco(h[n ? 1 : 0]), elegir(a[2], w, false), vocab(a.slice(3)), oirPalabra(a[4], w), traer(a[3]), ordenar(g[0], u, true), entender(g[2], u, true), traer(a[1]), n ? hueco(h[2]) : traer(a[2]), hablar(g[1]), ordenar(g[1], u, true), traer(a[5]), entender(g[3], u), traer(a[4]), escribir(g[0])];
    } else if (n === 2) {
      var v = mezclar(w);
      out = [entender(f[8], u), traer(v[0]), hueco(h[3]), entender(f[9], u, true), traer(v[1]), ordenar(f[8], u, true), hueco(h[4]), dictado(f[9]), entender(f[10], u), traer(v[2]), escribir(f[8]), ordenar(f[11], u, true), hablar(f[10]), traer(v[3]), escribir(f[11])];
      if (ant[0]) out.splice(9, 0, ant[0]); if (ant[1]) out.splice(13, 0, ant[1]);
      if (x0) { out.splice(8, 0, vocab([x0.w])); out.splice(11, 0, entender(x0.f, u)); }
    } else if (n === 3) {
      var q = mezclar(f), p = mezclar(w);
      out = [oirPalabra(p[0], w), entender(q[0], u, true), hablar(q[1]), dictado(q[2]), entender(q[3], u, true), decirla(q[1]), dictado(q[4]), oirPalabra(p[1], w), hablar(q[5]), entender(q[6], u, true), decirla(q[5]), dictado(q[7]), decirla(q[0])];
    } else {
      var r = mezclar(f), k = mezclar(h), x = mezclar(w); ant = ant.map(function (e) { var y = forma(e.hueco); y.u = e.u; return y; });
      out = [forma(k[0]), escribir(r[0]), traer(x[0]), decirla(r[1]), forma(k[1]), escribir(r[2]), dictado(r[3]), traer(x[1]), escribir(r[4]), forma(k[2]), decirla(r[5]), traer(x[2]), escribir(r[6])];
      ant.forEach(function (e, i) { out.splice(3 + i * 5, 0, e); }); if (x0) out.splice(9, 0, escribir(x0.f)); 
    }
    return ajustar(out, u, op);
  }
  /** Sin micrófono o sin sonido la lección no se achica: cada ejercicio pasa a su versión escrita. */
  function ajustar(out, u, op) {
    var por = {}; u.f.concat(u.x ? [u.x.f] : []).forEach(function (f) { por[f[0]] = f; });
    return out.map(function (e) {
      var f = por[e.clave] || [e.clave, e.es, e.alts];
      if (op.sinVoz && (e.t === "hablar" || e.t === "decir")) return e.t === "hablar" ? ordenar(f, u, true) : escribir(f);
      if (op.sinOir && e.t === "dictado") return escribir(f); if (op.sinOir && e.t === "oirpal") return traer([e.clave, e.es]); if (op.sinOir && e.oido) e.oido = false; return e;
    });
  }
  /** Repaso: cada recuerdo {de, es, u, palabra} vuelve como el ejercicio que más exige. */
  function repaso(items, unidades, op) {
    op = op || {};
    return items.map(function (it) {
      var u = unidades[it.u] || unidades[1], m = extras(it.u), w = it.p && (u.w.concat(u.x ? [u.x.w] : [], m).filter(function (x) { return x[0] === it.de; })[0] || [it.de, it.es]), f = !it.p && u.f.concat(u.x ? [u.x.f] : []).filter(function (x) { return x[0] === it.de; })[0], h = !it.p && !f && u.h.filter(function (x) { return x[0].replace("___", x[1]) === it.de; })[0], z = Math.random(), e;
      if (w) e = w[3] && z < 0.45 ? contexto(w) : z < 0.8 ? traer(w) : oirPalabra(w, u.w.concat(m)); else if (h) { f = [it.de, it.es]; if (!op.modo) e = forma(h); } else if (!f) return null;
      if (e) return ajustar([e], u, op)[0];
      if (op.modo === "oir") e = z < 0.5 ? entender(f, u, true) : dictado(f); else if (op.modo === "hablar") return z < 0.5 ? hablar(f) : decirla(f);
      else e = z < 0.55 ? escribir(f) : z < 0.8 ? decirla(f) : dictado(f);
      return ajustar([e], u, op)[0];
    }).filter(Boolean);
  }
  /** Para ubicarse: tres ejercicios de la unidad, sin voz ni oído. */
  function sondeo(u) { var f = mezclar(u.f.slice(4)), h = mezclar(u.h); return [ordenar(f[0], u, true), hueco(h[0]), ordenar(f[1], u, true)]; }

  // ---------- Corrección ----------
  var lex = null, DISTINTAS = "a à ou où la là du dû sur sûr des dès".split(" ");
  /** Si lo que escribió es otra palabra del curso, no es un error de tipeo: «mère» no es «père». */
  function existe(p) {
    if (!lex) { lex = {}; function suma(t) { N.palabras(t).forEach(function (y) { lex[y] = 1; }); }
      (typeof CURSO !== "undefined" ? CURSO : []).forEach(function (u) { u.w.concat(u.f).forEach(function (x) { suma(x[0]); }); u.h.forEach(function (x) { suma(x[0] + " " + x[1] + " " + x[2].replace("|", " ")); }); });
      (typeof VOCAB !== "undefined" ? VOCAB : []).forEach(function (u) { u.forEach(function (x) { suma(x[0] + " " + x[3]); }); }); }
    return !!lex[p];
  }
  /** Una letra de más, de menos, cambiada o dada vuelta, sin tocar el final: ahí está la gramática. */
  function tipeo(a, b) {
    if (b.length < 5 || a[0] !== b[0] || a.slice(-2) !== b.slice(-2)) return false; if (a.length === b.length) { var d = []; for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) d.push(i); return d.length === 1 || d.length === 2 && d[1] === d[0] + 1 && a[d[0]] === b[d[1]] && a[d[1]] === b[d[0]]; }
    if (Math.abs(a.length - b.length) !== 1) return false; var l = a.length > b.length ? a : b, s = l === a ? b : a; for (i = 0; i < l.length; i++) if (l.slice(0, i) + l.slice(i + 1) === s) return true; return false;
  }
  /** Ana por Anna: en un nombre no es un error de francés. */
  function doble(t) { return N.pelada(t).replace(/(.)\1/g, "$1"); }
  function apos(t) { return (String(t).match(/['’‘`´]/g) || []).length; }
  /** casi: «acentos», «apostrofo» o «tipeo», para avisar sin marcarlo mal. hueco: ahí a y à sí son respuestas distintas. */
  function escrito(r, validas, hueco) {
    var c = N.comparar(r, validas); if (c.ok) return apos(r) < apos(c.valida) ? { ok: true, casi: "apostrofo", c: c } : { ok: true, c: c }; var letras = 0;
    var pasa = !c.vacia && c.pasos.every(function (p) {
      if (p.ok) return true; if (!p.dijo || !p.va) return false; var a = N.palabras(p.dijo)[0] || "", b = N.palabras(p.va)[0] || "";
      if (N.pelada(a) === N.pelada(b)) return !(hueco && DISTINTAS.indexOf(a) >= 0 && DISTINTAS.indexOf(b) >= 0); if (/^[A-ZÀ-Ý]/.test(p.va) && doble(a) === doble(b)) return true; if (existe(a)) return false; if (tipeo(N.pelada(a), N.pelada(b))) { letras++; return true; } return false;
    });
    return pasa && letras < 2 ? { ok: true, casi: letras ? "tipeo" : "acentos", c: c } : { ok: false, c: c };
  }
  function corregir(e, r) {
    if (e.t === "orden") { var c = N.comparar(r, [e.dst].concat(e.alts)); return { ok: c.ok, c: c }; }
    if (e.t === "dictado") return escrito(r, [e.dst]); if (e.t === "forma") return escrito(r, [e.dst], true); if (e.t === "escribir") return escrito(r, [e.dst].concat(e.alts));
    if (e.t === "traer") {
      var z = escrito(r, [e.dst]), m = /^(le|la|un|une) (.+)$/.exec(e.dst); if (z.ok || !m) return z;
      if (escrito(String(r).replace(/^((le|la|un|une|les)\s+|l['’]\s*)/i, ""), [m[2]]).ok) z.articulo = m[1]; return z;
    }
    if (e.t === "hablar" || e.t === "decir") { c = N.comparar(r, [e.dst].concat(e.alts || [])); return { ok: N.seEntendio(c), c: c }; }
    return { ok: r === e.dst };
  }
  return { leccion: leccion, nuevas: nuevas, extras: extras, pregunta: pregunta, dictado: dictado, hablar: hablar, repaso: repaso, sondeo: sondeo, corregir: corregir, mezclar: mezclar, fichasDe: fichasDe, existe: existe };
})();
if (typeof module !== "undefined") module.exports = Ejercicios;
