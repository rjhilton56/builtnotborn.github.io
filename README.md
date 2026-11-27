# builtnotborn.github.io

The Built Not Born website: https://www.builtnotborn.uk

Plain static HTML, CSS and JavaScript on GitHub Pages. There is no build step. **Pushing to `main` publishes the site.**

## Working on it

```bash
python3 -m http.server 8000      # preview at http://localhost:8000
node tools/sync.mjs              # after editing data/products.json or anything in partials/
node tools/check.mjs             # copy rules, links, images, facts, metadata, forms
```

- **Prices, links and trial terms** live in `data/products.json`. Change them there, then run `node tools/sync.mjs`.
- **Nav and footer** live in `partials/`. Edit them there, then run `node tools/sync.mjs`.
- **Everything else** is in the page files and can be edited directly.

More tests are in `tools/dev/` (behaviour, accessibility, links and QR codes, performance, screenshots). They need Playwright.

## Documents

- `docs/DELIVERY.md`: what the flagship rebuild changed, test results and how to merge it.
- `docs/AUDIT.md`: the site as it was before the rebuild.
- `docs/DIRECTION.md`: the visual system and motion language.
- `RESTORE.md`: how to bring back the old site.
