/*! © 2026 Jimothytracker.org. All rights reserved.
 * Jimothy Gallery code and design are protected by copyright. */
// Domain lock: only run on jimothytracker.org and its subdomains (www etc.).
// Anywhere else (someone's copy, a local file, localhost) go to the real site.
(function () {
  var h = String(location.hostname).toLowerCase();
  if (h !== "jimothytracker.org" && !h.endsWith(".jimothytracker.org")) {
    location.replace("https://jimothytracker.org/");
    throw new Error("wrong domain");
  }
})();

// Gallery code
    const gallery = document.getElementById("gallery");
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");

    // CONFIG — CHANGE THESE
    const username = "vflower69";
    const repo = "jts";
    const branch = "main"; // or "master"
    const folderPath = "images";

    const IMG_RE = /\.(jpg|jpeg|png|webp|gif)$/i;

    // 1) Preferred: images.json in the repo (kept up to date by a GitHub Action).
    //    It is a plain file, so there is no API rate limit.
    // 2) Fallback: the GitHub API (limited to about 60 requests/hour per visitor IP).
    async function listImages() {
      try {
        const r = await fetch(`https://raw.githubusercontent.com/${username}/${repo}/${branch}/images.json`);
        if (r.ok) {
          const d = await r.json();
          if (Array.isArray(d.images)) return d.images.filter(n => IMG_RE.test(n));
        }
      } catch (e) { /* fall through to the API */ }

      const apiUrl = `https://api.github.com/repos/${username}/${repo}/contents/${folderPath}?ref=${branch}`;
      const response = await fetch(apiUrl);
      const files = await response.json();
      if (!Array.isArray(files)) throw new Error("rate-limited");
      return files.map(f => f.name).filter(n => IMG_RE.test(n));
    }

    async function loadImages() {
      try {
        const names = await listImages();

        names.forEach(name => {
          const imgUrl = `https://${username}.github.io/${repo}/${folderPath}/${name}`;

          const item = document.createElement("div");
          item.className = "gallery-item";

          const img = document.createElement("img");
          img.src = imgUrl;
          img.alt = name;

          img.addEventListener("click", () => {
            lightboxImg.src = imgUrl;
            lightbox.style.display = "flex";
          });

          item.appendChild(img);
          gallery.appendChild(item);
        });

      } catch (err) {
        gallery.innerHTML = "<p style='text-align:center;color:#f87171;'>The gallery is busy right now. Please try again in a few minutes.</p>";
        console.error(err);
      }
    }

    lightbox.addEventListener("click", () => {
      lightbox.style.display = "none";
    });

    loadImages();