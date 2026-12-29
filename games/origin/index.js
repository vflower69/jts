/*! © 2026 Jimothytracker.org. All rights reserved.
 * Jimothy the Raccoon Tracker code and design are protected by copyright. */
// Domain lock: only run on jimothytracker.org and its subdomains. Anywhere else, go to the real site.
(function () {
  var h = String(location.hostname).toLowerCase();
  if (h !== "jimothytracker.org" && !h.endsWith(".jimothytracker.org")) {
    location.replace("https://jimothytracker.org/");
    throw new Error("wrong domain");
  }
})();

// ---------------------------------------------------------
// CONFIG
// ---------------------------------------------------------
const GITHUB_USER = "vflower69";
const GITHUB_REPO = "jts";
const GITHUB_FILE_PATH = "data/jimothy.json";

// Restrict this key in Google Cloud Console (HTTP referrers jimothytracker.org/* and
// www.jimothytracker.org/*; APIs: Maps JavaScript + Places + Maps Static).
const MAPS_KEY = "AIzaSyAlxVpnD3O24HnHep4J4gwWZCHqKG7uewk";

// Optional: Cloudflare Turnstile (spam protection for the sighting form).
// Put your site key here AND verify the token on the server (field "turnstile_token").
const TURNSTILE_SITE_KEY = "";

// Optional: a sound file of your own for the popup, e.g. "/assets/popup.mp3". Empty = silent.
const POPUP_SOUND_URL = "";

// Seasonal items disappear on these dates (UTC midnight)
const BANNER_END = "2027-02-01";
const XMAS_END = "2027-01-05";

const PER_PAGE = 5;

// ---------------------------------------------------------
// Shared helpers (same logic as the Sightings page)
// ---------------------------------------------------------
const TZ = "America/Los_Angeles";

const hourFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", hourCycle: "h23" });

const hourOf = ts => parseInt(hourFmt.format(new Date(ts)), 10) % 24;  // 0-23

const HOODS = [
  ["Ballard", 47.668, -122.384], ["Magnolia", 47.650, -122.400], ["Fremont", 47.651, -122.350],
  ["Phinney Ridge", 47.675, -122.355], ["Greenwood", 47.690, -122.355], ["Green Lake", 47.680, -122.328],
  ["Wallingford", 47.661, -122.336], ["University District", 47.661, -122.313], ["Ravenna", 47.676, -122.302],
  ["Wedgwood", 47.690, -122.290], ["Laurelhurst", 47.660, -122.275], ["Northgate", 47.707, -122.325],
  ["Queen Anne", 47.637, -122.357], ["Seattle Center", 47.6205, -122.3493], ["Belltown", 47.614, -122.345],
  ["South Lake Union", 47.627, -122.337], ["Eastlake", 47.640, -122.325], ["Montlake", 47.640, -122.304],
  ["Capitol Hill", 47.623, -122.322], ["Madison Park", 47.635, -122.278], ["First Hill", 47.608, -122.323],
  ["Central District", 47.608, -122.300], ["Pike Place Market / Waterfront", 47.6097, -122.3425],
  ["Downtown Seattle", 47.606, -122.335], ["Pioneer Square", 47.600, -122.334],
  ["International District", 47.598, -122.324], ["SoDo", 47.580, -122.327], ["Beacon Hill", 47.568, -122.311],
  ["Georgetown", 47.548, -122.322], ["Columbia City", 47.560, -122.286], ["West Seattle", 47.571, -122.386],
  ["Alki", 47.577, -122.410], ["Bellevue", 47.610, -122.201], ["Kirkland", 47.681, -122.209],
  ["Mercer Island", 47.570, -122.222], ["Renton", 47.480, -122.217]
];

function getNeighborhood(lat, lng) {
  const kx = Math.cos(lat * Math.PI / 180);
  let best = null, bestKm = Infinity;
  for (const [name, la, lo] of HOODS) {
    const km = Math.hypot((lng - lo) * 111.32 * kx, (lat - la) * 111.32);
    if (km < bestKm) { bestKm = km; best = name; }
  }
  return bestKm <= 3.5 ? best : "Seattle Area";
}

const HOUR = 3600000, DAY = 86400000;

const toRad = d => d * Math.PI / 180;

const pct = x => Math.round(x * 100) + "%";

function distKm(a, b) {
  const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

function ago(ms) {
  if (ms < HOUR) return Math.max(1, Math.round(ms / 60000)) + " min";
  if (ms < 48 * HOUR) return Math.round(ms / HOUR) + " hours";
  return Math.round(ms / DAY) + " days";
}

function dayFeatures(list) {
  const s = [...list].sort((a, b) => a.timestamp - b.timestamp);
  let km = 0;
  for (let i = 1; i < s.length; i++) km += distKm(s[i - 1], s[i]);
  const share = test => s.filter(test).length / s.length;
  const note = x => (x.note || "").toLowerCase();
  return {
    n: s.length,
    km,
    hoods: new Set(s.map(x => x.hood)).size,
    night: share(x => { const h = hourOf(x.timestamp); return h >= 22 || h <= 5; }),
    water: share(x => /water|bay|pond|lake|beach/.test(note(x))),
    park: share(x => /park|garden|trail/.test(note(x)))
  };
}

function moodFromFeatures(f) {
  if (f.n < 2) return { mood: "Lounging", emoji: "🦝🛋️", reason: "Seen only once, so probably staying close to one spot." };
  if (f.km >= 5 || f.hoods >= 4)
    return { mood: "Adventurous", emoji: "🦝💨", reason: `Covered about ${f.km.toFixed(1)} km across ${f.hoods} neighborhoods.` };
  if (f.night >= 0.5)
    return { mood: "Sleepy", emoji: "🦝😴", reason: `${pct(f.night)} of the sightings were late at night (10 pm to 5 am).` };
  if (f.water >= 0.3)
    return { mood: "Playful", emoji: "🦝🌊", reason: `${pct(f.water)} of the sightings mention water.` };
  if (f.park >= 0.3)
    return { mood: "Chill", emoji: "🦝🌳", reason: `${pct(f.park)} of the sightings mention a park.` };
  if (f.n >= 3 && f.km < 1.5)
    return { mood: "Curious", emoji: "🦝🔍", reason: `${f.n} sightings within ${f.km.toFixed(1)} km: poking around one small area.` };
  return { mood: "Exploring", emoji: "🦝🧭", reason: `Moving steadily: ${f.km.toFixed(1)} km across ${f.hoods} neighborhood${f.hoods === 1 ? "" : "s"}.` };
}

const MOOD_EMOJI = {
  Adventurous: "🦝💨", Curious: "🦝🔍", Sleepy: "🦝😴", Playful: "🦝🌊",
  Chill: "🦝🌳", Exploring: "🦝🧭", Lounging: "🦝🛋️"
};

const $ = id => document.getElementById(id);
const formatWhen = ts =>
  new Date(ts).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: TZ }) + " PT";
const LATLNG_RE = /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/;

// ---------------------------------------------------------
// STATE
// ---------------------------------------------------------
let currentPage = 1;
let allLocations = [];   // newest first
let showingAll = false;
let mapReady = false;
let mapPromise = null;

// ---------------------------------------------------------
// GOOGLE MAPS: loaded only when the map is about to be seen (or used)
// ---------------------------------------------------------
function showMapError() {
  const el = $("map");
  el.textContent = "";
  const p = document.createElement("p");
  p.className = "p-5 text-gray-800";
  p.textContent = "The map couldn't be loaded right now. The sightings list below still works.";
  el.appendChild(p);
}

function ensureMap() {
  if (mapPromise) return mapPromise;
  mapPromise = new Promise((resolve, reject) => {
    window.initMap = () => {
      try { setupMap(); mapReady = true; resolve(); syncMap(); } catch (e) { reject(e); }
    };
    window.gm_authFailure = () => { showMapError(); reject(new Error("Maps key rejected")); };
    const s = document.createElement("script");
    s.src = "https://maps.googleapis.com/maps/api/js?key=" + encodeURIComponent(MAPS_KEY) + "&libraries=places&callback=initMap";
    s.async = true;
    s.onerror = () => reject(new Error("Maps failed to load"));
    document.head.appendChild(s);
  });
  mapPromise.catch(err => { console.error(err); showMapError(); });
  return mapPromise;
}

function setupMap() {
  mapmodule.initMap($("map"));

  // Click the map to choose the sighting location
  mapmodule.getMap().addListener("click", e => {
    mapmodule.placeSingleMarker(e.latLng);
    setLocation(e.latLng.lat(), e.latLng.lng(), "");
  });

  // Place search. Choosing a result fills the box with its coordinates.
  const input = $("locationInput");
  if (google.maps.places && google.maps.places.Autocomplete) {
    const autocomplete = new google.maps.places.Autocomplete(input);
    autocomplete.addListener("place_changed", () => {
      const place = autocomplete.getPlace();
      if (!place || !place.geometry) return;
      const loc = place.geometry.location;
      mapmodule.placeSingleMarker(loc);
      mapmodule.flyTo(loc, 16);
      setLocation(loc.lat(), loc.lng(), place.name || "");
    });
  }
}

function setLocation(lat, lng, placeName) {
  $("locationInput").value = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  $("locationHint").textContent = placeName ? `Selected place: ${placeName}` : "";
}

// Draw whatever the list is currently showing onto the map
function syncMap() {
  if (!mapReady || !allLocations.length) return;
  if (showingAll) {
    mapmodule.drawAllMarkers(allLocations.map(markerData), 0);
  } else {
    const start = (currentPage - 1) * PER_PAGE;
    mapmodule.drawPageMarkers(allLocations.slice(start, start + PER_PAGE).map(markerData), currentPage === 1 ? 0 : -1);
  }
}

// Info-window content is built from text nodes, never HTML
function markerData(loc) {
  const box = document.createElement("div");
  const when = document.createElement("strong");
  when.textContent = `${formatWhen(loc.timestamp)} · ${loc.hood}`;
  const note = document.createElement("div");
  note.textContent = loc.note.trim() || "No note";
  box.append(when, note);
  return { lat: loc.lat, lng: loc.lng, tooltip: box, title: `Sighting in ${loc.hood}` };
}

// ---------------------------------------------------------
// LOAD JOURNAL
// ---------------------------------------------------------
function cleanLocations(list) {
  return list
    .filter(s => s && Number.isFinite(Number(s.lat)) && Number.isFinite(Number(s.lng)) && !Number.isNaN(new Date(s.timestamp).getTime()))
    .map(s => {
      const lat = Number(s.lat), lng = Number(s.lng);
      return { lat, lng, timestamp: new Date(s.timestamp).getTime(), note: typeof s.note === "string" ? s.note : "", hood: getNeighborhood(lat, lng) };
    })
    .sort((a, b) => b.timestamp - a.timestamp);
}

// Data sources, tried in this order. GitHub's raw server sometimes answers 503 for a few
// minutes, so there are fallbacks, a retry, and a copy of the last good list in the browser.
const DATA_URLS = [
  `https://raw.githubusercontent.com/${GITHUB_USER}/${GITHUB_REPO}/main/${GITHUB_FILE_PATH}`,
  `https://${GITHUB_USER}.github.io/${GITHUB_REPO}/${GITHUB_FILE_PATH}`,           // GitHub Pages copy
  `https://cdn.jsdelivr.net/gh/${GITHUB_USER}/${GITHUB_REPO}@main/${GITHUB_FILE_PATH}` // last resort: can be hours old
];
const CACHE_KEY = "jimothyDataV1";
const sleep = ms => new Promise(r => setTimeout(r, ms));

function readCache() {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY));
    return c && Array.isArray(c.locations) ? c : null;
  } catch (_) { return null; }
}
function writeCache(locations) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), locations })); } catch (_) { /* private mode / full */ }
}

async function fetchJson(url, timeoutMs) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctl.signal });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    if (!Array.isArray(data.locations)) throw new Error("Unexpected data format");
    return data.locations;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchLocations(urls) {
  let lastErr = new Error("no data source");
  for (let round = 0; round < 2; round++) {
    for (const url of urls) {
      try { return await fetchJson(url, 7000); }
      catch (e) { lastErr = e; console.warn("Sightings source failed:", url, e.message); }
    }
    if (round === 0) await sleep(1500); // brief pause, then one more pass
  }
  throw lastErr;
}

function applyLocations(rawLocations, keepPosition) {
  allLocations = cleanLocations(rawLocations);
  const totalPages = Math.max(1, Math.ceil(allLocations.length / PER_PAGE));
  if (!keepPosition) { currentPage = 1; showingAll = false; }
  currentPage = Math.min(currentPage, totalPages);
  updateToggleText();
  renderJournalPage();
  renderMoodCard();
}

function setNotice(text) {
  const el = $("journalNotice");
  el.textContent = text;
  el.classList.toggle("hidden", !text);
}

async function loadJournal() {
  const errorEl = $("journalError");
  errorEl.classList.add("hidden");
  setNotice("");

  // Show the last saved list straight away (if any), then refresh it
  const cached = readCache();
  if (cached && !allLocations.length) applyLocations(cached.locations, false);

  try {
    // jsDelivr can be hours old, so it is only used when nothing is saved in this browser
    const fresh = await fetchLocations(cached ? DATA_URLS.slice(0, 2) : DATA_URLS);
    writeCache(fresh);
    if (!cached || JSON.stringify(fresh) !== JSON.stringify(cached.locations)) applyLocations(fresh, !!allLocations.length);
  } catch (err) {
    console.error(err);
    if (allLocations.length) setNotice("The sightings couldn't be refreshed just now, so the last saved list is shown.");
    else errorEl.classList.remove("hidden");
  }
}

// ---------------------------------------------------------
// MOOD CARD (real mood from the last 24 hours of sightings)
// ---------------------------------------------------------
function renderMoodCard() {
  if (!allLocations.length) return;
  const newest = allLocations[0].timestamp;
  const win = allLocations.filter(s => s.timestamp >= newest - DAY);
  const m = moodFromFeatures(dayFeatures(win));
  const age = Date.now() - newest;
  $("moodName").textContent = `${m.emoji} ${m.mood}`;
  $("moodReason").textContent = m.reason + ` Last seen ${ago(age)} ago.`;
}

// ---------------------------------------------------------
// RENDER PAGE
// ---------------------------------------------------------
function renderJournalPage() {
  const list = $("journalList");
  list.textContent = "";

  if (!allLocations.length) {
    const li = document.createElement("li");
    li.className = "p-4 text-gray-800";
    li.textContent = "No sightings have been published yet.";
    list.appendChild(li);
    $("journalPagination").textContent = "";
    return;
  }

  const start = (currentPage - 1) * PER_PAGE;
  const pageItems = allLocations.slice(start, start + PER_PAGE);

  pageItems.forEach((loc, index) => {
    const li = document.createElement("li");
    li.className = "p-4 bg-white rounded shadow";

    const row = document.createElement("div");
    row.className = "flex items-start justify-between gap-3 text-sm";

    const text = document.createElement("div");
    const head = document.createElement("span");
    head.className = "font-semibold";
    head.textContent = `${formatWhen(loc.timestamp)} · ${loc.hood}`;
    const note = document.createElement("p");
    note.className = "text-gray-800";
    note.textContent = loc.note.trim() || "No note.";
    const coords = document.createElement("p");
    coords.className = "text-xs text-[#858481]";
    coords.textContent = `lat ${loc.lat.toFixed(4)}, lng ${loc.lng.toFixed(4)}`;
    text.append(head, note, coords);

    const zoom = document.createElement("button");
    zoom.type = "button";
    zoom.className = "pager-btn zoom-btn flex-shrink-0";
    zoom.innerHTML = ZOOM_ICON; // static icon markup: magnifying glass with a plus
    zoom.setAttribute("aria-label", `Zoom the map to the sighting in ${loc.hood}, ${formatWhen(loc.timestamp)}`);
    zoom.title = "Zoom to this sighting on the map";
    zoom.addEventListener("click", () => {
      $("map").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
      ensureMap().then(() => mapmodule.flyTo({ lat: loc.lat, lng: loc.lng }, 16)).catch(() => {});
    });

    row.append(text, zoom);
    li.appendChild(row);
    list.appendChild(li);

    const glow = () => { if (mapReady) mapmodule.glowMarker(mapmodule.getPageMarker(index)); };
    li.addEventListener("mouseenter", glow);
    zoom.addEventListener("focus", glow);
  });

  renderJournalPagination();
  syncMap();
}

// ---------------------------------------------------------
// PAGINATION
// ---------------------------------------------------------
function updateToggleText() {
  $("toggleAllSightings").textContent = showingAll ? "Show Paginated Sightings On Map" : "Show All Sightings On Map";
}

function goToPage(p) {
  currentPage = p;
  showingAll = false;
  updateToggleText();
  renderJournalPage();
}

const ZOOM_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="6"/><path d="M15 15l5.5 5.5M10 7.2v5.6M7.2 10h5.6"/></svg>';

// Media-player style page controls: |<  <  Page n / N  >  >|
const PAGER_ICONS = {
  first: '<path d="M6 6h2.2v12H6z"/><path d="M19 6v12l-9.5-6z"/>',
  prev: '<path d="M17 6v12l-9.5-6z"/>',
  next: '<path d="M7 6v12l9.5-6z"/>',
  last: '<path d="M15.8 6H18v12h-2.2z"/><path d="M5 6v12l9.5-6z"/>'
};

function renderJournalPagination() {
  const totalPages = Math.max(1, Math.ceil(allLocations.length / PER_PAGE));
  const pagination = $("journalPagination");
  pagination.textContent = "";

  const mk = (kind, label, disabled, onClick) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pager-btn";
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${PAGER_ICONS[kind]}</svg>`; // static icon markup
    b.setAttribute("aria-label", label);
    b.title = label;
    b.disabled = disabled;
    b.addEventListener("click", onClick);
    return b;
  };
  const label = document.createElement("span");
  label.className = "px-2 text-sm text-[#55524d]";
  label.textContent = `Page ${currentPage} / ${totalPages}`;
  pagination.append(
    mk("first", "First page", currentPage <= 1, () => goToPage(1)),
    mk("prev", "Previous page", currentPage <= 1, () => goToPage(currentPage - 1)),
    label,
    mk("next", "Next page", currentPage >= totalPages, () => goToPage(currentPage + 1)),
    mk("last", "Last page", currentPage >= totalPages, () => goToPage(totalPages))
  );
}

$("reloadJournal").addEventListener("click", loadJournal);

$("toggleAllSightings").addEventListener("click", () => {
  showingAll = !showingAll;
  updateToggleText();
  if (!showingAll) { renderJournalPage(); return; }
  $("map").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
  ensureMap().then(syncMap).catch(() => {});
});

// Start loading the map shortly before it scrolls into view
(function lazyMap() {
  const target = $("map");
  if (!("IntersectionObserver" in window)) { ensureMap().catch(() => {}); return; }
  const io = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) { io.disconnect(); ensureMap().catch(() => {}); }
  }, { rootMargin: "400px" });
  io.observe(target);
})();

// ---------------------------------------------------------
// SUBMIT SIGHTING
// ---------------------------------------------------------
const formStatus = $("formStatus");
function setStatus(msg, kind) {
  formStatus.textContent = msg;
  formStatus.className = "text-sm mt-2 " + (kind === "ok" ? "text-green-800" : kind === "error" ? "text-red-700" : "text-gray-700");
}

// no future times
function setMaxTime() {
  const d = new Date(Date.now() - new Date().getTimezoneOffset() * 60000);
  $("timeInput").max = d.toISOString().slice(0, 16);
}
setMaxTime();

let turnstileToken = "";
let turnstileWidget = null;
if (TURNSTILE_SITE_KEY) {
  $("turnstileBox").classList.remove("hidden");
  const s = document.createElement("script");
  s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
  s.async = true;
  s.onload = () => {
    turnstileWidget = window.turnstile.render("#turnstileBox", {
      sitekey: TURNSTILE_SITE_KEY,
      callback: t => { turnstileToken = t; },
      "expired-callback": () => { turnstileToken = ""; }
    });
  };
  document.head.appendChild(s);
}

async function submitSighting(e) {
  e.preventDefault();
  setStatus("", "");

  const m = LATLNG_RE.exec($("locationInput").value);
  const note = $("noteInput").value.trim();
  const time = $("timeInput").value;

  if (!$("locationInput").value.trim()) return setStatus("Please click the map to choose a location.", "error");
  if (!m) return setStatus("The location must be two numbers like: 47.668, -122.384 (click the map to fill it in).", "error");
  // Privacy: keep only 4 decimals (about 11 m) so a home or porch cannot be pinpointed.
  const lat = Math.round(parseFloat(m[1]) * 1e4) / 1e4, lng = Math.round(parseFloat(m[2]) * 1e4) / 1e4;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return setStatus("That latitude or longitude is out of range.", "error");
  if (!time) return setStatus("Please choose the date and time you saw him.", "error");
  const when = new Date(time);
  if (Number.isNaN(when.getTime())) return setStatus("That date and time isn't valid.", "error");
  if (when.getTime() > Date.now() + 60000) return setStatus("The time can't be in the future.", "error");
  if (TURNSTILE_SITE_KEY && !turnstileToken) return setStatus("Please complete the spam check first.", "error");

  const payload = { lat, lng, timestamp: when.toISOString(), note };
  if (TURNSTILE_SITE_KEY) payload.turnstile_token = turnstileToken;

  const btn = $("submitSighting");
  btn.disabled = true;
  setStatus("Sending…", "");
  try {
    const res = await fetch("https://delayedapi.jimothytracker.org", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    let data = {};
    try { data = await res.json(); } catch (_) { /* not JSON */ }

    if (data.success) {
      setStatus("Thank you! Your sighting was received. To protect Jimothy, it will appear on the map and in the list in about 6 hours.", "ok");
      $("noteInput").value = "";
    } else {
      setStatus("Sorry, the sighting wasn't accepted" + (data.error ? ": " + data.error : ".") , "error");
    }
  } catch (err) {
    setStatus("Network error. Please try again in a moment.", "error");
  } finally {
    btn.disabled = false;
    if (TURNSTILE_SITE_KEY && window.turnstile) { turnstileToken = ""; window.turnstile.reset(turnstileWidget); }
  }
}
$("sightingForm").addEventListener("submit", submitSighting);

// ---------------------------------------------------------
// VISIT COUNTER
// ---------------------------------------------------------
fetch("https://counter.jimothytracker.org/")
  .then(r => (r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status))))
  .then(data => { $("visit-meter").textContent = String(data.value).padStart(10, "0"); })
  .catch(err => console.error("Visit counter unavailable", err));

// ---------------------------------------------------------
// CONTACT MODAL + TOAST
// ---------------------------------------------------------
const contactModal = $("contactModal");
const toast = $("toast");
let toastTimer = null;
let contactOpener = null;

function openContact() {
  contactOpener = document.activeElement;
  contactModal.classList.remove("hidden");
  $("contactName").focus();
}
function closeContactModal() {
  if (contactModal.classList.contains("hidden")) return;
  contactModal.classList.add("hidden");
  if (contactOpener && contactOpener.focus) contactOpener.focus();
}

$("contactUsBtn").addEventListener("click", openContact);
$("closeContact").addEventListener("click", closeContactModal);
$("contactOverlay").addEventListener("click", closeContactModal);

function showToast(message, type = "info") {
  const colors = { info: "#34322d", success: "#15803d", error: "#dc2626", warning: "#b45309" };
  toast.style.backgroundColor = colors[type] || colors.info;
  toast.textContent = message;
  toast.style.opacity = "1";
  toast.style.transform = "scale(1.05)";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "scale(1)";
  }, 3500);
}

$("contactForm").addEventListener("submit", async e => {
  e.preventDefault();
  const form = e.target;
  const formData = new FormData(form);
  const email = String(formData.get("sender_email") || "").trim();
  const message = String(formData.get("message") || "").trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showToast("Please enter a valid email.", "error");
  if (message.length < 5) return showToast("Message is too short.", "error");

  try {
    const res = await fetch("https://contact.jimothytracker.org", {
      method: "POST",
      body: formData,
      headers: { Accept: "application/json" }
    });
    if (res.ok) {
      showToast("Message sent!", "success");
      form.reset();
      closeContactModal();
    } else {
      showToast("Error sending message.", "error");
    }
  } catch (err) {
    showToast("Network error.", "error");
  }
});

// ---------------------------------------------------------
// ANNOUNCEMENT POPUP (shows on every visit unless "Don't show again" was ticked)
// ---------------------------------------------------------
(function popup() {
  const overlay = $("jimothy-popup-overlay");
  const box = $("jimothy-popup");
  const closeBtn = $("jimothy-close-btn");
  const dontShow = $("dont-show-checkbox");
  let opener = null;

  const hidden = () => { try { return !!localStorage.getItem("jimothyHidePopup"); } catch (_) { return false; } };

  function open() {
    opener = document.activeElement;
    overlay.style.display = "flex";
    document.body.classList.add("popup-open");
    box.focus({ preventScroll: true });
    if (POPUP_SOUND_URL) { const a = new Audio(POPUP_SOUND_URL); a.play().catch(() => {}); }
  }

  function close() {
    if (overlay.style.display === "none") return;
    if (dontShow.checked) { try { localStorage.setItem("jimothyHidePopup", "true"); } catch (_) { /* private mode */ } }
    overlay.style.display = "none";
    document.body.classList.remove("popup-open");
    if (opener && opener.focus && opener.isConnected) opener.focus({ preventScroll: true });
  }

  closeBtn.addEventListener("click", close);
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      if (!contactModal.classList.contains("hidden")) { closeContactModal(); return; }
      close();
      return;
    }
    if (e.key === "Tab" && overlay.style.display === "flex") { // keep focus inside the popup
      const items = [box, dontShow, closeBtn];
      const i = items.indexOf(document.activeElement);
      const n = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : (i === items.length - 1 ? 0 : i + 1);
      e.preventDefault();
      items[n].focus({ preventScroll: n === 0 });
    }
  });

  if (!hidden()) open();
})();

// ---------------------------------------------------------
// SEASONAL ITEMS: announcement bar (pause button + auto-remove) and tree
// ---------------------------------------------------------
(function seasonal() {
  const now = new Date();
  const bar = document.querySelector(".announcement-bar");
  if (bar && now >= new Date(BANNER_END)) bar.remove();
  const tree = $("xmas-corner");
  if (tree && now >= new Date(XMAS_END)) tree.remove();

  const toggle = $("tickerToggle");
  if (bar && toggle) {
    toggle.addEventListener("click", () => {
      const paused = bar.classList.toggle("paused");
      toggle.setAttribute("aria-pressed", String(paused));
      toggle.textContent = paused ? "▶ Play" : "❚❚ Pause";
      toggle.setAttribute("aria-label", paused ? "Resume announcement scrolling" : "Pause announcement scrolling");
    });
  }
})();

// ---------------------------------------------------------
// START
// ---------------------------------------------------------
loadJournal();
