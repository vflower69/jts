/*! © 2026 Jimothytracker.org. All rights reserved.
 * Jimothy Sightings code and design are protected by copyright. */
(function(){var h=String(location.hostname).toLowerCase();if(h!=='jimothytracker.org'&&!h.endsWith('.jimothytracker.org')){location.replace('https://jimothytracker.org/');throw new Error('x')}})();
// ------------------------------
// CONFIG VARS
// ------------------------------
const GITHUB_USER = "vflower69";
const GITHUB_REPO = "jts";
const GITHUB_FILE_PATH = "data/jimothy.json";

// Restrict this key in Google Cloud Console: HTTP referrers jimothytracker.org/* and
// www.jimothytracker.org/*, and only the Maps JavaScript + Static Maps APIs.
const MAPS_KEY = "AIzaSyAlxVpnD3O24HnHep4J4gwWZCHqKG7uewk";

// All day / hour / season calculations use Seattle time, not the visitor's timezone.
const TZ = "America/Los_Angeles";
const PAGE_SIZE = 15;      // rows shown at a time in long lists

// -------------------------------
// Small helpers
// -------------------------------
const $ = id => document.getElementById(id);

// Escape text before putting it into innerHTML (notes are submitted by the community).
const esc = s =>
  String(s ?? "").replace(/[&<>"']/g, c => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));

// Run one page section; if it fails, the other sections still render.
function safe(name, fn) {
  try { fn(); } catch (err) { console.error("Section failed: " + name, err); }
}

// -------------------------------
// Seattle-time helpers
// -------------------------------
const dayFmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
const hourFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", hourCycle: "h23" });
const monthFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, month: "numeric" });

const dayKey = ts => dayFmt.format(new Date(ts));                    // "2026-12-24"
const hourOf = ts => parseInt(hourFmt.format(new Date(ts)), 10) % 24;  // 0-23
const monthOf = ts => parseInt(monthFmt.format(new Date(ts)), 10) - 1; // 0-11
const formatWhen = ts =>
  new Date(ts).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: TZ }) + " PT";

// -------------------------------
// Neighborhood lookup: nearest neighborhood centre point (within 3.5 km)
// -------------------------------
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

// -------------------------------
// Icon selection based on note
// -------------------------------
function getSightingIcon(note) {
  if (!note || note.trim() === "") return "🦝";
  const n = note.toLowerCase();
  if (n.includes("water") || n.includes("bay") || n.includes("pond")) return "🌊";
  if (n.includes("park")) return "🌳";
  if (n.includes("crossing") || n.includes("road")) return "🚶";
  if (n.includes("far") || n.includes("not sure")) return "👀";
  if (n.includes("hanging")) return "😎";
  return "🦝";
}

// -------------------------------
// Map preview (static image)
// -------------------------------
function getMapPreview(lat, lng) {
  return `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=15&size=400x200&markers=color:red|${lat},${lng}&key=${MAPS_KEY}`;
}

// -------------------------------
// Google Maps JavaScript: loaded only when needed (map scrolled into view, or a preview clicked)
// -------------------------------
let mapsPromise = null;
function loadMaps() {
  if (window.google && window.google.maps) return Promise.resolve();
  if (mapsPromise) return mapsPromise;
  mapsPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://maps.googleapis.com/maps/api/js?key=" + encodeURIComponent(MAPS_KEY);
    s.async = true;
    s.onload = () => (window.google && window.google.maps ? resolve() : reject(new Error("Maps API missing")));
    s.onerror = () => reject(new Error("Maps API failed to load"));
    document.head.appendChild(s);
  }).catch(err => { mapsPromise = null; throw err; }); // allow a retry later
  return mapsPromise;
}

// -------------------------------
// Modal Map (one map object, reused)
// -------------------------------
let modalMap = null, modalMarker = null, lastFocus = null;

function openMapModal(lat, lng) {
  const modal = $("mapModal");
  lastFocus = document.activeElement;
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  $("closeMapModal").focus();

  loadMaps().then(() => {
    const center = { lat, lng };
    if (!modalMap) {
      $("modalMap").textContent = "";
      modalMap = new google.maps.Map($("modalMap"), { center, zoom: 16 });
      modalMarker = new google.maps.Marker({ position: center, map: modalMap });
    } else {
      modalMap.setCenter(center);
      modalMap.setZoom(16);
      modalMarker.setPosition(center);
    }
  }).catch(() => {
    if (!modalMap) $("modalMap").textContent = "The map couldn't be loaded. Please try again later.";
  });
}

function closeMapModal() {
  const modal = $("mapModal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}

function setupMapModal() {
  const open = el => openMapModal(parseFloat(el.dataset.lat), parseFloat(el.dataset.lng));

  ["sightingListContainer", "migrationPrediction"].forEach(id => {
    const list = $(id);
    list.addEventListener("click", e => {
      const el = e.target.closest(".map-preview");
      if (el) open(el);
    });
    list.addEventListener("keydown", e => {
      const el = e.target.closest(".map-preview");
      if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(el); }
    });
  });

  $("closeMapModal").addEventListener("click", closeMapModal);
  $("mapModal").addEventListener("click", e => { if (e.target === $("mapModal")) closeMapModal(); });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !$("mapModal").classList.contains("hidden")) closeMapModal();
  });
}

// -------------------------------
// Long lists: show PAGE_SIZE rows, then a "Show more" button
// -------------------------------
function renderPaged(containerId, items, renderItem) {
  const box = $(containerId);
  box.innerHTML = "";
  let shown = 0;

  const more = document.createElement("button");
  more.type = "button";
  more.className = "mt-4 px-4 py-2 bg-amber-700 text-white rounded-full hover:bg-amber-800 text-sm";
  box.after(more);

  const step = () => {
    const next = items.slice(shown, shown + PAGE_SIZE);
    box.insertAdjacentHTML("beforeend", next.map(renderItem).join(""));
    shown += next.length;
    if (shown >= items.length) more.remove();
    else more.textContent = `Show more (${items.length - shown} left)`;
  };
  more.addEventListener("click", step);
  step();
}

// -------------------------------
// Recent sightings
// -------------------------------
function renderRecent(recent) {
  $("sightingListContainer").innerHTML = recent
    .map(s => {
      const neighborhood = getNeighborhood(s.lat, s.lng);
      const note = s.note.trim() !== "" ? esc(s.note) : "No notes provided.";
      return `
        <div class="p-5 bg-white rounded-lg shadow-sm border border-gray-200 space-y-3">
          <div class="flex items-center gap-3">
            <span class="text-3xl">${getSightingIcon(s.note)}</span>
            <div>
              <p class="text-sm text-gray-500">${esc(formatWhen(s.timestamp))}</p>
              <p class="text-lg font-semibold">${esc(neighborhood)}</p>
            </div>
          </div>
          <img src="${getMapPreview(s.lat, s.lng)}" alt="Map preview of the sighting in ${esc(neighborhood)}. Select to open a larger map."
               width="400" height="200" loading="lazy" role="button" tabindex="0"
               class="map-preview rounded-lg border border-gray-300 cursor-pointer max-w-full h-auto"
               data-lat="${s.lat}" data-lng="${s.lng}" />
          <p class="text-gray-700">${note}</p>
          <p class="text-xs text-gray-500">Lat: ${s.lat}, Lng: ${s.lng}</p>
        </div>
      `;
    })
    .join("");
}

// -------------------------------
// Neighborhood Heatmap
// -------------------------------
function countByNeighborhood(sightings) {
  const counts = {};
  sightings.forEach(s => {
    const n = getNeighborhood(s.lat, s.lng);
    counts[n] = (counts[n] || 0) + 1;
  });
  return counts;
}

function renderNeighborhoodHeatmap(sightings) {
  const counts = countByNeighborhood(sightings);
  $("neighborhoodHeatmap").innerHTML = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => {
      const intensity = Math.min(count * 20, 100);
      return `
        <div class="p-4 rounded-lg text-white"
             style="background: rgba(166, 79, 60, ${Math.max(intensity, 35) / 100});">
          <p class="text-lg font-semibold">${esc(name)}</p>
          <p>${count} sighting${count === 1 ? "" : "s"}</p>
        </div>
      `;
    })
    .join("");
}

// -------------------------------
// Neighborhood Descriptions
// -------------------------------
function generateNeighborhoodDescriptions(sightings) {
  const groups = {};
  sightings.forEach(s => {
    const n = getNeighborhood(s.lat, s.lng);
    groups[n] = groups[n] || [];
    groups[n].push(s);
  });

  $("neighborhoodDescriptions").innerHTML = Object.entries(groups)
    .map(([name, list]) => {
      const notes = list.map(s => s.note || "").join(" ").toLowerCase();

      let vibe = "quiet residential area";
      if (notes.includes("water") || notes.includes("bay")) vibe = "waterfront zone Jimothy enjoys";
      if (notes.includes("park")) vibe = "green park‑heavy area";
      if (notes.includes("crossing")) vibe = "busy street‑crossing area";
      if (notes.includes("hanging")) vibe = "relaxed hangout spot";

      return `
        <div class="p-4 bg-white rounded-lg shadow-sm border border-gray-200">
          <p class="text-xl font-semibold">${esc(name)}</p>
          <p class="text-gray-700">This neighborhood appears to be a ${vibe} based on recent sightings.</p>
        </div>
      `;
    })
    .join("");
}

// -------------------------------
// Favorite Places Ranking
// -------------------------------
function renderFavoritePlaces(sightings) {
  const ranked = Object.entries(countByNeighborhood(sightings)).sort((a, b) => b[1] - a[1]);

  $("favoritePlaces").innerHTML = ranked
    .map(([name, count], i) => `
      <div class="p-4 bg-white rounded-lg shadow-sm border border-gray-200">
        <p class="text-lg font-semibold">#${i + 1} — ${esc(name)}</p>
        <p class="text-gray-700">${count} sighting${count === 1 ? "" : "s"}</p>
      </div>
    `)
    .join("");
}

// -------------------------------
// Seasonal Movement Patterns
// -------------------------------
function renderSeasonalPatterns(sightings) {
  const seasons = { Winter: [], Spring: [], Summer: [], Fall: [] };

  sightings.forEach(s => {
    const month = monthOf(s.timestamp);
    if (month <= 1 || month === 11) seasons.Winter.push(s);
    else if (month <= 4) seasons.Spring.push(s);
    else if (month <= 7) seasons.Summer.push(s);
    else seasons.Fall.push(s);
  });

  $("seasonalPatterns").innerHTML = Object.entries(seasons)
    .map(([season, list]) => `
      <div class="p-4 bg-white rounded-lg shadow-sm border border-gray-200">
        <p class="text-xl font-semibold">${season}</p>
        <p class="text-gray-700">${list.length} sighting${list.length === 1 ? "" : "s"}</p>
      </div>
    `)
    .join("");
}

// -------------------------------
// Geometry + statistics helpers
// -------------------------------
const HOUR = 3600000, DAY = 86400000;
const HALF_LIFE_DAYS = 21; // older sightings count for less
const toRad = d => d * Math.PI / 180;
const pct = x => Math.round(x * 100) + "%";

function distKm(a, b) {
  const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

function compass(from, to) {
  const y = (to.lng - from.lng) * Math.cos(toRad(from.lat));
  const x = to.lat - from.lat;
  const angle = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  return ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"][Math.round(angle / 45) % 8];
}

const bucketOf = ts => { const h = hourOf(ts); return h < 6 ? "night" : h < 12 ? "morning" : h < 18 ? "afternoon" : "evening"; };
const decay = (refTs, ts) => Math.pow(0.5, Math.max(0, refTs - ts) / DAY / HALF_LIFE_DAYS);

function ago(ms) {
  if (ms < HOUR) return Math.max(1, Math.round(ms / 60000)) + " min";
  if (ms < 48 * HOUR) return Math.round(ms / HOUR) + " hours";
  return Math.round(ms / DAY) + " days";
}

const normalize = o => {
  const t = Object.values(o).reduce((a, b) => a + b, 0), r = {};
  if (t > 0) for (const k in o) r[k] = o[k] / t;
  return r;
};

// -------------------------------
// Mood Engine: a day's mood comes from measurable behaviour
// -------------------------------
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

// Current mood = the 24 hours up to the newest sighting
function calculateJimothyMood(sightings) {
  const newest = Math.max(...sightings.map(s => s.timestamp));
  const win = sightings.filter(s => s.timestamp >= newest - DAY);
  const m = moodFromFeatures(dayFeatures(win));
  const age = Date.now() - newest;
  return {
    ...m,
    reason: m.reason + ` (Based on ${win.length} sighting${win.length === 1 ? "" : "s"} in the 24 hours up to the latest one.)` +
      (age > 2 * DAY ? ` Last seen ${ago(age)} ago, so this may be out of date.` : "")
  };
}

function renderJimothyMood(moodData) {
  $("jimothyMood").innerHTML = `
    <p class="text-xl font-semibold">${moodData.emoji} ${esc(moodData.mood)}</p>
    <p class="text-gray-700">${esc(moodData.reason)}</p>
  `;
}

// -------------------------------
// Mood History
// -------------------------------
function computeDailyMoods(sightings) {
  const days = {};
  sightings.forEach(s => {
    const day = dayKey(s.timestamp);
    (days[day] = days[day] || []).push(s);
  });
  return Object.entries(days)
    .map(([day, list]) => {
      const f = dayFeatures(list);
      return { day, count: list.length, km: f.km, mood: moodFromFeatures(f) };
    })
    .sort((a, b) => a.day.localeCompare(b.day)); // oldest -> newest
}

function renderMoodHistoryChart(dailyMoods) {
  // Newest day first; bar length = number of sightings that day.
  renderPaged("moodHistoryChart", [...dailyMoods].reverse(), entry => {
    const barWidth = Math.min(entry.count * 24, 240);
    return `
      <div>
        <p class="text-sm text-gray-500">${entry.day} · ${entry.count} sighting${entry.count === 1 ? "" : "s"} · ${entry.km.toFixed(1)} km</p>
        <div class="flex items-center gap-3">
          <div class="h-4 bg-amber-700 rounded" style="width:${barWidth}px"></div>
          <span>${entry.mood.emoji} ${esc(entry.mood.mood)}</span>
        </div>
      </div>
    `;
  });
}

// -------------------------------
// Daily Mood Summary (today in Seattle)
// -------------------------------
function renderDailyMoodSummary(dailyMoods, sightings) {
  const container = $("dailyMoodSummary");
  const todayMood = dailyMoods.find(d => d.day === dayKey(Date.now()));

  if (!todayMood) {
    const newest = Math.max(...sightings.map(s => s.timestamp));
    container.innerHTML = `<p>No sightings today (Seattle time). Jimothy was last seen ${esc(ago(Date.now() - newest))} ago.</p>`;
    return;
  }
  container.innerHTML = `
    <p class="text-xl font-semibold">${todayMood.mood.emoji} ${esc(todayMood.mood.mood)}</p>
    <p class="text-gray-700">${esc(todayMood.mood.reason)}</p>
  `;
}

// -------------------------------
// Mood Forecast: what usually follows today's mood, checked against past days
// -------------------------------
function predictMoodSeq(seq) {
  const last = seq[seq.length - 1];
  const trans = {}, all = {};
  let nT = 0;
  for (let i = 0; i < seq.length; i++) {
    const w = Math.pow(0.5, (seq.length - 1 - i) / 14);
    all[seq[i]] = (all[seq[i]] || 0) + w;
    if (i > 0 && seq[i - 1] === last) { trans[seq[i]] = (trans[seq[i]] || 0) + w; nT++; }
  }
  const T = normalize(trans), A = normalize(all);
  const wT = 0.6 * Math.min(1, nT / 4);
  return Object.keys(A)
    .map(m => ({ name: m, p: (T[m] || 0) * wT + A[m] * (1 - wT) }))
    .sort((a, b) => b.p - a.p);
}

function forecastMood(dailyMoods) {
  if (dailyMoods.length < 5) return null;
  const seq = dailyMoods.map(d => d.mood.mood);
  const probs = predictMoodSeq(seq);

  let n = 0, hit = 0, base = 0;
  for (let i = 4; i < seq.length; i++) {
    const hist = seq.slice(0, i);
    n++;
    if (predictMoodSeq(hist)[0].name === seq[i]) hit++;
    const c = {};
    hist.forEach(m => (c[m] = (c[m] || 0) + 1));
    if (Object.entries(c).sort((a, b) => b[1] - a[1])[0][0] === seq[i]) base++;
  }
  return { probs, today: seq[seq.length - 1], lastDay: dailyMoods[dailyMoods.length - 1].day, n, hit, base };
}

function renderMoodForecast(f) {
  const box = $("moodForecast");
  if (!f) {
    box.innerHTML = "<p>Not enough history yet. A mood forecast needs at least 5 days with sightings.</p>";
    return;
  }
  const [a, b] = f.probs;
  const when = f.lastDay === dayKey(Date.now()) ? "tomorrow" : "the next day he's seen";
  box.innerHTML = `
    <p class="text-xl font-semibold">${MOOD_EMOJI[a.name] || "🦝"} ${esc(a.name)} <span class="text-base font-normal text-gray-600">(${pct(a.p)} likely ${when})</span></p>
    ${b ? `<p class="text-gray-700">Next most likely: ${MOOD_EMOJI[b.name] || ""} ${esc(b.name)} (${pct(b.p)}).</p>` : ""}
    <p class="text-gray-700">Based on what usually follows a "${esc(f.today)}" day in his history, with recent days counting more.</p>
    <p class="text-sm text-gray-500 mt-2">Track record: this method picked the right mood on ${f.hit} of ${f.n} past days (${pct(f.hit / f.n)}); always guessing his most common mood would have been right on ${pct(f.base / f.n)}.</p>
  `;
}

// -------------------------------
// Next-stop model: where will he be seen next?
// Blends three signals, with recent sightings counting more:
//   1. where he went after previous sightings in the same neighborhood,
//   2. where he is usually seen at this time of day,
//   3. where he is seen most overall.
// `hist` is oldest -> newest; `targetTs` is the time we're predicting for.
// -------------------------------
function predictNext(hist, targetTs) {
  if (hist.length < 3) return null;
  const cur = hist[hist.length - 1];
  const bucket = bucketOf(targetTs);
  const trans = {}, tb = {}, all = {};
  let nTrans = 0, nTb = 0;

  for (let i = 0; i < hist.length; i++) {
    const s = hist[i], w = decay(targetTs, s.timestamp);
    all[s.hood] = (all[s.hood] || 0) + w;
    if (bucketOf(s.timestamp) === bucket) { tb[s.hood] = (tb[s.hood] || 0) + w; nTb++; }
    if (i > 0) {
      const p = hist[i - 1];
      if (p.hood === cur.hood && s.timestamp - p.timestamp <= 3 * DAY) { trans[s.hood] = (trans[s.hood] || 0) + w; nTrans++; }
    }
  }

  const T = normalize(trans), B = normalize(tb), A = normalize(all);
  const wT = 0.5 * Math.min(1, nTrans / 6), wB = 0.3 * Math.min(1, nTb / 6), wA = 0.2;
  const sum = wT + wB + wA;
  const probs = Object.keys(A)
    .map(name => ({ name, p: ((T[name] || 0) * wT + (B[name] || 0) * wB + A[name] * wA) / sum }))
    .sort((a, b) => b.p - a.p);
  return { probs, cur, bucket };
}

// Walk-forward test: for each past sighting, predict it using only earlier data.
function backtestNext(sorted) {
  const start = Math.max(5, sorted.length - 150);
  let n = 0, hit = 0, hit3 = 0, stay = 0, common = 0;
  for (let i = start; i < sorted.length; i++) {
    const hist = sorted.slice(0, i), actual = sorted[i];
    const pr = predictNext(hist, actual.timestamp);
    if (!pr) continue;
    n++;
    if (pr.probs[0].name === actual.hood) hit++;
    if (pr.probs.slice(0, 3).some(x => x.name === actual.hood)) hit3++;
    if (hist[hist.length - 1].hood === actual.hood) stay++;
    const c = {};
    hist.forEach(s => (c[s.hood] = (c[s.hood] || 0) + 1));
    if (Object.entries(c).sort((a, b) => b[1] - a[1])[0][0] === actual.hood) common++;
  }
  return n >= 5 ? { n, hit, hit3, stay, common } : null;
}

// Likely spot = recency-weighted centre of past sightings in the predicted neighborhood
function predictSpot(hist, pr, targetTs) {
  const top = pr.probs[0].name;
  let pts = hist.filter(s => s.hood === top && bucketOf(s.timestamp) === pr.bucket);
  if (pts.length < 2) pts = hist.filter(s => s.hood === top);
  let W = 0, la = 0, lo = 0;
  pts.forEach(s => { const w = decay(targetTs, s.timestamp); W += w; la += s.lat * w; lo += s.lng * w; });
  return { lat: la / W, lng: lo / W, n: pts.length };
}

function typicalGapMs(sorted) {
  const g = [];
  for (let i = Math.max(1, sorted.length - 20); i < sorted.length; i++) g.push(sorted[i].timestamp - sorted[i - 1].timestamp);
  g.sort((a, b) => a - b);
  return g[Math.floor(g.length / 2)];
}

function buildNextForecast(sorted) {
  const now = Date.now();
  const pr = predictNext(sorted, now);
  if (!pr) return null;
  const last = sorted[sorted.length - 1];
  const age = now - last.timestamp;
  const top = pr.probs[0];
  const spot = predictSpot(sorted, pr, now);
  const gap = typicalGapMs(sorted);
  let level = sorted.length < 8 ? "low" : top.p >= 0.5 ? "high" : top.p >= 0.3 ? "medium" : "low";
  if (age > 3 * DAY) level = "low";
  return { pr, spot, last, age, gap, level, top, bt: backtestNext(sorted), n: sorted.length };
}

function renderNextForecast(f) {
  const box = $("nextForecast");
  if (!f) { box.innerHTML = "<p>Not enough data to forecast yet (needs at least 3 sightings).</p>"; return; }
  const rows = f.pr.probs.slice(0, 3).map(x => `
    <div class="flex items-center gap-3">
      <div class="w-40 sm:w-56 truncate">${esc(x.name)}</div>
      <div class="h-3 bg-amber-700 rounded" style="width:${Math.max(4, Math.round(x.p * 160))}px"></div>
      <span class="text-sm text-gray-600">${pct(x.p)}</span>
    </div>`).join("");
  const acc = f.bt
    ? `<p class="text-sm text-gray-500 mt-2">Track record (last ${f.bt.n} sightings, each predicted from earlier data only): top pick right ${pct(f.bt.hit / f.bt.n)}, actual place among top 3 picks ${pct(f.bt.hit3 / f.bt.n)}. For comparison, guessing "same place as last time" is right ${pct(f.bt.stay / f.bt.n)} and "his most common place" ${pct(f.bt.common / f.bt.n)}.</p>`
    : `<p class="text-sm text-gray-500 mt-2">Not enough history yet to measure how accurate this is.</p>`;
  box.innerHTML = `
    <p class="text-lg font-semibold">Most likely next neighborhood: ${esc(f.top.name)} <span class="text-base font-normal text-gray-600">(${f.level} confidence)</span></p>
    <div class="mt-2 space-y-1">${rows}</div>
    <p class="text-gray-700 mt-3">Last seen in ${esc(f.last.hood)} ${esc(ago(f.age))} ago. It is currently ${f.pr.bucket} in Seattle.${f.age > 3 * DAY ? " It has been a while since the last sighting, so this is a rough guess." : ""}</p>
    ${acc}
  `;
}

function renderMigrationPrediction(f) {
  const box = $("migrationPrediction");
  if (!f) { box.innerHTML = "<p>Not enough data to predict movement yet (needs at least 3 sightings).</p>"; return; }
  const from = { lat: f.last.lat, lng: f.last.lng };
  const km = distKm(from, f.spot);
  const move = km < 0.3 ? "essentially where he was last seen" : `about ${km.toFixed(1)} km ${compass(from, f.spot)} of the last sighting`;
  const expected = f.last.timestamp + f.gap;
  const timing = expected > Date.now()
    ? `Based on his usual rhythm (a sighting about every ${ago(f.gap)}), the next one is expected around ${formatWhen(expected)}.`
    : `His usual rhythm is a sighting about every ${ago(f.gap)}, so the next one is overdue (last seen ${ago(f.age)} ago).`;
  box.innerHTML = `
    <p class="text-lg font-semibold">Likely next spot: ${esc(f.top.name)}</p>
    <p class="text-gray-700">Around ${f.spot.lat.toFixed(4)}, ${f.spot.lng.toFixed(4)}: ${esc(move)}.</p>
    <img src="${getMapPreview(f.spot.lat, f.spot.lng)}" alt="Map of the predicted next spot in ${esc(f.top.name)}. Select to open a larger map."
         width="400" height="200" loading="lazy" role="button" tabindex="0"
         class="map-preview rounded-lg border border-gray-300 cursor-pointer max-w-full h-auto my-3"
         data-lat="${f.spot.lat}" data-lng="${f.spot.lng}" />
    <p class="text-gray-700">${esc(timing)}</p>
    <p class="text-sm text-gray-500 mt-2">The spot is the recency-weighted centre of ${f.spot.n} past sighting${f.spot.n === 1 ? "" : "s"} in ${esc(f.top.name)}${f.pr.bucket ? ", preferring the same time of day" : ""}.</p>
  `;
}

// -------------------------------
// Timeline (newest first, paged)
// -------------------------------
function renderTimeline(sightings) {
  renderPaged("timelineContainer", sightings, s => `
    <div class="border-l-4 border-amber-700 pl-4 py-2">
      <p class="text-sm text-gray-500">${esc(formatWhen(s.timestamp))}</p>
      <p class="text-lg font-semibold">${esc(getNeighborhood(s.lat, s.lng))}</p>
      <p class="text-gray-700">${s.note.trim() !== "" ? esc(s.note) : "No notes provided."}</p>
    </div>
  `);
}

// ---------------------------------------------------------------
// Movement on the map (ALL sightings): a Google Map, a raccoon marker moving from sighting to
// sighting, a path line, a pulsing marker at the latest sighting, auto-panning.
// `sightings` must be ordered oldest -> newest.
// ---------------------------------------------------------------
function animateMovementOnMap(sightings) {
  if (!sightings.length) return;

  const first = { lat: sightings[0].lat, lng: sightings[0].lng };
  const last = sightings[sightings.length - 1];

  const map = new google.maps.Map($("movementMap"), {
    center: first,
    zoom: 14,
    mapTypeId: "roadmap"
  });

  const marker = new google.maps.Marker({
    position: first,
    map,
    icon: {
      url: "/assets/jimothyonanimationmap.png",
      scaledSize: new google.maps.Size(30, 30)
    }
  });

  new google.maps.Polyline({
    path: sightings.map(s => ({ lat: s.lat, lng: s.lng })),
    geodesic: true,
    strokeColor: "#d97706",
    strokeOpacity: 0.9,
    strokeWeight: 4,
    map
  });

  // Pulsing marker at the latest sighting
  const pulseDiv = document.createElement("div");
  pulseDiv.classList.add("pulse-marker");

  const pulseOverlay = new google.maps.OverlayView();
  pulseOverlay.onAdd = function () {
    this.getPanes().overlayLayer.appendChild(pulseDiv);
  };
  pulseOverlay.draw = function () {
    const projection = this.getProjection();
    if (!projection) return;
    const pos = projection.fromLatLngToDivPixel(new google.maps.LatLng(last.lat, last.lng));
    if (!pos) return;
    pulseDiv.style.left = pos.x - 10 + "px";
    pulseDiv.style.top = pos.y - 10 + "px";
    pulseDiv.style.position = "absolute";
  };
  pulseOverlay.onRemove = function () {
    if (pulseDiv.parentNode) pulseDiv.parentNode.removeChild(pulseDiv);
  };
  pulseOverlay.setMap(map);

  // Animation controls. The whole route plays in about 45 seconds (min 120 ms, max 1.2 s per stop).
  const stepMs = Math.max(120, Math.min(1200, Math.round(45000 / sightings.length)));
  const caption = $("animCaption");
  const showStep = idx => {
    const s = sightings[idx];
    caption.textContent = `Sighting ${idx + 1} of ${sightings.length} · ${formatWhen(s.timestamp)} · ${s.hood}`;
  };
  let i = 0;
  let interval = null;
  showStep(0);

  function startAnimation() {
    if (interval) return;
    if (i >= sightings.length) i = 0;

    interval = setInterval(() => {
      if (i >= sightings.length) {
        clearInterval(interval);
        interval = null;
        caption.textContent = `Done: Jimothy's full path, ${sightings.length} sightings. Press Replay to watch again.`;
        return;
      }
      const next = sightings[i];
      marker.setPosition({ lat: next.lat, lng: next.lng });
      map.panTo({ lat: next.lat, lng: next.lng });
      showStep(i);
      i++;
    }, stepMs);
  }

  function pauseAnimation() {
    clearInterval(interval);
    interval = null;
  }

  function replayAnimation() {
    pauseAnimation();
    i = 0;
    marker.setPosition(first);
    map.panTo(first);
    showStep(0);
    startAnimation();
  }

  $("playBtn").onclick = startAnimation;
  $("pauseBtn").onclick = pauseAnimation;
  $("replayBtn").onclick = replayAnimation;

  startAnimation();
}

// The Google Maps code is only downloaded when the map is about to be seen.
function setupMovementMap(route) {
  const box = $("movementMap");
  let started = false;

  const start = () => {
    if (started) return;
    started = true;
    loadMaps()
      .then(() => animateMovementOnMap(route))
      .catch(err => {
        console.error(err);
        box.innerHTML = '<p class="p-4 text-gray-700">The map couldn\'t be loaded right now. The rest of the page still works.</p>';
      });
  };

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { io.disconnect(); start(); }
    }, { rootMargin: "300px" });
    io.observe(box);
  } else {
    start();
  }
}

// -------------------------------
// Main Loader
// -------------------------------
function cleanSightings(list) {
  return list
    .filter(s =>
      s &&
      Number.isFinite(Number(s.lat)) && Number.isFinite(Number(s.lng)) &&
      !Number.isNaN(new Date(s.timestamp).getTime())
    )
    .map(s => {
      const lat = Number(s.lat), lng = Number(s.lng);
      return { ...s, lat, lng, timestamp: new Date(s.timestamp).getTime(), note: typeof s.note === "string" ? s.note : "", hood: getNeighborhood(lat, lng) };
    });
}

async function loadSightings() {
  const container = $("sightingListContainer");
  container.innerHTML = '<p class="text-gray-600">Loading sightings…</p>';

  let sightings;
  try {
    const response = await fetch(`https://raw.githubusercontent.com/${GITHUB_USER}/${GITHUB_REPO}/main/${GITHUB_FILE_PATH}`);
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    sightings = cleanSightings(Array.isArray(data.locations) ? data.locations : []);
  } catch (err) {
    console.error("Error loading sightings:", err);
    container.innerHTML = '<p class="text-red-600">Unable to load sightings at this time.</p>';
    return;
  }

  if (!sightings.length) {
    container.innerHTML = "<p>No sightings have been reported yet.</p>";
    return;
  }

  // newest first
  sightings.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  safe("recent sightings", () => renderRecent(sightings.slice(0, 5)));
  safe("map modal", setupMapModal);

  safe("movement map", () => {
    setupMovementMap([...sightings].reverse()); // every sighting, oldest -> newest
  });

  safe("timeline", () => renderTimeline(sightings));
  safe("heatmap", () => renderNeighborhoodHeatmap(sightings));
  safe("descriptions", () => generateNeighborhoodDescriptions(sightings));
  safe("favorite places", () => renderFavoritePlaces(sightings));
  safe("seasonal patterns", () => renderSeasonalPatterns(sightings));
  safe("mood", () => renderJimothyMood(calculateJimothyMood(sightings)));

  const dailyMoods = computeDailyMoods(sightings);
  safe("mood history", () => renderMoodHistoryChart(dailyMoods));
  safe("daily mood", () => renderDailyMoodSummary(dailyMoods, sightings));
  safe("mood forecast", () => renderMoodForecast(forecastMood(dailyMoods)));

  const forecast = buildNextForecast([...sightings].reverse()); // oldest -> newest
  safe("migration prediction", () => renderMigrationPrediction(forecast));
  safe("next neighborhood", () => renderNextForecast(forecast));
}

document.addEventListener("DOMContentLoaded", loadSightings);

// Back to top button
const backToTop = $("backToTop");
window.addEventListener("scroll", () => {
  if (window.scrollY > 400) backToTop.classList.add("visible");
  else backToTop.classList.remove("visible");
}, { passive: true });

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});
