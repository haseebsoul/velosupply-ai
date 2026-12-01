# Prototype data and image provenance

## Catalogue

- Generated static listings: **500**
- Product categories: **24**
- Unique product image URLs: **500**
- Image host: `cdn.dummyjson.com`
- Image delivery: remote CDN; internet connection required
- Local image files: the 16 replaceable landing-page JPEG slots already present under `frontend/public/images/landing/`

The sample listing titles, descriptions, categories, brands and image references are based on the MIT-licensed DummyJSON sample catalogue. The 500 listings are produced by expanding sample product names into catalogue variants and assigning distinct image URLs from the dataset's product galleries and thumbnails.

All prototype-specific values are generated and must be treated as fake: PKR prices, availability/stock, suppliers, hub assignments, customer names and emails, orders, ratings in the expanded fixture, fulfilment states, metrics, stock alerts, audit activity and reports.

## Data behaviour

`frontend/src/prototype/prototypeCatalog.ts` is a static TypeScript fixture. It is imported by the frontend and does not call any API.

Runtime cart, checkout, order and inventory changes are React state only. They are not persisted. Refreshing the tab restores the initial demo fixture and removes the temporary changes.

## Source and license

Product sample data source: [Ovi/DummyJSON](https://github.com/Ovi/DummyJSON), licensed under the MIT License. A copy of the MIT license notice is provided in the root `THIRD_PARTY_NOTICES.txt`.

Product image references are supplied by the DummyJSON public CDN. The VeloSupply prototype does not claim ownership of those images. For public launch or commercial use, review the upstream source and image terms and replace them with assets that VeloSupply owns or has licensed for the intended use.

## Not production data

No record in the static catalogue is a real Pakistani supplier offer or verified inventory position. The catalogue is only for layout, search, category, filtering, cart and workflow evaluation.
