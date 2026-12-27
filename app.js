"use strict";
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const nav = $(".nav"), menu = $(".menu");
function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  nav.classList.toggle("open", open);
}
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
$$("#navlinks a").forEach(a => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", e => { if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") { setMenu(false); menu.focus() } });
matchMedia("(max-width: 650px)").addEventListener("change", () => setMenu(false));
const scroll = () => nav.classList.toggle("scrolled", window.scrollY > 30); scroll(); addEventListener("scroll", scroll, { passive: true });
function getCountdown(target, now = Date.now()) {
  const remaining = Math.max(0, Math.floor((new Date(target).getTime() - now) / 1000));
  return { days: Math.floor(remaining / 86400), hours: Math.floor(remaining / 3600) % 24, minutes: Math.floor(remaining / 60) % 60, seconds: remaining % 60 };
}
function tick() {
  $$(".countdown").forEach(el => {
    const values = getCountdown(el.dataset.date);
    for (const [key, value] of Object.entries(values)) {
      const number = el.querySelector('[data-unit="' + key + '"]');
      if (number) number.textContent = String(value).padStart(2, "0");
    }
    const note = el.querySelector(".countdown-note");
    if (note) note.textContent = Date.now() >= new Date(el.dataset.date).getTime() ? "Fecha de inicio alcanzada" : "Hasta las 12 h del día de inicio · Argentina";
  });
}
tick(); setInterval(tick, 1000);
const days = {
  lunes: [["Después de las 12:00", "Ingreso, acreditación y alojamiento"], ["Tarde / noche", "Apertura: Es Él · quién es Él"], ["Noche", "Apertura oficial y cena"]],
  martes: [["Mañana", "Soltar I · Lo que dejo atrás"], ["Durante el día", "Taller, aventura y actividades"], ["Tarde / noche", "Soltar II · Un nuevo comienzo"], ["Noche temática", "Mufa Pufa"]],
  miercoles: [["Mañana", "Menguar I · ¿Qué ocupa tu corazón?"], ["Durante el día", "Taller y juegos de integración"], ["Tarde / noche", "Menguar II · ¿Quién sos?"], ["Noche", "Fogón y noche de adoración"]],
  jueves: [["Mañana", "Vale la pena I · ¿Para qué hacemos lo que hacemos?"], ["Durante el día", "Taller, deportes y aventura"], ["Tarde / noche", "Vale la pena II · Respuesta y entrega"], ["Noche", document.body.dataset.camp === "jovenes" ? "Cena de gala (banquete) de cierre" : "Noche de cierre"]],
  viernes: [["Mañana", "Desayuno y plenaria de envío · Mil veces vale la pena"], ["12:00", "Salida del predio"]]
};
const panel = $("#daypanel");
function day(name) {
  const data = days[name]; if (!panel || !data) return;
  $$('[role="tab"]').forEach(b => b.setAttribute("aria-selected", String(b.dataset.day === name)));
  panel.replaceChildren(...data.map(([t, a]) => { const div = document.createElement("div"), span = document.createElement("span"), strong = document.createElement("strong"); span.textContent = t; strong.textContent = a; div.append(span, strong); return div }));
}
$$("[data-day]").forEach(b => b.addEventListener("click", () => day(b.dataset.day))); day("lunes");
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) { const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target) } }), { threshold: .08 }); $$("main section:not(.hero) .section-heading, .manifesto, .experience-list, .lodging-grid, .reg-grid").forEach(el => { el.classList.add("reveal"); io.observe(el) }) }

// Formularios oficiales y último recuento manual de inscripciones informado por el CJN.
const registrationForms = {
  adolescentes: "https://forms.gle/St3mFKwWZCYjnae5A",
  jovenes: "https://forms.gle/GZgy58DgkNhV15ACA"
};
const enrollmentCounts = { adolescentes: 67, jovenes: 74 };
$$("[data-enrolled]").forEach(el => {
  const count = enrollmentCounts[el.dataset.enrolled];
  if (Number.isInteger(count) && count >= 0) el.textContent = count.toLocaleString("es-AR");
});
function getRegistrationUrl(camp) {
  try {
    const url = new URL(registrationForms[camp]);
    if (url.protocol === "https:" && (url.hostname === "forms.gle" ||
      (url.hostname === "docs.google.com" && url.pathname.startsWith("/forms/")))) return url.href;
  } catch { }
  return null;
}
$$("[data-registration]").forEach(control => {
  const url = getRegistrationUrl(control.dataset.registration);
  if (!url) return;
  if (control.tagName === "A") {
    control.href = url;
    control.target = "_blank";
    control.rel = "noopener noreferrer";
  } else {
    control.disabled = false;
    control.addEventListener("click", () => window.open(url, "_blank", "noopener,noreferrer"));
  }
});
$$("[data-registration-status]").forEach(note => {
  if (getRegistrationUrl(note.dataset.registrationStatus)) {
    note.textContent = "Completá tu inscripción en el formulario oficial.";
  }
});

// Galería: navegación por teclado y botones, con enlace a la imagen como alternativa.
const galleryLinks = $$('[data-gallery]'), galleryDialog = $('.memory-dialog');
if (galleryDialog && typeof galleryDialog.showModal === 'function') {
  let galleryIndex = 0, galleryTrigger = null;
  const showPhoto = (index) => {
    galleryIndex = (index + galleryLinks.length) % galleryLinks.length;
    const link = galleryLinks[galleryIndex], photo = galleryDialog.querySelector('.memory-dialog-stage img');
    photo.src = link.href; photo.alt = link.querySelector('img').alt;
    galleryDialog.querySelector('[data-gallery-count]').textContent = (galleryIndex + 1) + ' / ' + galleryLinks.length;
    galleryDialog.querySelector('[data-gallery-caption]').textContent = link.dataset.caption;
  };
  galleryLinks.forEach((link, index) => link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); galleryTrigger = link; showPhoto(index); galleryDialog.showModal();
    galleryDialog.querySelector('[data-gallery-close]').focus();
  }));
  galleryDialog.querySelector('[data-gallery-close]').addEventListener('click', () => galleryDialog.close());
  galleryDialog.querySelector('[data-gallery-prev]').addEventListener('click', () => showPhoto(galleryIndex - 1));
  galleryDialog.querySelector('[data-gallery-next]').addEventListener('click', () => showPhoto(galleryIndex + 1));
  galleryDialog.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); showPhoto(galleryIndex + (e.key === 'ArrowLeft' ? -1 : 1)) }
  });
  galleryDialog.addEventListener('close', () => galleryTrigger?.focus());
  galleryDialog.addEventListener('click', e => { if (e.target === galleryDialog) { const r = galleryDialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) galleryDialog.close() } });
}

// ========================================
// GOOGLE ANALYTICS - UCEA CAMP
// ========================================

(() => {

    const ID = "G-HLBS00BZWJ";
    const CLAVE = "ucea_analytics_consent";

    let analyticsActivo = false;

    const sitioPublicado = [
        "uceacamp.com",
        "www.uceacamp.com"
    ].includes(location.hostname);

    // Protección adicional para adolescentes

    const paginaAdolescentes =
        location.pathname === "/adolescentes.html";

    // Guardar preferencias de privacidad

    function leerPreferencia() {
        try {
            return localStorage.getItem(CLAVE);
        } catch {
            return null;
        }
    }

    function guardarPreferencia(valor) {
        try {
            localStorage.setItem(CLAVE, valor);
        } catch {
            // Permitir la navegación sin almacenamiento
        }
    }

    // Activar Google Analytics

    function iniciarAnalytics() {

        if (analyticsActivo) return;
        if (!sitioPublicado) return;
        if (paginaAdolescentes) return;

        analyticsActivo = true;

        window["ga-disable-" + ID] = false;

        window.dataLayer = window.dataLayer || [];

        window.gtag = function () {
            window.dataLayer.push(arguments);
        };

        gtag("consent", "default", {
            analytics_storage: "denied",
            ad_storage: "denied",
            ad_user_data: "denied",
            ad_personalization: "denied"
        });

        gtag("consent", "update", {
            analytics_storage: "granted"
        });

        gtag("js", new Date());

        gtag("config", ID, {
            allow_google_signals: false,
            allow_ad_personalization_signals: false,
            page_location:
                location.origin + location.pathname
        });

        const script = document.createElement("script");

        script.async = true;

        script.src =
            "https://www.googletagmanager.com/gtag/js?id=" + ID;

        document.head.appendChild(script);
    }

    // Eliminar cookies propias de Analytics

    function eliminarCookiesAnalytics() {

        document.cookie.split(";").forEach(cookie => {

            const nombre =
                cookie.split("=")[0].trim();

            if (!/^_ga(?:_|$)/.test(nombre)) return;

            document.cookie =
                nombre + "=; Max-Age=0; path=/";

            document.cookie =
                nombre + "=; Max-Age=0; path=/; domain=uceacamp.com";
        });
    }

    // Crear aviso de privacidad

    const aviso = document.createElement("section");

    aviso.className = "analytics-aviso";

    aviso.setAttribute(
        "aria-label",
        "Preferencias de privacidad"
    );

    aviso.innerHTML = `

        <div class="analytics-brand">
            ES ÉL<span> CAMP</span>
        </div>

        <strong>Valoramos tu privacidad.</strong>

        <p>
            Utilizamos cookies opcionales para conocer
            las visitas y mejorar tu experiencia
            de navegación.
        </p>

        <div class="analytics-botones">

            <button type="button" id="analytics-aceptar">
                Aceptar
            </button>

            <button type="button" id="analytics-rechazar">
                Rechazar
            </button>

        </div>

        <small>
            Podés modificar tus preferencias
            en cualquier momento.
        </small>

        <a href="privacidad.html"
            class="privacidad-enlace">
            Política de privacidad
        </a>

    `;

    document.body.appendChild(aviso);

    // Preferencias desde el footer

    const preferencias =
        document.createElement("button");

    preferencias.type = "button";

    preferencias.className =
        "analytics-preferencias";

    preferencias.textContent =
        "Preferencias de cookies";

    const footer =
        document.querySelector("footer")
        || document.body;

    footer.appendChild(preferencias);
    if (location.pathname !== "/privacidad.html") {

    const enlacePrivacidad =
        document.createElement("a");

    enlacePrivacidad.href = "privacidad.html";

    enlacePrivacidad.textContent =
        "Política de privacidad";

    enlacePrivacidad.className =
        "privacidad-enlace";

    footer.appendChild(enlacePrivacidad);

}

    // Comprobar consentimiento guardado

    const consentimiento = leerPreferencia();

    aviso.hidden =
        consentimiento !== null
        || paginaAdolescentes;

    if (consentimiento === "aceptado") {
        iniciarAnalytics();
    }

    // Abrir nuevamente las preferencias

    preferencias.addEventListener("click", () => {
        aviso.hidden = false;
    });

    // Aceptar cookies

    document
        .getElementById("analytics-aceptar")
        .addEventListener("click", () => {

            guardarPreferencia("aceptado");

            iniciarAnalytics();

            aviso.hidden = true;
        });

    // Rechazar cookies

    document
        .getElementById("analytics-rechazar")
        .addEventListener("click", () => {

            guardarPreferencia("rechazado");

            window["ga-disable-" + ID] = true;

            eliminarCookiesAnalytics();

            aviso.hidden = true;

            if (analyticsActivo) {
                location.reload();
            }
        });

})();
