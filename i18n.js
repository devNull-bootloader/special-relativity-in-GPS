// this is a minimal EN/DE switch btw
const I18N = {
  en: {
    lang_btn: "Deutsch",
    h1: "Relativistic clock corrections in GPS",
    status_loading: "Loading Python...",
    ready: "Ready",
    calc: "Calculating:",
    error: "Error",
    err_csv: "Could not load the CSV file",
    sec_altitude: "Correction versus altitude",
    btn_altitude: "Compute altitude curve",
    alt_altutude: "Clock correction as a function of altitude",
    sec_comparison: "Comparison of systems",
    btn_comparison: "Compute system comparison",
    alt_comparison: "Comparison of GPS, Galileo, GLONASS and BeiDou",
    sec_bounded: "Bounded effects",
    btn_timeseries: "Compute time series",
    alt_timeseries: "Eccentricity and Sagnac effect over 24 hours",
    sec_derivation: "Step-by-step derivation",
    btn_derivation: "Compute derivation",
    sec_position: "Position error over 24 hours",
    btn_anim: "Compute animation",
    sec_multi: "Time dilation on different orbits",
    sec_bounded_anim: "Bounded effects in motion",
    play: "Play",
    pause: "Pause",
    link_maps: "Einstein-Maps: navigation with relativity error ->",
    back: "Back to the simulations",
    subtitle: "Navigation without relativity correction",
    dest_ph: "Enter destination",
    route: "Route",
    sec_system: "Satellite system",
    sec_mode: "Correction",
    sim_time: "Simulated time",
    sec_drift: "Secular drift",
    ecc: "Eccentricity",
    sagnac: "Sagnac",
    pos_error: "Position error",
    mode_full: "Full",
    mode_sec: "Secular only",
    mode_none: "None",
    leg_true: "True position",
    leg_bel: "Assumed position",
    leg_correct: "Correct route",
    leg_shown: "Displayed route",
    exag: "Show error x50 (not to scale)",
    reset: "Reset simulation",
    note: "1 s = 10 min simulated time. Simplfied: range error of one satellite, mapped onto a position; direction fixed at 45°.",
    corrected: "corrected",
    searching: "Searching...",
    err_geocode: "Address search unavailable",
    err_notfound: "Destination not found",
    err_routing: "Routing unavailable",
    err_noroute: "No route found",
    sec_docs: "Scientific papers",
    doc_derivations: "Full derivations (as PDF)",
    doc_appendices: "Appendices (as PDF)"
  },
  de: {
    lang_btn: "English",
    h1: "Relativistische Uhrkorrekturen im GPS",
    status_loading: "Python wird geladen...",
    ready: "Bereit",
    calc: "Berechne:",
    error: "Fehler",
    err_csv: "CSV konnte nicht geladen werden",
    sec_altitude: "Korrektur über der Höhe",
    btn_altitude: "Höhenkurve berechnen",
    alt_altitude: "Uhrkorrektur in Abhängigkeit von der Höhe",
    sec_comparison: "Vergleich der Systeme",
    btn_comparison: "Systemvergleich berechnen",
    alt_comparison: "Vergleich von GPS, Galileo, GLONASS und BeiDou",
    sec_bounded: "Begrenzte Effekte",
    btn_timeseries: "Zeitreihe berechnen",
    alt_timeseries: "Exzentrizität und Sagnac-Effekt über 24 Stunden",
    sec_derivation: "Herleitung Schritt für Schritt",
    btn_derivation: "Herleitung berechnen",
    sec_position: "Positionsfehler über 24 Stunden",
    btn_anim: "Animation berechnen",
    sec_multi: "Zeitdilatation auf verschiedenen Bahnen",
    sec_bounded_anim: "Begrenzte Effekte in Bewegung",
    play: "Abspielen",
    pause: "Pause",
    link_maps: "Einstein-Maps: Navigation mit Relativitätsfehler ->",
    back: "Zu den Simulationen",
    subtitle: "Navigation ohne Relativitätskorrektur",
    dest_ph: "Ziel eingeben",
    route: "Route",
    sec_system: "Satellitensystem",
    sec_mode: "Korrektur",
    sim_time: "Simulierte Zeit",
    sec_drift: "Säkulare Drift",
    ecc: "Exzentrizität",
    sagnac: "Sagnac",
    pos_error: "Positionsfehler",
    mode_full: "Voll",
    mode_sec: "Nur säkular",
    mode_none: "Keine",
    leg_true: "Wahre Position",
    leg_bel: "Angenommene Position",
    leg_correct: "Richtige Route",
    leg_shown: "Angezeigte Route",
    exag: "Fehler ×50 darstellen (nicht maßstäblich)",
    reset: "Simulation zurücksetzen",
    note: "1 s = 10 min Simulationszeit. Vereinfacht: Entfernungsfehler eines Satelliten, auf eine Position abgebildet; Richtung fest 45°.",
    corrected: "korrigiert",
    searching: "Suche...",
    err_geocode: "Adresssuche nicht erreichbar",
    err_notfound: "Ziel nicht gefunden",
    err_routing: "Routing nicht erreichbar",
    err_noroute: "Keine Route gefunden",
    sec_docs: "Wissenschaftliche Arbeiten",
    doc_derivations: "Vollständige Herleitungen (als PDF)",
    doc_appendices: "Anhänge (als PDF)"
  }
};

let lang = localStorage.getItem("lang") === "de" ? "de" : "en";

function t(key) {
  return I18N[lang][key] ?? I18N.en[key] ?? key;
}

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
    el.alt = t(el.dataset.i18nAlt);
  });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPh);
  });
  const btn = document.getElementById("lang");
  if (btn) btn.textContent = t("lang_btn");
}

function toggleLang() {
  lang = lang === "en" ? "de" : "en";
  localStorage.setItem("lang", lang);
  applyLang();
}

document.getElementById("lang")?.addEventListener("click", toggleLang);
applyLang();
