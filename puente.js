// Todo lo que depende del aparato pasa por acá: guardar, hablar, escuchar y mover el avance.
// Un programa de Windows puede reemplazar este archivo por otro con los mismos pedidos, y sumar «claude».
var Puente = (function () {
  var CLAVE = "cedille", voces = [], alCambiar = null, sint = window.speechSynthesis, Rec = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, ultimo = 0;

  // ---------- Voces ----------
  // Las de Eloquence, en iPhone, suenan a robot. Las que dicen Natural, Premium o mejorada son las buenas.
  var ROBOT = /eloquence|\b(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley|Jacques|Abuela|Abuelo)\b/i, BUENA = /natural|online|premium|enhanced|mejorada|google|neural/i;
  function leerVoces() {
    if (!sint) return; var v = sint.getVoices().filter(function (x) { return /^fr([-_]FR)?$/i.test(x.lang); }); if (!v.length) v = sint.getVoices().filter(function (x) { return /^fr/i.test(x.lang); });
    voces = v.map(function (x) { return { id: x.voiceURI, nombre: x.name.replace(/^Microsoft /, "").replace(/ Online \(Natural\)| - French.*$/g, "").replace(/ \(.*\)$/, ""), buena: BUENA.test(x.name + x.voiceURI), robot: ROBOT.test(x.name + x.voiceURI) }; });
    if (alCambiar) alCambiar(voces);
  }
  if (sint) { leerVoces(); if (sint.addEventListener) sint.addEventListener("voiceschanged", leerVoces); else sint.onvoiceschanged = leerVoces; }
  // El iPhone sólo deja hablar solo a la página después de un primer toque.
  document.addEventListener("click", function abre() { document.removeEventListener("click", abre, true); if (!sint) return; leerVoces(); if (sint.speaking || sint.pending) return; var u = new SpeechSynthesisUtterance(" "); u.volume = 0; u.lang = "fr-FR"; sint.speak(u); }, true);
  function hablar(a) {
    if (!sint || !a.texto) return; var n = ++ultimo, u = new SpeechSynthesisUtterance(a.texto), v = sint.getVoices().filter(function (x) { return x.voiceURI === a.voz; })[0];
    u.lang = "fr-FR"; if (v) { u.voice = v; u.lang = v.lang.replace("_", "-"); } u.rate = a.tempo < 0.4 ? 0.6 : 0.92; sint.cancel();
    // Safari pierde la frase si se la piden en el mismo instante en que corta la anterior.
    setTimeout(function () { if (n === ultimo && !rec) { if (sint.paused) sint.resume(); sint.speak(u); } }, 40);
  }
  function callar() { ultimo++; if (sint) sint.cancel(); }

  // ---------- Micrófono ----------
  var ERR = { "not-allowed": "El navegador no tiene permiso para usar el micrófono. Podés escribirla.", "service-not-allowed": "Este navegador no deja transcribir la voz. Podés usar el teclado.", network: "Para entender tu voz hace falta internet. Podés escribirla.", "audio-capture": "No encontré ningún micrófono. Podés escribirla.", "language-not-supported": "Este navegador no transcribe francés. Podés usar el teclado." };
  function grabar(a) {
    if (!Rec) return Promise.reject(new Error("Este navegador no transcribe la voz. Podés usar el teclado.")); callar(); cancelar();
    return new Promise(function (bien, mal) {
      var r = new Rec(), yo = { r: r, texto: "", error: null, fin: false, espera: null }; rec = yo; r.lang = "fr-FR"; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
      r.onstart = function () { bien(true); };
      r.onresult = function (ev) { yo.texto = [].map.call(ev.results, function (x) { return x[0].transcript; }).join(" ").trim(); };
      r.onerror = function (ev) { if (ev.error === "no-speech" || ev.error === "aborted") return; yo.error = new Error(ERR[ev.error] || "No pude escucharte. Podés escribirla."); yo.error.name = ev.error; mal(yo.error); };
      r.onend = function () { yo.fin = true; if (yo.espera) yo.espera(); else if (rec === yo && a.alFinal) a.alFinal(); };
      try { r.start(); } catch (x) { rec = null; mal(new Error("No pude abrir el micrófono. Podés escribirla.")); }
    });
  }
  function parar() {
    var yo = rec; if (!yo) return Promise.reject(new Error("No había nada grabado.")); 
    return new Promise(function (bien, mal) {
      function listo() { if (rec === yo) rec = null; clearTimeout(t); if (yo.error && !yo.texto) mal(yo.error); else bien({ texto: yo.texto }); }
      var t = setTimeout(function () { try { yo.r.abort(); } catch (x) { /* ya estaba cerrado */ } listo(); }, 3500);
      if (yo.fin) return listo(); yo.espera = listo; try { yo.r.stop(); } catch (x) { listo(); }
    });
  }
  function cancelar() { var yo = rec; rec = null; if (yo && !yo.fin) try { yo.r.abort(); } catch (x) { /* ya estaba cerrado */ } }

  // ---------- Avance ----------
  /** Queda en este aparato, con la copia del último día en que se usó por si algo se rompe. */
  function guardar(a) {
    var antes = localStorage.getItem(CLAVE), d = new Date().toDateString(); if (antes && localStorage.getItem(CLAVE + "-dia") !== d) { localStorage.setItem(CLAVE + "-copia", antes); localStorage.setItem(CLAVE + "-dia", d); }
    localStorage.setItem(CLAVE, a.datos); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
  }
  function cargar() {
    var t = localStorage.getItem(CLAVE); if (t) try { JSON.parse(t); } catch (x) { t = localStorage.getItem(CLAVE + "-copia"); }
    return { voces: voces, datos: t };
  }
  /** En el celular abre el menú de compartir; en la compu baja el archivo. */
  function sacar(a) {
    var f = new File([a.datos], a.nombre, { type: "application/json" });
    if (matchMedia("(pointer: coarse)").matches && navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f] });
    var u = URL.createObjectURL(f), l = document.createElement("a"); l.href = u; l.download = a.nombre; document.body.append(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
  }
  function traer() {
    return new Promise(function (bien, mal) {
      var i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json"; i.hidden = true; document.body.append(i);
      i.addEventListener("change", function () { var f = i.files[0]; i.remove(); if (!f) return bien(null); f.text().then(bien, mal); }); i.addEventListener("cancel", function () { i.remove(); bien(null); }); i.click();
    });
  }
  var HACE = { cargar: cargar, guardar: guardar, hablar: hablar, callar: callar, grabar: grabar, parar: parar, cancelar: cancelar, sacar: sacar, traer: traer };
  function pedir(cmd, args) { if (!HACE[cmd]) return Promise.reject(new Error("La app no conoce el pedido «" + cmd + "».")); return new Promise(function (bien) { bien(HACE[cmd](args || {})); }); }
  return { pedir: pedir, puedeOir: function () { return !!Rec; }, alCambiarVoces: function (f) { alCambiar = f; } };
})();
// Con el teclado del celular abierto, la pantalla útil es más chica que la ventana.
(function () {
  var v = window.visualViewport, r = document.documentElement; if (!v) return; function mide() { r.style.setProperty("--vv", v.height + "px"); r.style.setProperty("--vt", v.offsetTop + "px"); document.body.classList.toggle("tecl", matchMedia("(pointer: coarse)").matches && v.height < window.innerHeight * 0.78); }
  v.addEventListener("resize", mide); v.addEventListener("scroll", mide); mide();
})();
if ("serviceWorker" in navigator && window.isSecureContext) navigator.serviceWorker.register("sw.js").catch(function () {});
