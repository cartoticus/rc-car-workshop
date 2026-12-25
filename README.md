# RC car workshop

A guide and workbench for building your own electric RC car: design, build, wire, tune and drive. It includes a car type explorer, an illustrated parts library with prices and shops, compatibility checks, a build map and plan, gearing and battery calculators, and a log.

It is a plain static site with no build step.

- `index.html`: pages and text
- `library.js`: car types, parts, prices, shop links and starter builds
- `fit.js`: compatibility rules
- `art.js`: drawings of cars and parts
- `data.js`: build steps, symptoms, checklists and glossary
- `app.js`: behavior
- `style.css`: look

## Run it

Open `index.html` in a browser, or serve the folder with `python3 -m http.server`.

## Publish it on GitHub Pages

In the repository, go to **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`. On a free GitHub plan the repository must be public.

## Your data

Progress, prices and notebook entries stay in your browser's storage. Nothing is uploaded. Use **Notebook → Log → Back up your data** to move them to another device.
