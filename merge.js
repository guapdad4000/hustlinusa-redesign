const fs = require('fs');

const scrapedData = JSON.parse(fs.readFileSync('./scraped-data.json', 'utf-8'));
const siteData = JSON.parse(fs.readFileSync('./react-storefront/src/data/site-data.json', 'utf-8'));

const products = scrapedData.products.map(p => {
    let cleanPrice = p.price || "$0.00";
    if (p.price && p.price.includes('$')) {
        cleanPrice = '$' + p.price.split('$')[1].trim();
    }
    
    // Determine a primary category
    let category = "Misc";
    if (p.categories && p.categories.length > 0) {
        // Just pick the first sensible category, or if it matches Men's/Women's etc
        const prioritized = p.categories.find(c => ["Men's", "Women's", "Hats", "Jackets", "Accessories"].includes(c.name));
        category = prioritized ? prioritized.name : p.categories[0].name;
    }

    return {
        code: p.code,
        title: p.title,
        price: cleanPrice,
        category: category,
        description: p.description || "",
        image: p.main_image || "",
        url: p.url || "",
        badge: (p.title && p.title.toLowerCase().includes('new!')) ? 'New' : undefined
    };
});

const uniqueProducts = [];
const seenCodes = new Set();
for (const p of products) {
    if (!seenCodes.has(p.code)) {
        seenCodes.add(p.code);
        uniqueProducts.push(p);
    }
}

siteData.all_products = uniqueProducts;

fs.writeFileSync('./react-storefront/src/data/site-data.json', JSON.stringify(siteData, null, 2));

console.log('Successfully merged ' + uniqueProducts.length + ' products into site-data.json');
