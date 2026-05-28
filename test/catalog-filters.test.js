const { test, before } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

let filters;

before(async () => {
  const modulePath = pathToFileURL(
    path.join(__dirname, '..', 'src', 'public', 'catalog-filters.mjs')
  ).href;
  filters = await import(modulePath);
});

test('filterByRating keeps only items above threshold', () => {
  const products = [{ avgRating: 4.5 }, { avgRating: 3.2 }];
  const result = filters.filterByRating(products, 4);
  assert.equal(result.length, 1);
  assert.equal(result[0].avgRating, 4.5);
});

test('prioritizeByRating moves matching products first without filtering out the rest', () => {
  const products = [{ name: 'Low', avgRating: 3.2 }, { name: 'High', avgRating: 4.7 }];
  const result = filters.prioritizeByRating(products, 4);

  assert.equal(result.length, 2);
  assert.equal(result[0].name, 'High');
  assert.equal(result[1].name, 'Low');
});

test('prioritizeByReleaseYear moves matching release year first', () => {
  const products = [
    { name: 'Old', specifications: [{ key: 'Рік випуску', value: '2023' }] },
    { name: 'New', specifications: [{ key: 'Рік випуску', value: '2024' }] }
  ];
  const result = filters.prioritizeByReleaseYear(products, 2024);

  assert.equal(result.length, 2);
  assert.equal(result[0].name, 'New');
});

test('filterByQuery matches name, brand and category', () => {
  const products = [
    { name: 'Neo X1', brand: { name: 'Neo' }, category: { name: 'Phones' } },
    { name: 'AeroBook', brand: { name: 'Aero' }, category: { name: 'Ноутбуки' } }
  ];
  const result = filters.filterByQuery(products, 'neo');
  assert.equal(result.length, 1);
  assert.equal(result[0].name, 'Neo X1');

  const categoryResult = filters.filterByQuery(products, 'ноут');
  assert.equal(categoryResult.length, 1);
  assert.equal(categoryResult[0].name, 'AeroBook');
});

test('sortProducts sorts by price', () => {
  const products = [
    { variants: [{ price: 200 }] },
    { variants: [{ price: 100 }] }
  ];
  const result = filters.sortProducts(products, 'asc');
  assert.equal(result[0].variants[0].price, 100);
});

test('buildCategoryIndex returns descendant ids', () => {
  const categories = [
    {
      id: '1',
      name: 'Root',
      children: [{ id: '2', name: 'Child', children: [] }]
    }
  ];
  const { index } = filters.buildCategoryIndex(categories);
  assert.ok(index.get('1').has('1'));
  assert.ok(index.get('1').has('2'));
});

test('filterByCategory filters by category id set', () => {
  const categories = [
    {
      id: '1',
      name: 'Root',
      children: [{ id: '2', name: 'Child', children: [] }]
    }
  ];
  const { index } = filters.buildCategoryIndex(categories);
  const products = [
    { categoryId: '1' },
    { categoryId: '2' },
    { categoryId: '3' }
  ];
  const result = filters.filterByCategory(products, '1', index);
  assert.equal(result.length, 2);
});
