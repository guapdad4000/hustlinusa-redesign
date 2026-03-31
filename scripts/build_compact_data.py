import json
import re
from pathlib import Path

SRC = Path('/mnt/7DC21CFC5AB9C3AB/Apps/code/hustlinusa-redesign/scraped-data.json')
OUT = Path('/mnt/7DC21CFC5AB9C3AB/Apps/code/hustlinusa-redesign/site-data.json')

def normalize_text(text: str) -> str:
    if not text:
        return ''
    fixes = {
        'â€™': "'",
        'â€“': '-',
        'â€œ': '"',
        'â€': '"',
        'â€': '"',
        '\ufffd': '',
    }
    for old, new in fixes.items():
        text = text.replace(old, new)
    return re.sub(r'\s+', ' ', text).strip()


def first_price(raw: str) -> str:
    raw = raw or ''
    m = re.search(r'\$\s*([\d,]+(?:\.\d{2})?)', raw)
    return f"${m.group(1)}" if m else ''


def category_from_breadcrumb(raw: str) -> str:
    parts = [normalize_text(x) for x in (raw or '').split('>') if normalize_text(x)]
    return parts[1] if len(parts) > 1 else ''


def main():
    data = json.loads(SRC.read_text(encoding='utf-8'))
    products = [p for p in data['products'] if not p.get('error')]
    compact = []
    for p in products:
        compact.append({
            'code': p['code'],
            'title': normalize_text(p['title']),
            'price': first_price(p.get('price', '')),
            'category': category_from_breadcrumb(p.get('breadcrumb', '')),
            'description': normalize_text(p.get('description', '')),
            'image': p.get('main_image') or (p.get('images') or [''])[0],
            'url': p['url'],
        })

    chosen_codes = [
        'WS8100 NW', 'WK8500', 'HS8500', 'NA3500', 'BB3005', 'HB9200',
        'HR9200', '1016211', 'AH2024', 'AKMS2025', 'SJ8500', '8BR8701LS'
    ]
    featured = []
    by_code = {p['code']: p for p in compact}
    for code in chosen_codes:
        if code in by_code:
            featured.append(by_code[code])
    # fallback if some chosen codes absent
    if len(featured) < 8:
        for p in compact:
            if p['image'] and p['description'] and p['price'] and p not in featured:
                featured.append(p)
            if len(featured) >= 12:
                break

    hero_images = [
        'https://www.hustlinusa.com/v/vspfiles/assets/images/copy%20of%20hustlin%20folder%20021.jpg',
        'https://www.hustlinusa.com/v/vspfiles/photos/WK8500-1.jpg',
        'https://www.hustlinusa.com/v/vspfiles/photos/HS8500-1.jpg',
        'https://www.hustlinusa.com/v/vspfiles/photos/NA3500-1.jpg',
    ]

    site_data = {
        'brand': {
            'name': 'Hustlin USA',
            'subtitle': 'Activewear, streetwear, and statement pieces built from hustle culture.',
            'tagline': "And It Don't Stop.",
            'founded': '2002',
            'phone': '1-916-560-0008',
            'about': [
                'Hustlin USA was established in 2002 and built around a mindset of relentless effort, confidence, and personal style.',
                'Founder Anthony Michael Hargain brings a background that spans Division I football and basketball at the University of Oregon, an NFL career, and later leadership in finance.',
                'The existing brand positioning centers on activewear for Harley Davidson enthusiasts, poker players, billiard players, and athletes around the world.'
            ]
        },
        'heroImages': hero_images,
        'featured': featured[:12],
        'collections': [
            {'name': "Men's", 'description': 'Core tees, outerwear, hoodies, and branded essentials.'},
            {'name': "Women's", 'description': 'Fitted performance and lifestyle pieces with bold Hustlin graphics.'},
            {'name': 'Hats', 'description': 'Baseball caps and truckers with signature logo treatments.'},
            {'name': 'Jackets', 'description': 'Heavyweight layers and workwear-inspired outerwear.'},
            {'name': 'Accessories', 'description': 'Add-ons, statement gear, and giftable lifestyle items.'},
            {'name': 'New Arrivals', 'description': 'Latest releases and refreshed brand drops.'},
        ],
        'experience': [
            'Mobile-first storefront with modern navigation and collection discovery.',
            'Strong brand storytelling that explains the founder, legacy, and lifestyle.',
            'Curated featured products instead of crowded legacy category sprawl.',
            'Clear calls to action for shopping, wholesale, events, and retail locations.'
        ]
    }
    OUT.write_text(json.dumps(site_data, indent=2), encoding='utf-8')
    print(json.dumps({'featured_count': len(site_data['featured']), 'out': str(OUT)}, indent=2))

if __name__ == '__main__':
    main()
