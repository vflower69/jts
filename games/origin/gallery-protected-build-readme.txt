The gallery now reads its photo list from a plain images.json file in your repo instead of the rate-limited GitHub API. I've sent two zips: the updated protected gallery and the files for your jts repo.

I tested the gallery with a fake file list. It loads the photos from images.json and the lightbox works. It falls back to the GitHub API if images.json is missing, and the protection and domain lock still work. I couldn't test against your real repository, because this environment can't reach GitHub.

What to do:

Replace the gallery files on your site. Upload the new gallery.html, assets/gallery.min.js and assets/gallery.min.css from gallery-protected-build.zip.
Add the Action to your jts repo. Unzip gallery-repo-files.zip into the repo root, so it creates .github/workflows/update-gallery-list.yml, then commit and push.
Create images.json the first time. In GitHub, open the repo's Actions tab, choose Update gallery list, and click Run workflow. It writes images.json in the repo root. You can also run make-images-json.py on your computer inside the repo folder and commit the file.

After that, whenever you push or upload photos to images/, the Action rebuilds images.json within about a minute and the gallery picks them up.

Fallback behaviour: until images.json exists, the gallery uses the GitHub API exactly as before, so nothing breaks while you set this up.
Caching: GitHub caches the list for a few minutes. A new photo can take that long to show up for visitors.
Where the list is read from: I read images.json from raw.githubusercontent.com instead of your github.io site. A commit made by the Action may not trigger a GitHub Pages rebuild, and the raw address doesn't depend on one. The images themselves still load from github.io.
Friendlier message: if everything fails, visitors now see "The gallery is busy right now. Please try again in a few minutes." instead of "Failed to load images."
Repo settings: if the Action fails with a permission error, go to the repo's Settings → Actions → General → Workflow permissions and choose "Read and write permissions".