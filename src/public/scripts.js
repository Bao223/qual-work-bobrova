import {
  sortProducts,
  prioritizeByRating,
  prioritizeByReleaseYear,
  filterByCategory,
  filterByQuery,
  buildCategoryIndex
} from './catalog-filters.mjs';

const heroGallery = document.getElementById('hero-gallery');
const productGrid = document.getElementById('product-grid');
const productCount = document.getElementById('product-count');
const emptyState = document.getElementById('product-empty');
const priceFilter = document.getElementById('filter-price');
const ratingFilter = document.getElementById('filter-rating');
const releaseFilter = document.getElementById('filter-release');
const catalogList = document.getElementById('catalog-list');
const searchInput = document.querySelector('.search__input');
const searchForm = document.querySelector('.search');

let cachedProducts = [];
let selectedCategoryId = null;
let categoryIndex = new Map();
let catalogLabels = new Map();
let searchQuery = '';

const createProductCard = (product) => {
  const card = document.createElement('article');
  card.className = 'product-card';

  const previewImage =
    product.images?.[0]?.url ??
    'https://via.placeholder.com/240x180.png?text=Cyberstore';

  const currentPrice =
    product.variants?.[0]?.discountPrice ?? product.variants?.[0]?.price ?? 0;
  const oldPrice = product.variants?.[0]?.discountPrice
    ? product.variants?.[0]?.price
    : null;
  const variantId = product.variants?.[0]?.id;

  card.innerHTML = `
    <img class="product-card__image" src="${previewImage}" alt="${product.images?.[0]?.alt ?? product.name}" loading="lazy" />
    <p class="product-card__brand">${product.brand?.name ?? 'Невідомий бренд'}</p>
    <h3 class="product-card__title">${product.name}</h3>
    <div class="product-card__price">
      <span class="product-card__price-current">${Number(currentPrice).toLocaleString('uk-UA')} ₴</span>
      ${oldPrice ? `<span class="product-card__price-old">${Number(oldPrice).toLocaleString('uk-UA')} ₴</span>` : ''}
    </div>
    <div class="product-card__rating" aria-label="Рейтинг ${product.avgRating?.toFixed?.(1) ?? '0'} з 5">
      <span class="product-card__rating-label">Рейтинг:</span>
      <span class="product-card__rating-value">${Number(product.avgRating ?? 0).toFixed(1)}</span>
      <span class="product-card__rating-count">(${product.reviews?.length ?? 0})</span>
    </div>
    <ul class="product-card__specs">
      ${product.specifications?.slice(0, 3).map((spec) => `<li>${spec.value}</li>`).join('') ?? ''}
    </ul>
    <div class="product-card__actions">
      <a class="product-card__link" href="/catalog/product/${product.slug ?? product.id}">Детальніше</a>
      ${variantId ? `
        <form method="post" action="/profile/basket/items">
          <input type="hidden" name="variantId" value="${variantId}" />
          <input type="hidden" name="quantity" value="1" />
          <input type="hidden" name="redirectTo" value="/" />
          <button class="product-card__favorite product-card__icon-action" type="submit" title="До кошика" aria-label="До кошика">
            <img src="/img/to-basket.png" alt="" />
          </button>
        </form>
      ` : ''}
      <form method="post" action="/profile/wishlist/items">
        <input type="hidden" name="productId" value="${product.id}" />
        <input type="hidden" name="redirectTo" value="/" />
        <button class="product-card__favorite product-card__icon-action" type="submit" title="Додати в обране" aria-label="Додати в обране">
          <img src="/img/add-favorite.png" alt="" />
        </button>
      </form>
    </div>
  `;

  return card;
};

const renderProducts = (products) => {
  productGrid.innerHTML = '';

  if (!products.length) {
    emptyState.hidden = false;
    productCount.textContent = '';
    return;
  }

  emptyState.hidden = true;
  productCount.textContent = `${products.length} товар(ів)`;

  const fragment = document.createDocumentFragment();
  products.forEach((product) => fragment.appendChild(createProductCard(product)));
  productGrid.appendChild(fragment);
};

const applyFilters = () => {
  const priceOrder = priceFilter?.value ?? '';
  const minRating = ratingFilter?.value ?? '';
  const releaseYear = releaseFilter?.value ?? '';

  const byCategory = filterByCategory(cachedProducts, selectedCategoryId, categoryIndex);
  const byQuery = filterByQuery(byCategory, searchQuery);
  const byRating = prioritizeByRating(byQuery, minRating);
  const byReleaseYear = prioritizeByReleaseYear(byRating, releaseYear);
  const sorted = sortProducts(byReleaseYear, priceOrder);

  renderProducts(sorted);
};

const renderHero = (products) => {
  if (!heroGallery) {
    return;
  }

  heroGallery.innerHTML = '';
  const images = products.flatMap((product) => product.images || []).slice(0, 6);

  if (!images.length) {
    heroGallery.innerHTML = '<p>Зображення завантажуються...</p>';
    return;
  }

  const fragment = document.createDocumentFragment();
  images.forEach((image) => {
    const picture = document.createElement('img');
    picture.src = image.url;
    picture.alt = image.alt ?? 'Зображення товару';
    fragment.appendChild(picture);
  });

  heroGallery.appendChild(fragment);
};

const fetchProducts = async () => {
  try {
    const response = await fetch('/catalog/products');

    if (!response.ok) {
      throw new Error('Не вдалося отримати товари');
    }

    const products = await response.json();
    cachedProducts = Array.isArray(products) ? products : [];
    renderHero(cachedProducts);
    applyFilters();
  } catch (error) {
    console.error(error);
    if (emptyState) {
      emptyState.hidden = false;
      emptyState.textContent = 'Сталася помилка під час завантаження товарів.';
    }
  }
};

priceFilter?.addEventListener('change', applyFilters);
ratingFilter?.addEventListener('change', applyFilters);
releaseFilter?.addEventListener('change', applyFilters);

if (searchInput) {
  searchInput.addEventListener('input', (event) => {
    searchQuery = event.target.value;
    applyFilters();
  });
}

if (searchForm) {
  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    searchQuery = searchInput?.value ?? '';
    applyFilters();
    productGrid?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

const showCatalogMessage = (message) => {
  if (!catalogList) {
    return;
  }

  catalogList.innerHTML = '';
  const item = document.createElement('li');
  item.className = 'catalog-menu__empty';
  item.textContent = message;
  catalogList.appendChild(item);
};

const normalizeCategories = (nodes = []) =>
  nodes
    .filter((node) => node && node.isVisible !== false)
    .map((node) => ({
      ...node,
      children: normalizeCategories(node.children || [])
    }));

const createCategoryItem = (category, level = 0) => {
  const item = document.createElement('li');
  item.className = `catalog-menu__item catalog-menu__item--level-${level}`;

  const label = document.createElement('button');
  label.type = 'button';
  label.className = 'catalog-menu__button';
  label.textContent = category.name ?? 'Без назви';
  label.dataset.categoryId = category.id;
  item.appendChild(label);

  if (Array.isArray(category.children) && category.children.length) {
    const sublist = document.createElement('ul');
    sublist.className = 'catalog-menu__sublist';
    category.children
      .map((child) => createCategoryItem(child, level + 1))
      .forEach((child) => sublist.appendChild(child));
    item.appendChild(sublist);
  }

  return item;
};

const setActiveCategory = (categoryId) => {
  if (!catalogList) {
    return;
  }

  const id = categoryId ? String(categoryId) : '';
  catalogList.querySelectorAll('.catalog-menu__button').forEach((button) => {
    const isActive = button.dataset.categoryId === id;
    button.classList.toggle('is-active', isActive);
  });
};

const renderCatalogCategories = (categories = []) => {
  if (!catalogList) {
    return;
  }

  const normalized = normalizeCategories(categories);
  const { index, labels } = buildCategoryIndex(normalized);
  categoryIndex = index;
  catalogLabels = labels;

  catalogList.innerHTML = '';

  if (!normalized.length) {
    showCatalogMessage('Категорії поки що відсутні.');
    return;
  }

  const fragment = document.createDocumentFragment();
  const allItem = document.createElement('li');
  allItem.className = 'catalog-menu__item catalog-menu__item--all';
  const allButton = document.createElement('button');
  allButton.type = 'button';
  allButton.className = 'catalog-menu__button is-active';
  allButton.dataset.categoryId = '';
  allButton.textContent = 'Усі категорії';
  allItem.appendChild(allButton);
  fragment.appendChild(allItem);

  normalized
    .map((category) => createCategoryItem(category))
    .forEach((categoryNode) => fragment.appendChild(categoryNode));
  catalogList.appendChild(fragment);

  if (selectedCategoryId) {
    setActiveCategory(selectedCategoryId);
  }
};

const loadCatalogCategories = async () => {
  if (!catalogList) {
    return;
  }

  try {
    const response = await fetch('/catalog/categories');

    if (!response.ok) {
      throw new Error('Не вдалося отримати категорії');
    }

    const categories = await response.json();
    renderCatalogCategories(Array.isArray(categories) ? categories : []);
  } catch (error) {
    console.error(error);
    showCatalogMessage('Не вдалося завантажити категорії. Спробуйте пізніше.');
  }
};

const updateCategorySelection = (categoryId) => {
  selectedCategoryId = categoryId || null;
  setActiveCategory(selectedCategoryId);
  applyFilters();

  if (typeof window !== 'undefined') {
    const url = new URL(window.location.href);
    if (selectedCategoryId) {
      url.searchParams.set('category', selectedCategoryId);
    } else {
      url.searchParams.delete('category');
    }
    window.history.replaceState({}, '', url);
  }
};

const readInitialCategory = () => {
  if (typeof window === 'undefined') {
    return null;
  }
  const params = new URLSearchParams(window.location.search);
  return params.get('category');
};

const initializeCatalogMenu = () => {
  if (!catalogList) {
    return;
  }

  selectedCategoryId = readInitialCategory();
  catalogList.addEventListener('click', (event) => {
    const button = event.target.closest('.catalog-menu__button');
    if (!button) {
      return;
    }
    updateCategorySelection(button.dataset.categoryId || null);
  });

  loadCatalogCategories();
};

document.addEventListener('DOMContentLoaded', () => {
  initializeCatalogMenu();

  if (productGrid && productCount && emptyState) {
    fetchProducts();
  }
});
