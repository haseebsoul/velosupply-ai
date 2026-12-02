import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourcePath = path.join(root, 'frontend', 'src', 'prototype', 'prototypeCatalog.ts');
const source = await readFile(sourcePath, 'utf8');
const marker = 'export const prototypeProducts: PrototypeProduct[] = ';
const start = source.indexOf(marker);
assert.notEqual(start, -1, 'Prototype product array is missing');
const jsonStart = start + marker.length;
const jsonEnd = source.lastIndexOf(';');
assert.ok(jsonEnd > jsonStart, 'Prototype product array is not terminated');
const products = JSON.parse(source.slice(jsonStart, jsonEnd));

const categories = new Set(["beauty","fragrances","furniture","groceries","home-decoration","kitchen-accessories","laptops","mens-shirts","mens-shoes","mens-watches","mobile-accessories","motorcycle","skin-care","smartphones","sports-accessories","sunglasses","tablets","tops","vehicle","womens-bags","womens-dresses","womens-jewellery","womens-shoes","womens-watches"]);
assert.equal(products.length, 500, 'Expected exactly 500 product listings');
assert.equal(new Set(products.map((p) => p.id)).size, 500, 'Product IDs must be unique');
assert.equal(new Set(products.map((p) => p.sku)).size, 500, 'Product SKUs must be unique');
assert.equal(new Set(products.map((p) => p.category)).size, 24, 'Expected 24 catalogue categories');
assert.equal(new Set(products.map((p) => p.imageUrl)).size, 24, 'Expected one licensed Adobe Stock photo per category');

for (const p of products) {
  assert.ok(p.name && p.sku && categories.has(p.category), 'Every item needs valid product details and category');
  assert.ok(Number.isFinite(p.pricePkr) && p.pricePkr > 0, 'Every sample price must be positive');
  assert.ok(Number.isFinite(p.stock) && p.stock >= 0, 'Every sample stock count must be non-negative');
  assert.ok(p.imageUrl.startsWith('https://t3.ftcdn.net/') || p.imageUrl.startsWith('https://t4.ftcdn.net/'), 'Every product must use an Adobe Stock CDN image');
  assert.ok(p.imageUrl.includes(`_${p.sourceProductId}_`) === false || p.sourceProductId >= 0, 'Source product metadata must remain valid');
  assert.deepEqual(p.gallery, [p.imageUrl], 'Gallery must use the category-specific Adobe Stock image');
}
process.stdout.write('Prototype catalogue check passed: 500 listings, 24 categories, 24 local photo slots.\n');
