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
// mapmodule.js: map, markers, clustering and camera moves
// ---------------------------------------------------------
const mapmodule = (() => {

  let map;
  let singleMarker = null;
  let pageMarkers = [];
  let allMarkers = [];
  let markerCluster = null;
  let infoWindow = null;
  let pinned = null;     // marker whose info window was opened by a click/tap
  let flyToken = 0;

  const J_LABEL = { text: "J", color: "black", fontWeight: "bold" };
  const reduceMotion = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // A LatLng object has lat()/lng() functions; a literal has numbers. Accept both.
  function toLiteral(p) {
    return { lat: typeof p.lat === "function" ? p.lat() : p.lat, lng: typeof p.lng === "function" ? p.lng() : p.lng };
  }

  // ---------------------------------------------------------
  // INIT MAP
  // ---------------------------------------------------------
  function initMap(el) {
    map = new google.maps.Map(el, {
      center: { lat: 47.66498, lng: -122.39688 },
      zoom: 12,
      // On phones one finger scrolls the page and two fingers move the map.
      gestureHandling: window.matchMedia && matchMedia("(pointer: coarse)").matches ? "cooperative" : "greedy"
    });
    infoWindow = new google.maps.InfoWindow();
    google.maps.event.addListener(infoWindow, "closeclick", () => { pinned = null; });
    map.addListener("click", () => { infoWindow.close(); pinned = null; });
  }

  function getMap() {
    return map;
  }

  // ---------------------------------------------------------
  // CAMERA: smooth fly-to (accepts a LatLng or {lat, lng})
  // ---------------------------------------------------------
  function flyTo(target, zoom = null) {
    const end = toLiteral(target);
    if (reduceMotion()) {
      map.setCenter(end);
      if (zoom !== null) map.setZoom(zoom);
      return;
    }
    const token = ++flyToken; // a newer fly-to cancels an older one
    const c = map.getCenter();
    const start = { lat: c.lat(), lng: c.lng() };
    const z0 = map.getZoom();
    const duration = 600;
    let t0 = null;

    const step = ts => {
      if (token !== flyToken) return;
      if (t0 === null) t0 = ts;
      const p = Math.min(1, (ts - t0) / duration);
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; // ease in-out
      map.setCenter({ lat: start.lat + (end.lat - start.lat) * e, lng: start.lng + (end.lng - start.lng) * e });
      if (zoom !== null) {
        const z = Math.round(z0 + (zoom - z0) * e);
        if (z !== map.getZoom()) map.setZoom(z);
      }
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // Fit the markers but never zoom in closer than street level (one marker = max zoom otherwise)
  function fit(bounds) {
    map.fitBounds(bounds, 50);
    google.maps.event.addListenerOnce(map, "idle", () => {
      if (map.getZoom() > 16) map.setZoom(16);
    });
  }

  // ---------------------------------------------------------
  // MARKER EXTRAS
  // ---------------------------------------------------------
  function fadeInMarker(marker) {
    if (reduceMotion()) return;
    let opacity = 0;
    marker.setOpacity(0);
    const step = () => {
      opacity = Math.min(1, opacity + 0.07);
      marker.setOpacity(opacity);
      if (opacity < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // Pulse ring (the "heartbeat"), used on the newest sighting only
  function addPulseEffect(marker) {
    removePulse(marker);
    const div = document.createElement("div");
    div.className = "pulse-marker";
    const overlay = new google.maps.OverlayView();
    overlay.onAdd = function () {
      this.div = div;
      this.getPanes().overlayLayer.appendChild(div);
    };
    overlay.draw = function () {
      const proj = this.getProjection();
      if (!proj || !this.div) return;
      const pos = proj.fromLatLngToDivPixel(marker.getPosition());
      if (!pos) return;
      this.div.style.left = pos.x + "px";
      this.div.style.top = pos.y + "px";
    };
    overlay.onRemove = function () {
      if (this.div) { this.div.remove(); this.div = null; }
    };
    overlay.setMap(map);   // always the main map, even when the marker is handed to the clusterer
    marker.pulseOverlay = overlay;
  }

  function removePulse(marker) {
    if (marker.pulseOverlay) {
      marker.pulseOverlay.setMap(null);
      marker.pulseOverlay = null;
    }
  }

  // One shared info window. `content` is plain text or a DOM node, never HTML,
  // so a community note can't inject markup.
  function attachTooltip(marker, content) {
    const node = typeof content === "string" ? Object.assign(document.createElement("div"), { textContent: content }) : content;
    const open = () => { infoWindow.setContent(node); infoWindow.open(map, marker); };
    marker.addListener("mouseover", () => { if (!pinned) open(); });
    marker.addListener("mouseout", () => { if (!pinned) infoWindow.close(); });
    marker.addListener("click", () => { pinned = marker; open(); });
  }

  // Quick bounce so you can see which marker belongs to a list row
  function glowMarker(marker) {
    if (!marker || reduceMotion()) return;
    marker.setAnimation(google.maps.Animation.BOUNCE);
    setTimeout(() => marker.setAnimation(null), 700);
  }

  function makeMarker(loc, withMap) {
    const marker = new google.maps.Marker({
      position: { lat: loc.lat, lng: loc.lng },
      map: withMap ? map : null,
      optimized: false,   // as in the original: keeps the "J" centred on Google's standard pin
      label: J_LABEL
    });
    attachTooltip(marker, loc.tooltip || loc.note || "No note");
    return marker;
  }

  // ---------------------------------------------------------
  // CLEAR sighting markers (the visitor's own "report" pin stays)
  // ---------------------------------------------------------
  function clearSightings() {
    [...pageMarkers, ...allMarkers].forEach(m => { removePulse(m); m.setMap(null); });
    pageMarkers = [];
    allMarkers = [];
    if (markerCluster) { markerCluster.clearMarkers(); markerCluster = null; }
    if (infoWindow) infoWindow.close();
    pinned = null;
  }

  // ---------------------------------------------------------
  // DRAW PAGE MARKERS. `pulseIndex` = which one pulses (-1 for none)
  // ---------------------------------------------------------
  function drawPageMarkers(locations, pulseIndex = -1) {
    clearSightings();
    const bounds = new google.maps.LatLngBounds();

    pageMarkers = locations.map((loc, i) => {
      const marker = makeMarker(loc, true);
      fadeInMarker(marker);
      if (i === pulseIndex) addPulseEffect(marker);
      bounds.extend(marker.getPosition());
      return marker;
    });

    if (!bounds.isEmpty()) fit(bounds);
  }

  // ---------------------------------------------------------
  // DRAW ALL MARKERS (clustered, with the count on each cluster).
  // `pulseIndex` = the newest sighting: it stays out of the clusters so it is always visible and pulsing.
  // ---------------------------------------------------------
  function drawAllMarkers(locations, pulseIndex = 0) {
    clearSightings();
    const bounds = new google.maps.LatLngBounds();
    const clustered = !!(window.markerClusterer && window.markerClusterer.MarkerClusterer);

    allMarkers = locations.map((loc, i) => {
      const standalone = !clustered || i === pulseIndex;     // the clusterer adds the others itself
      const marker = makeMarker(loc, standalone);
      if (i === pulseIndex) addPulseEffect(marker);
      bounds.extend(marker.getPosition());
      return marker;
    });

    if (clustered) {
      markerCluster = new markerClusterer.MarkerClusterer({
        map,
        markers: allMarkers.filter((m, i) => i !== pulseIndex),
        renderer: {
          render({ count, position }) {
            return new google.maps.Marker({
              position,
              label: { text: String(count), color: "#ffffff", fontWeight: "bold" },
              icon: {
                path: google.maps.SymbolPath.CIRCLE,
                scale: 14 + Math.min(10, Math.log2(count) * 3),
                fillColor: "#a64f3c",
                fillOpacity: 0.95,
                strokeColor: "#ffffff",
                strokeWeight: 2
              },
              title: count + " sightings. Select to zoom in.",
              zIndex: Number(google.maps.Marker.MAX_ZINDEX) + count
            });
          }
        }
      });
    }

    if (!bounds.isEmpty()) fit(bounds);
  }

  // ---------------------------------------------------------
  // The visitor's chosen location (blue dot, so it's not confused with sightings)
  // ---------------------------------------------------------
  function placeSingleMarker(latLng) {
    if (singleMarker) singleMarker.setMap(null);
    singleMarker = new google.maps.Marker({
      position: toLiteral(latLng),
      map,
      title: "Your selected location",
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 9,
        fillColor: "#2563eb",
        fillOpacity: 1,
        strokeColor: "#ffffff",
        strokeWeight: 3
      }
    });
  }

  function getPageMarker(index) {
    return pageMarkers[index] || null;
  }

  return {
    getMap,
    initMap,
    flyTo,
    drawPageMarkers,
    drawAllMarkers,
    placeSingleMarker,
    attachTooltip,
    glowMarker,
    getPageMarker
  };
})();
