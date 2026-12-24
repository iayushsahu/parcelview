# Parcelview

A TypeScript Next.js workspace for importing orders and reviewing order performance.

## Run locally

Install dependencies with `npm install`, configure the values in `.env.example` in your local `.env`, and run `npm run dev`. Open http://localhost:3000.

The sign-in flow uses the existing Clerk integration. The order API uses the existing allowed-email list and forwards requests to the configured Apps Script endpoints.

## Apps Script responses

The GET endpoint should return an array of order objects or an object containing an `orders`, `data`, or `rows` array. A two-dimensional array with a header row is also supported. Order fields are `orderDate`, `platform`, `orderId`, `state`, `productName`, `status`, `qty`, `buyPrice`, `sellPrice`, `packaging`, `shipping`, `marketplaceFees`, and `returnCharges`. Dates may be ISO dates or day-month-year dates. Common spreadsheet headings are also accepted.

POST receives batches of up to 50 orders and expects a JSON response with `success` and optionally `added` and `skipped` arrays. The configured API key is passed as the `key` query parameter, following the existing integration.

## Map

The simplified state paths in `lib/india-map.json` derive from [India States and UTs 2019](https://github.com/india-in-data/india-states-2019). Boundaries and names follow that dataset. The TypeScript preparation script in `scripts/prepare-map.ts` regenerates the paths.
