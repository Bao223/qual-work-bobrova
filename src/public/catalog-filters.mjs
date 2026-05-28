export const sortProducts = (products, priceOrder) => {
  if (!priceOrder) {
    return [...products];
  }

  return [...products].sort((a, b) => {
    const priceA = a.variants?.[0]?.discountPrice ?? a.variants?.[0]?.price ?? 0;
    const priceB = b.variants?.[0]?.discountPrice ?? b.variants?.[0]?.price ?? 0;

    return priceOrder === 'asc' ? priceA - priceB : priceB - priceA;
  });
};

export const filterByRating = (products, minRating) => {
  if (!minRating) {
    return products;
  }

  return products.filter((product) => Number(product.avgRating ?? 0) >= Number(minRating));
};

export const prioritizeByRating = (products, minRating) => {
  if (!minRating) {
    return [...products];
  }

  const threshold = Number(minRating);
  if (!Number.isFinite(threshold)) {
    return [...products];
  }

  return [...products].sort((a, b) => {
    const aMatches = Number(a.avgRating ?? 0) >= threshold ? 1 : 0;
    const bMatches = Number(b.avgRating ?? 0) >= threshold ? 1 : 0;

    if (aMatches !== bMatches) {
      return bMatches - aMatches;
    }

    return Number(b.avgRating ?? 0) - Number(a.avgRating ?? 0);
  });
};

const extractReleaseYear = (product) => {
  if (product.releaseYear) {
    return Number(product.releaseYear);
  }

  const specs = Array.isArray(product.specifications) ? product.specifications : [];
  const releaseSpec = specs.find((spec) => {
    const key = String(spec.key ?? '').toLowerCase();
    return key.includes('рік') || key.includes('year') || key.includes('випуск');
  });
  const rawValue = releaseSpec?.value ?? specs.map((spec) => spec.value).join(' ');
  const match = String(rawValue ?? '').match(/\b(20\d{2})\b/);

  return match ? Number(match[1]) : 0;
};

export const prioritizeByReleaseYear = (products, releaseYear) => {
  if (!releaseYear) {
    return [...products];
  }

  const expected = Number(releaseYear);
  if (!Number.isFinite(expected)) {
    return [...products];
  }

  return [...products].sort((a, b) => {
    const aMatches = extractReleaseYear(a) === expected ? 1 : 0;
    const bMatches = extractReleaseYear(b) === expected ? 1 : 0;

    if (aMatches !== bMatches) {
      return bMatches - aMatches;
    }

    return extractReleaseYear(b) - extractReleaseYear(a);
  });
};

export const filterByCategory = (products, categoryId, categoryIndex) => {
  if (!categoryId) {
    return products;
  }

  const ids = categoryIndex?.get?.(String(categoryId));
  if (!ids) {
    return products;
  }

  return products.filter((product) => ids.has(String(product.categoryId)));
};

export const filterByQuery = (products, query) => {
  if (!query) {
    return products;
  }

  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return products;
  }

  return products.filter((product) => {
    const name = product.name?.toLowerCase?.() ?? '';
    const brand = product.brand?.name?.toLowerCase?.() ?? '';
    const category = product.category?.name?.toLowerCase?.() ?? '';
    return name.includes(normalized) || brand.includes(normalized) || category.includes(normalized);
  });
};

export const buildCategoryIndex = (categories = []) => {
  const index = new Map();
  const labels = new Map();

  const walk = (node) => {
    if (!node || node.id == null) {
      return [];
    }

    const children = Array.isArray(node.children) ? node.children : [];
    const descendantIds = children.flatMap(walk);
    const ids = new Set([String(node.id), ...descendantIds.map(String)]);
    index.set(String(node.id), ids);
    labels.set(String(node.id), node.name ?? 'Без назви');
    return Array.from(ids);
  };

  categories.forEach(walk);
  return { index, labels };
};
