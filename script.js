const dataUrl = './site-data.json';

const productGrid = document.querySelector('#product-grid');
const storyPoints = document.querySelector('#story-points');
const collectionGrid = document.querySelector('#collection-grid');
const experienceList = document.querySelector('#experience-list');

const truncate = (text, count = 120) => {
  if (!text) return '';
  return text.length > count ? `${text.slice(0, count).trim()}…` : text;
};

fetch(dataUrl)
  .then((response) => response.json())
  .then((data) => {
    renderProducts(data.featured || []);
    renderStory(data.brand?.about || []);
    renderCollections(data.collections || []);
    renderExperience(data.experience || []);
  })
  .catch((error) => {
    console.error('Failed to load site data', error);
    productGrid.innerHTML = '<p>Unable to load product data.</p>';
  });

function renderProducts(products) {
  productGrid.innerHTML = products
    .map(
      (product) => `
        <article class="product-card">
          <img src="${product.image}" alt="${product.title}" loading="lazy" />
          <div class="product-body">
            <span class="pill">${product.category || 'Collection'}</span>
            <div class="product-meta">
              <h3>${product.title}</h3>
              <span class="price">${product.price || 'Shop now'}</span>
            </div>
            <p>${truncate(product.description, 150)}</p>
            <a class="card-link" href="${product.url}" target="_blank" rel="noreferrer">View original product →</a>
          </div>
        </article>
      `
    )
    .join('');
}

function renderStory(points) {
  storyPoints.innerHTML = points
    .map(
      (point, index) => `
        <article class="story-point">
          <p class="eyebrow">0${index + 1}</p>
          <h3>${storyHeadline(index)}</h3>
          <p>${point}</p>
        </article>
      `
    )
    .join('');
}

function storyHeadline(index) {
  return [
    'Built on hustle culture',
    'A founder story with weight',
    'A broader lifestyle audience'
  ][index] || 'Brand legacy';
}

function renderCollections(collections) {
  collectionGrid.innerHTML = collections
    .map(
      (collection) => `
        <article class="collection-card">
          <p class="eyebrow">Collection</p>
          <h3>${collection.name}</h3>
          <p>${collection.description}</p>
        </article>
      `
    )
    .join('');
}

function renderExperience(items) {
  experienceList.innerHTML = items
    .map(
      (item, index) => `
        <article class="experience-item">
          <p class="eyebrow">0${index + 1}</p>
          <h3>${experienceHeadline(index)}</h3>
          <p>${item}</p>
        </article>
      `
    )
    .join('');
}

function experienceHeadline(index) {
  return [
    'Navigation + discovery',
    'Story + trust',
    'Merchandising',
    'Business conversion'
  ][index] || 'Upgrade';
}
