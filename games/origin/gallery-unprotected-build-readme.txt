I've sent the three readable files: gallery.html, gallery.css and gallery.js. They are the unminified, unobfuscated version that reads the photo list from images.json. The JS passes a syntax check, but I didn't run these readable files in a browser. They are the same code I tested in the protected build, just not compressed.

They differ from your originals in a few ways:

Photo list: gallery.js reads images.json first and falls back to the GitHub API. It also shows the friendlier "busy" message if both fail.
Domain lock: your old "stolen from jimothytracker.org" check is replaced by a short redirect. It runs on jimothytracker.org and its subdomains such as www, and redirects localhost, local files and other domains.
Copyright: the notice is at the top of all three files. gallery.html also has the copyright meta tag and the extra "© 2026 Jimothytracker.org. All rights reserved." line under your footer.
Beacon: the Cloudflare block is just before </body>, exactly as you gave it.
Fonts: I removed the Google Fonts links, since nothing on the page uses them.

I kept the Tailwind CDN script in this readable HTML, as in your original, so you can edit classes and see changes without a build step. The protected build I sent earlier has Tailwind compiled into its own CSS file instead. If you edit these files, send them back to me and I'll protect them again, or tell me if you'd rather have the compiled Tailwind in readable form.

These files are meant for you to edit, not to upload to your live site. Use the protected zip for that.