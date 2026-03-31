# Hustlin USA redesign concept

Files in this folder:

- `index.html` — modern redesign landing page / storefront concept
- `styles.css` — visual system and responsive layout
- `script.js` — renders live scraped brand + product data into the experience
- `site-data.json` — compact, cleaned dataset for the redesign
- `scraped-data.json` — raw scrape output from the current live site
- `scrape-summary.json` — quick scrape summary
- `scripts/scrape_hustlin.py` — scraper for categories, about copy, and product pages
- `scripts/build_compact_data.py` — transforms the raw scrape into a curated frontend dataset

What was scraped:

- 199 product pages
- 83 category pages
- Homepage product imagery and navigation
- Founder/about copy from the live site
- Current contact phone number

Local preview:

```bash
cd /mnt/7DC21CFC5AB9C3AB/Apps/code/hustlinusa-redesign
python3 -m http.server 8765
```

Open: `http://127.0.0.1:8765`

Recommended next phase:

1. Move the strongest 40–60 products into curated collections.
2. Confirm brand logo assets in vector format.
3. Decide final platform: Shopify, headless, or custom.
4. Add real checkout, inventory, and event / retail location pages.
5. Replace legacy copy inconsistencies and normalize product naming.
