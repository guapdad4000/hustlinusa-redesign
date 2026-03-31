# Hustlin USA React storefront concept

This is a React + Vite implementation based on the pasted animated storefront concept, upgraded to use real Hustlin USA brand and product data scraped from the live site.

What changed from the pasted version:
- replaced placeholder/Unsplash products with real Hustlin USA products
- removed unsupported "Official APA Apparel" claims
- corrected founding year to 2002 based on scraped brand copy
- replaced external logo dependency with a cleaner text/monogram lockup
- wired category filtering, cart drawer, story section, and collection blocks to live scraped data
- kept the high-energy dark / red luxury visual direction from your concept

Key files:
- `src/App.jsx`
- `src/data/site-data.json`
- `src/index.css`
- `tailwind.config.js`
- `vite.config.js`

Run locally:

```bash
cd /mnt/7DC21CFC5AB9C3AB/Apps/code/hustlinusa-redesign/react-storefront
npm install
npm run dev
```

Production build:

```bash
npm run build
```

Build status:
- verified with `npm run build`
