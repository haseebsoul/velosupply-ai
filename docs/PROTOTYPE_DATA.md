# Prototype data and image provenance

## Catalogue

- Generated static listings: **500**
- Product categories: **24**
- Curated category photo slots: **24** (one per category)
- Image paths: local files under `frontend/public/images/products/`
- Product photos: Adobe Stock assets; files are added after the exact assets are licensed and downloaded

Product names and descriptions are derived from the MIT-licensed DummyJSON sample catalogue. Each catalogue category has a separate local image path. Until Adobe Stock files are licensed and added, the app shows a calm category fallback instead of a broken icon or unrelated battery placeholder.

## Data behaviour

`frontend/src/prototype/prototypeCatalog.ts` is a static TypeScript fixture. It is imported by the frontend and does not call any API.

Runtime cart, checkout, order and inventory changes are React state only. They are not persisted. Refreshing the tab restores the initial demo fixture and removes the temporary changes.

## Source and license

Product sample data source: [Ovi/DummyJSON](https://github.com/Ovi/DummyJSON), licensed under the MIT License. A copy of the MIT license notice is provided in the root `THIRD_PARTY_NOTICES.txt`.

Product image references are supplied by the DummyJSON public CDN. The VeloSupply prototype does not claim ownership of those images. For public launch or commercial use, review the upstream source and image terms and replace them with assets that VeloSupply owns or has licensed for the intended use.

## Not production data

No record in the static catalogue is a real Pakistani supplier offer or verified inventory position. The catalogue is only for layout, search, category, filtering, cart and workflow evaluation.
