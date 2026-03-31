import json
import re
from pathlib import Path
from urllib.parse import urljoin, urlparse, parse_qs

import requests
from bs4 import BeautifulSoup

BASE = 'https://www.hustlinusa.com/'
OUT = Path('/mnt/7DC21CFC5AB9C3AB/Apps/code/hustlinusa-redesign')
SESSION = requests.Session()
SESSION.headers.update({'User-Agent': 'Mozilla/5.0 Hermes Agent redesign audit'})


def get(url: str) -> str:
    resp = SESSION.get(url, timeout=30)
    resp.raise_for_status()
    return resp.text


def clean(text: str) -> str:
    return re.sub(r'\s+', ' ', text or '').strip()


def soup(url: str) -> BeautifulSoup:
    return BeautifulSoup(get(url), 'html.parser')


def extract_home():
    s = soup(BASE)
    title = clean(s.title.get_text()) if s.title else ''
    links = []
    for a in s.find_all('a', href=True):
        href = urljoin(BASE, a['href'])
        if 'hustlinusa.com' not in urlparse(href).netloc:
            continue
        txt = clean(a.get_text(' ', strip=True))
        if txt:
            links.append({'text': txt, 'url': href})
    seen = []
    dedup = set()
    for item in links:
        key = (item['text'], item['url'])
        if key not in dedup:
            dedup.add(key)
            seen.append(item)

    featured = []
    for a in s.find_all('a', href=True):
        href = urljoin(BASE, a['href'])
        if 'ProductDetails.asp' not in href:
            continue
        name = clean(a.get_text(' ', strip=True))
        img = None
        img_tag = a.find('img')
        if img_tag and img_tag.get('src'):
            img = urljoin(BASE, img_tag['src'])
        featured.append({'name': name, 'url': href, 'image': img})
    unique_featured = []
    dedup = set()
    for item in featured:
        key = item['url']
        if key not in dedup:
            dedup.add(key)
            unique_featured.append(item)

    top_notice = clean(' '.join(x.get_text(' ', strip=True) for x in s.select('#top_nav, #display_menu_3')))
    return {
        'title': title,
        'top_notice': top_notice,
        'links': seen,
        'featured': unique_featured,
    }


def extract_categories():
    s = soup(urljoin(BASE, 'cindex.asp'))
    categories = []
    for a in s.find_all('a', href=True):
        href = urljoin(BASE, a['href'])
        if 'SearchResults.asp?Cat=' not in href:
            continue
        text = clean(a.get_text(' ', strip=True))
        cat = parse_qs(urlparse(href).query).get('Cat', [''])[0]
        categories.append({'id': cat, 'name': text, 'url': href})
    dedup = []
    seen = set()
    for item in categories:
        key = (item['id'], item['url'])
        if key not in seen and item['name']:
            seen.add(key)
            dedup.append(item)
    return dedup


def extract_product_links():
    pages = [urljoin(BASE, 'pindex.asp'), BASE]
    links = {}
    for page in pages:
        s = soup(page)
        for a in s.find_all('a', href=True):
            href = urljoin(BASE, a['href'])
            if 'ProductDetails.asp?ProductCode=' in href:
                code = parse_qs(urlparse(href).query).get('ProductCode', [''])[0]
                links[code] = href
    return [{'code': code, 'url': href} for code, href in sorted(links.items()) if code]


def extract_product(url: str):
    s = soup(url)
    title = clean(s.title.get_text()) if s.title else ''
    code = parse_qs(urlparse(url).query).get('ProductCode', [''])[0]
    breadcrumb = clean(' '.join(x.get_text(' ', strip=True) for x in s.select('.vCSS_breadcrumb_td')))
    price_nodes = s.select('.product_productprice')
    price = clean(price_nodes[0].get_text(' ', strip=True)) if price_nodes else ''
    desc_nodes = s.select('#ProductDetail_ProductDetails_div, .ProductDetail_ProductDetails_div, .product_description')
    desc = clean(desc_nodes[0].get_text(' ', strip=True)) if desc_nodes else ''
    og = s.find('meta', attrs={'property': 'og:image'})
    main_image = og['content'] if og and og.get('content') else None
    imgs = []
    for img in s.find_all('img', src=True):
        src = urljoin(BASE, img['src'])
        if '/photos/' in src:
            imgs.append(src)
    images = []
    for i in imgs:
        if i not in images:
            images.append(i)
    options = []
    for sel in s.find_all('select'):
        name = sel.get('name') or sel.get('id') or ''
        label = None
        parent_row = sel.find_parent('tr')
        if parent_row:
            tds = parent_row.find_all('td')
            if tds:
                label = clean(tds[0].get_text(' ', strip=True))
        vals = [clean(o.get_text(' ', strip=True)) for o in sel.find_all('option') if clean(o.get_text(' ', strip=True))]
        options.append({'name': name, 'label': label, 'values': vals})
    same_category = []
    footer_text = clean(' '.join(x.get_text(' ', strip=True) for x in s.select('.product-cart-btm, .v65-product-related, .v65-product-related-cell')))
    for a in s.find_all('a', href=True):
        href = urljoin(BASE, a['href'])
        txt = clean(a.get_text(' ', strip=True))
        if 'SearchResults.asp?Cat=' in href and txt:
            same_category.append({'name': txt, 'url': href})
    return {
        'code': code,
        'title': title,
        'url': url,
        'breadcrumb': breadcrumb,
        'price': price,
        'description': desc,
        'main_image': main_image,
        'images': images,
        'options': options,
        'related_blob': footer_text,
        'categories': same_category,
    }


def extract_about():
    url = urljoin(BASE, 'AboutUs.asp')
    s = soup(url)
    text = clean(' '.join(x.get_text(' ', strip=True) for x in s.select('#content_area, #main_content')))
    return {'url': url, 'text': text}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    data = {
        'home': extract_home(),
        'about': extract_about(),
        'categories': extract_categories(),
    }
    products = []
    for item in extract_product_links():
        try:
            products.append(extract_product(item['url']))
        except Exception as e:
            products.append({'code': item['code'], 'url': item['url'], 'error': str(e)})
    data['products'] = products
    (OUT / 'scraped-data.json').write_text(json.dumps(data, indent=2), encoding='utf-8')
    summary = {
        'category_count': len(data['categories']),
        'product_count': len(products),
        'sample_products': [p.get('title') for p in products[:10]],
    }
    (OUT / 'scrape-summary.json').write_text(json.dumps(summary, indent=2), encoding='utf-8')
    print(json.dumps(summary, indent=2))


if __name__ == '__main__':
    main()
