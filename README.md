# The Koon House

A React and Vite storefront for oyster mushrooms, a wrapping machine and packing bags. Customers can ask about availability, choose quantities and make enquiries. Payment, delivery and final order confirmation happen directly with the business.

## Run locally

Use Node.js 22.12+ or a compatible newer version and npm. The project was tested with Node.js 24.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Open `/admin` on the same address and port in a second tab to manage the shop locally. On Windows, use `npm.cmd` if PowerShell blocks the npm script.

- `npm test` checks the date, stock, data migration, price and message logic.
- `npm run build` writes the static storefront to `dist/`.
- `npm run preview` serves that build locally. Each port has its own browser storage.

## Configure the storefront

The local dashboard is available on `localhost`, `127.0.0.1` and IPv6 loopback. It has no login. Local edits apply only to that browser profile and origin. The public site reads the bundled business and catalogue data and routes visitors away from `/admin`. Hostname checks control the interface only and provide no authentication.

For a public build, configure the following before running `npm run build`.

- The storefront uses the public WhatsApp number in `src/data/business.js`. To override it, set `VITE_WHATSAPP_NUMBER` in `.env.local` or the build environment with the country code and digits only. Set it to an empty string to disable the default number. Never put secrets in a Vite client variable.
- Edit `src/data/business.js` to set product-specific WhatsApp numbers, Instagram, location, hours, validated storage instructions or delivery information.
- Edit `src/data/products.js` for confirmed names, prices, stock, preferences and specifications. Use the first product name for the single mushroom variety. Leave a price blank to hide it on the storefront.
- `src/data/store.js` starts with an empty harvest list. Only add grower-confirmed records. Use `createBatch` from `src/utils/harvest.js` to create each record once, then store its resulting fields including its permanent ID and dates. Never generate a harvest relative to the visitor’s current date.

Static updates require rebuilding and redeploying. The dashboard cannot publish changes to other devices. Live shared inventory requires an authenticated owner interface, server-side validation, a database and a stock check when accepting an order. Enabled products without a recorded harvest or stock count show **Available**. Confirm stock with the customer before accepting an order.

## Local dashboard

1. Open **Business settings** at `/admin#settings`. Enter the main number and optional product overrides. Leave the default shelf life blank until the owner has validated it for the product and storage conditions.
2. In **Product management**, expand a product, enter verified details and save it. For machines and bags, blank stock means customers can ask about availability. Zero means sold out. Disabling a product keeps its card visible and prevents product orders.
3. Under **Harvest management**, select the actual harvest date, enter kilograms and a positive whole number of days, check the expiry preview and record the harvest. Changing the default shelf life affects future entries only.
4. Update remaining stock manually as orders are accepted. **Mark sold out** sets it to zero. The original harvested weight is preserved. Before expiry, the actual remaining weight can be restored.

### Quantities and prices

| Product | Selection | Inventory | Optional price in INR |
| --- | --- | --- | --- |
| Oyster Mushroom | Preferred pack weight | Remaining kg per batch, gram precision | Per kg × weight in kg × quantity |
| Wrapping Machine | Number of machines | Units | Per machine × quantity |
| Mushroom Packing Bags | Bag size, bags per pack and number of packs | Packs shared across options | Per bag × bags per pack × quantity |

Pack options are customer preferences until confirmed by the owner. Enter gram weights, bag sizes and pack counts as comma-separated lists. For prices and stock that vary by size, add per-option inventory before taking orders.

### Harvest dates

All business dates use Asia/Kolkata. Expiry is harvest date plus shelf life. The storefront stops offering a batch at the **start** of its expiry date in India. Confirm this cutoff with the owner.

- Before any harvest is recorded, customers can ask about the next harvest. No dates or stock counts are invented.
- The newest eligible batch that can supply a selected pack determines the displayed dates. Quantity is limited to one batch. Expired and sold-out stock is excluded. When no recorded batch can fulfil a pack, the purchase button stays disabled.
- Stock harvested on the current date is **Freshly Harvested**. Older stock expiring tomorrow is **Expiring Soon**. Other eligible stock is **Available**. The dashboard counts all active batches expiring tomorrow.
- Recalculation happens on load, at India midnight, on focus and visibility changes, on page restoration, after edits and before a purchase enquiry.

### Contact

WhatsApp uses `https://wa.me/<digits>?text=<encoded message>`. A product override takes priority over the main number. Bulk and general enquiries use the main number. If a number is missing, customers can copy their message and follow the link to the supplied Instagram profile. Nothing is sent automatically. Opening a conversation does not confirm an order or reserve stock.

### Local data

`src/services/storage.js` uses the key `koon-house:store:v2`. The first visit imports saved settings, product edits and owner-recorded batches from v1. The original generated batches are excluded. The old defaults of 8 tools and 30 packs are indistinguishable from manually entered values of the same size, so they revert to enquiry status. Re-enter those counts if correct. The old key is left intact.

Changes sync across tabs on the same origin. Concurrent writes can overwrite one another. If storage is blocked, changes are temporary. Existing local data takes precedence over bundled defaults.

### Brand assets and hosting

The provided `koonhouse.jpg` supplies the brand emblem. The favicon and floating mascot use `public/mascot.svg`. The supplied reference HTML remains separate from the storefront.

The five current photos are AI-generated illustrations. The closed box avoids implying a particular machine model. See [photography prompts and paths](docs/photography.md). Use real business photos when available, update alt text and keep both hero sizes in `public/images/`.

Serve the built `dist/` directory over HTTPS with a fallback to `index.html`. Do not serve the project root. Set absolute Open Graph URLs when the public domain is known. Confirm the business contact, products, harvest policy and image accuracy before publishing.
