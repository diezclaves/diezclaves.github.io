/* Diez Claves · consentimiento de cookies y Google Tag Manager.
   Nada de Google se carga hasta que la persona pulsa «Aceptar». Antes de eso, Consent Mode
   queda en «denegado» para todo. La elección se guarda solo en este navegador (dc:cookies)
   y se puede cambiar desde el enlace «Cookies» del pie de cada página.
   Se carga en <head>, sin defer, para fijar el consentimiento antes que cualquier etiqueta.
   Las páginas de herramientas (generador y medidor) no cargan este archivo: allí no hay analítica. */
(function () {
  var GTM_ID = "GTM-5J38TJNT";
  var KEY = "dc:cookies";          // "si" | "no" | ausente = sin decidir
  var VERSION = "1";               // subir si cambia lo que se pide, para volver a preguntar

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    functionality_storage: "denied",
    personalization_storage: "denied",
    security_storage: "granted"
  });

  function leer() {
    try {
      var v = localStorage.getItem(KEY) || "";
      var p = v.split("|");
      return p[1] === VERSION ? p[0] : "";
    } catch (e) { return ""; }
  }
  function guardar(v) {
    try { localStorage.setItem(KEY, v + "|" + VERSION + "|" + new Date().toISOString().slice(0, 10)); } catch (e) {}
  }

  var cargado = false;
  function cargarGTM() {
    if (cargado) return;
    cargado = true;
    gtag("consent", "update", { analytics_storage: "granted" });
    window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtm.js?id=" + GTM_ID;
    document.head.appendChild(s);
  }

  // Borra las cookies de Google Analytics de este dominio (al retirar el consentimiento).
  function borrarCookiesGA() {
    var nombres = document.cookie.split(";").map(function (c) { return c.split("=")[0].trim(); });
    var host = location.hostname.replace(/^www\./, "");
    nombres.forEach(function (n) {
      if (!/^(_ga|_gid|_gat|_gcl)/.test(n)) return;
      ["", "; domain=" + host, "; domain=." + host].forEach(function (d) {
        document.cookie = n + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d;
      });
    });
  }

  var estado = leer();
  if (estado === "si") cargarGTM();

  var banner = null;
  function cerrar() { if (banner) { banner.remove(); banner = null; } }

  function mostrar() {
    if (banner) return;
    banner = document.createElement("section");
    banner.className = "cookies";
    banner.setAttribute("role", "region");
    banner.setAttribute("aria-label", "Cookies");
    banner.innerHTML =
      '<p><strong>¿Nos dejas medir las visitas?</strong> Con tu permiso usamos Google Analytics (a través de Google Tag Manager) ' +
      'para saber qué guías se leen y mejorarlas. Instala cookies de Google y no se activa si no aceptas. ' +
      'Lo que escribes en el generador y el medidor nunca se envía. <a href="/privacidad.html#cookies">Más información</a>.</p>' +
      '<div class="cookies-botones">' +
      '<button type="button" data-cookies="no">Rechazar</button>' +
      '<button type="button" data-cookies="si">Aceptar</button>' +
      "</div>";
    banner.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-cookies]");
      if (!b) return;
      var v = b.getAttribute("data-cookies");
      var antes = leer();
      guardar(v);
      cerrar();
      if (v === "si") cargarGTM();
      else if (antes === "si" || cargado) {
        // ya había etiquetas cargadas: se retira el permiso, se borran sus cookies y se recarga limpia
        gtag("consent", "update", { analytics_storage: "denied" });
        borrarCookiesGA();
        location.reload();
      }
    });
    document.body.appendChild(banner);
  }

  function enlacePie() {
    var pie = document.querySelector("body > .wrap > footer, footer");
    if (!pie || pie.querySelector("[data-cookies-ajustes]")) return;
    var a = document.createElement("a");
    a.href = "/privacidad.html#cookies";
    a.textContent = "Cookies";
    a.setAttribute("data-cookies-ajustes", "");
    a.addEventListener("click", function (ev) { ev.preventDefault(); mostrar(); });
    var priv = pie.querySelector('a[href="/privacidad.html"]');
    if (priv && priv.nextSibling) pie.insertBefore(a, priv.nextSibling);
    else pie.appendChild(a);
  }

  function iniciar() {
    enlacePie();
    if (!estado) mostrar();
    var abrir = document.querySelectorAll("[data-cookies-abrir]");
    for (var i = 0; i < abrir.length; i++) abrir[i].addEventListener("click", function (ev) { ev.preventDefault(); mostrar(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
