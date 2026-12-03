(function () {
  "use strict";

  var CODIGO = window.CODIGO_MARCADOR;
  var IMG = window.IMAGENES;
  var REC = window.RECORRIDOS;
  var quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Código del marcador ----------
  document.getElementById("codigo").textContent = CODIGO;
  var enlace = document.getElementById("enlace-marcador");
  enlace.setAttribute("href", CODIGO);
  enlace.addEventListener("click", function (e) {
    e.preventDefault();
    avisar("Arrástralo a la barra de marcadores; aquí no hace nada.");
  });

  var aviso = document.querySelector(".aviso");
  var tAviso;
  function avisar(txt) {
    aviso.textContent = txt;
    aviso.hidden = false;
    clearTimeout(tAviso);
    tAviso = setTimeout(function () { aviso.hidden = true; }, 2600);
  }

  function copiar() {
    var listo = function () { avisar("Código copiado. Pégalo en «URL» con Ctrl + V."); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(CODIGO).then(listo, copiaVieja);
    } else {
      copiaVieja();
    }
    function copiaVieja() {
      var t = document.createElement("textarea");
      t.value = CODIGO;
      t.setAttribute("readonly", "");
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.appendChild(t);
      t.select();
      try { document.execCommand("copy"); listo(); }
      catch (e) { avisar("No se pudo copiar: abre «Ver el código» y cópialo a mano."); }
      document.body.removeChild(t);
    }
  }
  document.querySelectorAll("[data-copiar]").forEach(function (b) { b.addEventListener("click", copiar); });

  // ---------- Visor paso a paso ----------
  var escenario = document.querySelector(".escenario");
  var lienzo = document.querySelector(".lienzo");
  var captura = document.querySelector(".captura");
  var capa = document.querySelector(".capa");
  var panel = document.querySelector(".panel");
  var contador = document.querySelector(".contador");
  var titulo = document.querySelector(".titulo-paso");
  var texto = document.querySelector(".texto-paso");
  var copiarPaso = document.querySelector(".copiar-en-paso");
  var bAnt = document.querySelector(".anterior");
  var bSig = document.querySelector(".siguiente");
  var bAlejar = document.querySelector(".alejar");
  var puntos = document.querySelector(".puntos");
  var pestanas = document.querySelector(".recorridos");

  var claveRec = "marcador";
  var indice = 0;
  var imgActual = null;
  var alejado = false;
  var turno = 0; // invalida animaciones de un paso anterior

  Object.keys(REC).forEach(function (k) {
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("role", "tab");
    b.textContent = REC[k].nombre;
    b.dataset.rec = k;
    b.addEventListener("click", function () { elegirRecorrido(k); });
    pestanas.appendChild(b);
  });

  function elegirRecorrido(k) {
    claveRec = k;
    indice = 0;
    pestanas.querySelectorAll("button").forEach(function (b) {
      b.setAttribute("aria-selected", b.dataset.rec === k ? "true" : "false");
    });
    puntos.innerHTML = "";
    REC[k].pasos.forEach(function () { puntos.appendChild(document.createElement("span")); });
    mostrar();
  }

  function espera(ms) {
    return new Promise(function (r) { setTimeout(r, quieto ? 0 : ms); });
  }

  // Calcula la transformación para acercar la imagen al objetivo.
  function encuadre(img, r, completo) {
    var W = escenario.clientWidth, H = escenario.clientHeight;
    var base = W / img.w;                     // px de pantalla por px de captura con s = 1
    var h = img.h * base;                     // alto de la imagen con s = 1
    var s = 1;
    if (!completo && r) {
      var tw = (r[2] - r[0]) * base, th = (r[3] - r[1]) * base;
      s = Math.min(W * 0.55 / tw, H * 0.42 / th, 2.6);
      s = Math.max(1, s);
    }
    var cx = r && !completo ? (r[0] + r[2]) / 2 * base : W / 2;
    var cy = r && !completo ? (r[1] + r[3]) / 2 * base : h / 2;
    var tx = W / 2 - cx * s;
    tx = Math.min(0, Math.max(W - W * s, tx));
    var ty;
    if (h * s <= H) { ty = (H - h * s) / 2; }
    else { ty = Math.min(0, Math.max(H - h * s, H / 2 - cy * s)); }
    return { s: s, tx: tx, ty: ty };
  }

  function aplicar(t) {
    lienzo.style.setProperty("--s", t.s);
    lienzo.style.transform = "translate(" + t.tx + "px," + t.ty + "px) scale(" + t.s + ")";
  }

  function pct(v, total) { return (v / total * 100) + "%"; }

  function caja(el, r, img) {
    el.style.left = pct(r[0], img.w);
    el.style.top = pct(r[1], img.h);
    el.style.width = pct(r[2] - r[0], img.w);
    el.style.height = pct(r[3] - r[1], img.h);
  }

  var SVG_CURSOR =
    '<svg viewBox="0 0 24 24"><path d="M4 2 L4 20 L9 15.5 L12.2 22 L15 20.7 L11.8 14.3 L18.5 14.3 Z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/>' +
    '<circle class="boton-derecho" cx="19" cy="5" r="4"/></svg>';

  // Prueba a la derecha, a la izquierda, debajo y encima del objetivo; usa la primera que se vea entera.
  function ubicarEtiqueta(et, r, img) {
    var s = parseFloat(lienzo.style.getPropertyValue("--s")) || 1;
    var sep = 14 / s;
    var cy = pct((r[1] + r[3]) / 2, img.h);
    var opciones = [
      { left: "calc(" + pct(r[2], img.w) + " + " + sep + "px)", top: cy, translate: "0 -50%", origen: "left center" },
      { right: "calc(" + pct(img.w - r[0], img.w) + " + " + sep + "px)", top: cy, translate: "0 -50%", origen: "right center" },
      { left: pct((r[0] + r[2]) / 2, img.w), top: "calc(" + pct(r[3], img.h) + " + " + sep + "px)", translate: "-50% 0", origen: "center top" },
      { left: pct((r[0] + r[2]) / 2, img.w), bottom: "calc(" + pct(img.h - r[1], img.h) + " + " + sep + "px)", translate: "-50% 0", origen: "center bottom" },
      { left: pct(r[0], img.w), top: "calc(" + pct(r[1], img.h) + " + " + sep + "px)", translate: "0 0", origen: "left top" }
    ];
    var marco = escenario.getBoundingClientRect();
    var margen = 6;
    et.style.transition = "none";
    et.style.transform = "none";
    for (var i = 0; i < opciones.length; i++) {
      var o = opciones[i];
      et.style.left = o.left || "auto";
      et.style.right = o.right || "auto";
      et.style.top = o.top || "auto";
      et.style.bottom = o.bottom || "auto";
      et.style.translate = o.translate;
      et.style.setProperty("--origen", o.origen);
      var b = et.getBoundingClientRect();
      if (b.left >= marco.left + margen && b.right <= marco.right - margen &&
          b.top >= marco.top + margen && b.bottom <= marco.bottom - margen) { break; }
    }
    void et.offsetWidth;
    et.style.transform = "";
    et.style.transition = "";
  }

  function dibujarSenales(paso, img) {
    capa.innerHTML = "";
    var r = paso.clic;

    var foco = document.createElement("div");
    foco.className = "foco";
    caja(foco, r, img);
    capa.appendChild(foco);

    var marcasNo = (paso.no || []).map(function (q) {
      var d = document.createElement("div");
      d.className = "no";
      caja(d, q, img);
      d.innerHTML = '<svg preserveAspectRatio="none" viewBox="0 0 100 100">' +
        '<rect x="0" y="0" width="100" height="100" rx="6" vector-effect="non-scaling-stroke" stroke-width="3"/>' +
        '<line x1="8" y1="8" x2="92" y2="92" pathLength="1" vector-effect="non-scaling-stroke" stroke-width="4"/>' +
        '<line x1="92" y1="8" x2="8" y2="92" pathLength="1" vector-effect="non-scaling-stroke" stroke-width="4"/></svg>' +
        '<span class="rotulo">NO</span>';
      capa.appendChild(d);
      return d;
    });

    // Etiqueta: a la derecha si cabe, si no a la izquierda o debajo.
    var et = document.createElement("div");
    et.className = "etiqueta";
    et.innerHTML = '<span class="n">' + paso.n + "</span><span>" + paso.etiqueta + "</span>";
    capa.appendChild(et);
    ubicarEtiqueta(et, r, img);

    var cur = document.createElement("div");
    cur.className = "cursor" + (paso.derecho ? " derecho" : "");
    cur.innerHTML = SVG_CURSOR;
    var px = (r[0] + r[2]) / 2, py = (r[1] + r[3]) / 2;
    if (r[2] - r[0] > 250 || r[3] - r[1] > 120) { px = r[0] + Math.min(120, (r[2] - r[0]) / 2); }
    cur.style.left = pct(px, img.w);
    cur.style.top = pct(py, img.h);
    capa.appendChild(cur);

    var onda = document.createElement("div");
    onda.className = "onda";
    onda.style.left = pct(px, img.w);
    onda.style.top = pct(py, img.h);
    capa.appendChild(onda);

    return { foco: foco, no: marcasNo, etiqueta: et, cursor: cur, onda: onda };
  }

  function animarCursor(cur) {
    if (quieto || !cur.animate) { cur.style.opacity = 1; return Promise.resolve(); }
    var s = parseFloat(lienzo.style.getPropertyValue("--s")) || 1;
    var d = 140 / s;
    var a = cur.animate([
      { opacity: 0, transform: "translate(" + d + "px," + d * 0.7 + "px)" },
      { opacity: 1, transform: "translate(" + d * 0.15 + "px," + d * 0.1 + "px)", offset: 0.7 },
      { opacity: 1, transform: "translate(0,0)" }
    ], { duration: 900, easing: "cubic-bezier(.3,.7,.3,1)", fill: "forwards" });
    return a.finished.then(function () {
      cur.style.opacity = 1;
      return cur.animate([
        { transform: "scale(1)" }, { transform: "scale(.78)" }, { transform: "scale(1)" }
      ], { duration: 260, easing: "ease-in-out" }).finished;
    });
  }

  function cargar(src) {
    return new Promise(function (res) {
      var hecho = false;
      function fin() { if (!hecho) { hecho = true; res(); } }
      if (captura.getAttribute("src") === src) {
        if (captura.complete) { fin(); return; }
      } else {
        captura.src = src;
      }
      captura.addEventListener("load", fin, { once: true });
      captura.addEventListener("error", fin, { once: true });
      setTimeout(fin, 4000);
    });
  }

  function mostrar() {
    var mio = ++turno;
    var pasos = REC[claveRec].pasos;
    var paso = pasos[indice];
    var img = IMG[paso.img];

    // Texto
    contador.textContent = REC[claveRec].nombre + " · " + (indice + 1) + " de " + pasos.length;
    titulo.textContent = paso.titulo;
    texto.innerHTML = paso.texto;
    copiarPaso.hidden = !paso.copiar;
    panel.classList.remove("cambia"); void panel.offsetWidth; panel.classList.add("cambia");
    bAnt.disabled = indice === 0 && claveRec === "marcador";
    bSig.textContent = indice === pasos.length - 1 ? siguienteRecorridoNombre() : "Siguiente →";
    puntos.querySelectorAll("span").forEach(function (p, i) { p.classList.toggle("actual", i === indice); });
    captura.alt = paso.titulo;

    // Imagen y señales
    var otraImagen = imgActual !== paso.img;
    var previas = capa.children;
    for (var i = 0; i < previas.length; i++) { previas[i].classList.remove("ver"); previas[i].style.opacity = 0; }

    var cadena = Promise.resolve();
    if (otraImagen) {
      imgActual = paso.img;
      cadena = cadena
        .then(function () { lienzo.classList.add("anima"); lienzo.style.opacity = 0; return espera(imgActual && captura.src ? 250 : 0); })
        .then(function () { return cargar(img.src); })
        .then(function () {
          if (mio !== turno) return;
          lienzo.classList.remove("anima");
          capa.innerHTML = "";
          aplicar(encuadre(img, null, true));
          void lienzo.offsetWidth;
          lienzo.classList.add("anima");
          lienzo.style.opacity = 1;
          return espera(450);
        });
    } else {
      // Misma imagen: asegurar que esté cargada y visible (un clic rápido pudo cortar el fundido anterior).
      cadena = cadena
        .then(function () { return cargar(img.src); })
        .then(function () { lienzo.classList.add("anima"); lienzo.style.opacity = 1; return espera(200); });
    }

    cadena.then(function () {
      if (mio !== turno) return;
      lienzo.classList.add("anima");
      aplicar(encuadre(img, paso.clic, alejado));
      return espera(950);
    }).then(function () {
      if (mio !== turno) return;
      var s = dibujarSenales(paso, img);
      requestAnimationFrame(function () {
        s.foco.classList.add("ver");
        s.no.forEach(function (n, k) { setTimeout(function () { if (mio === turno) n.classList.add("ver"); }, quieto ? 0 : 250 + k * 180); });
      });
      return espera(350).then(function () { return animarCursor(s.cursor); }).then(function () {
        if (mio !== turno) return;
        s.onda.classList.add("ver");
        s.etiqueta.classList.add("ver");
      });
    });
  }

  function siguienteRecorridoNombre() {
    var claves = Object.keys(REC);
    var k = claves.indexOf(claveRec);
    return k < claves.length - 1 ? "Ir a «" + REC[claves[k + 1]].nombre + "» →" : "Volver al inicio ↺";
  }

  function avanzar(d) {
    var claves = Object.keys(REC);
    var pasos = REC[claveRec].pasos;
    var nuevo = indice + d;
    if (nuevo >= pasos.length) {
      var k = claves.indexOf(claveRec);
      elegirRecorrido(claves[(k + 1) % claves.length]);
      return;
    }
    if (nuevo < 0) {
      var j = claves.indexOf(claveRec);
      if (j === 0) return;
      elegirRecorrido(claves[j - 1]);
      indice = REC[claveRec].pasos.length - 1;
      mostrar();
      return;
    }
    indice = nuevo;
    mostrar();
  }

  bSig.addEventListener("click", function () { avanzar(1); });
  bAnt.addEventListener("click", function () { avanzar(-1); });
  document.addEventListener("keydown", function (e) {
    if (e.target.closest("input, textarea, select, [contenteditable]")) return;
    var r = document.getElementById("paso-a-paso").getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    if (e.key === "ArrowRight") { avanzar(1); }
    if (e.key === "ArrowLeft") { avanzar(-1); }
  });

  bAlejar.addEventListener("click", function () {
    alejado = !alejado;
    bAlejar.setAttribute("aria-pressed", alejado ? "true" : "false");
    bAlejar.textContent = alejado ? "Acercar" : "Ver completa";
    var paso = REC[claveRec].pasos[indice];
    lienzo.classList.add("anima");
    aplicar(encuadre(IMG[paso.img], paso.clic, alejado));
  });

  var tRes;
  window.addEventListener("resize", function () {
    clearTimeout(tRes);
    tRes = setTimeout(function () {
      var paso = REC[claveRec].pasos[indice];
      lienzo.classList.remove("anima");
      aplicar(encuadre(IMG[paso.img], paso.clic, alejado));
    }, 120);
  });

  // Precarga de imágenes
  Object.keys(IMG).forEach(function (k) { var i = new Image(); i.src = IMG[k].src; });

  elegirRecorrido("marcador");
})();

// ---------- Demo: arrastrar el botón a la barra ----------
(function () {
  var demo = document.querySelector(".demo-arrastre");
  if (!demo || !demo.animate) return;
  var quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var origen = demo.querySelector(".demo-origen");
  var fantasma = demo.querySelector(".demo-fantasma");
  var cursor = demo.querySelector(".demo-cursor");
  var tapa = demo.querySelector(".demo-tapa");
  var chrome = demo.querySelector(".demo-chrome");
  if (quieto) { tapa.style.opacity = 0; return; }

  function rel(el) {
    var d = demo.getBoundingClientRect(), b = el.getBoundingClientRect();
    return { x: b.left - d.left, y: b.top - d.top, w: b.width, h: b.height };
  }
  function esperar(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function ciclo() {
    var o = rel(origen), c = rel(chrome);
    // destino: el hueco de la barra (82.4 % del ancho, 83 % del alto de la captura)
    var dx = c.x + c.w * 0.83, dy = c.y + c.h * 0.83;
    var f0 = { x: o.x, y: o.y }, f1 = { x: dx - o.w * 0.2, y: dy - o.h / 2 };
    var cOff = { x: o.w * 0.35, y: o.h * 0.55 };
    tapa.style.opacity = 1;
    demo.classList.remove("sobre");
    fantasma.style.opacity = 0;
    var t = function (p, extra) { return "translate(" + p.x + "px," + p.y + "px)" + (extra || ""); };

    // 1) entra el cursor sobre el botón
    return cursor.animate([
      { opacity: 0, transform: t({ x: f0.x + cOff.x + 90, y: f0.y + cOff.y + 40 }) },
      { opacity: 1, transform: t({ x: f0.x + cOff.x, y: f0.y + cOff.y }) }
    ], { duration: 700, easing: "ease-out", fill: "forwards" }).finished
      .then(function () { return esperar(250); })
      .then(function () {
        // 2) "toma" el botón y sube hasta la barra
        fantasma.style.opacity = 1;
        demo.classList.add("sobre");
        var opc = { duration: 1500, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" };
        var a = fantasma.animate([{ transform: t(f0, " scale(1)") }, { transform: t(f0, " scale(1.06) rotate(-3deg)"), offset: .15 }, { transform: t(f1, " scale(.8) rotate(0)") }], opc);
        cursor.animate([{ transform: t({ x: f0.x + cOff.x, y: f0.y + cOff.y }) }, { transform: t({ x: f1.x + cOff.x * .8, y: f1.y + cOff.y * .8 }) }], opc);
        return a.finished;
      })
      .then(function () { return esperar(200); })
      .then(function () {
        // 3) suelta: aparece en la barra
        demo.classList.remove("sobre");
        fantasma.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
        tapa.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
        cursor.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, delay: 600, fill: "forwards" });
        return esperar(2600);
      })
      .then(function () {
        fantasma.style.opacity = 0;
        fantasma.getAnimations().forEach(function (x) { x.cancel(); });
        tapa.getAnimations().forEach(function (x) { x.cancel(); });
        return esperar(400);
      })
      .then(ciclo);
  }

  // empieza cuando la demo se ve
  var io = new IntersectionObserver(function (e) {
    if (e[0].isIntersecting) { io.disconnect(); ciclo(); }
  }, { threshold: .4 });
  io.observe(demo);
})();
