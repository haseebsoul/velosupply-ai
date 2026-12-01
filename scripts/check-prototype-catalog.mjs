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

assert.equal(products.length, 500, 'Expected exactly 500 generated product listings');
assert.equal(new Set(products.map((product) => product.id)).size, 500, 'Product IDs must be unique');
assert.equal(new Set(products.map((product) => product.sku)).size, 500, 'Product SKUs must be unique');
assert.equal(new Set(products.map((product) => product.imageUrl)).size, 500, 'Expected 500 distinct product image URLs');
assert.equal(new Set(products.map((product) => product.category)).size, 24, 'Expected 24 catalogue categories');

for (const product of products) {
  assert.ok(product.name && product.sku && product.category, 'Every product needs a name, SKU and category');
  assert.ok(Number.isFinite(product.pricePkr) && product.pricePkr > 0, 'Every sample price must be a positive number');
  assert.ok(Number.isFinite(product.stock) && product.stock >= 0, 'Every sample stock count must be non-negative');
  assert.ok(product.imageUrl.startsWith('https://cdn.dummyjson.com/product-images/'), 'Every image must use the documented DummyJSON image CDN');
}

process.stdout.write('Prototype catalogue check passed: 500 listings, 500 distinct image URLs, 24 categories.\n');
