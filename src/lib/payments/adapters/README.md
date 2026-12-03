# Payment provider adapters

No payment gateway is registered yet. astro-raj.com mentions "payment gateway" but does not name one,
so none has been assumed.

To add a gateway once the client confirms it:

1. Create `src/lib/payments/adapters/<provider>.ts` exporting a class that implements `PaymentProvider`
   (`src/lib/payments/types.ts`):
   - `createPayment(order)` — create the payment/order with the provider using server-side credentials
     from `process.env` and return a redirect URL or client payload.
   - `verifyWebhook(rawBody, headers)` — verify the provider's signature (HMAC etc.). Return `null`
     for anything that does not verify. Orders are only marked `paid` from a verified webhook.
2. Register it in `src/lib/payments/index.ts` (`providers` map) and set `PAYMENT_PROVIDER=<provider>`.
3. Implement `OrderStore` against a real database and return it from `getOrderStore()`.
4. Add the provider's keys to Vercel environment variables (never commit them).

The checkout UI (`src/app/payment`) and the API routes (`/api/orders`, `/api/payments/webhook`) do not
change when the provider changes.
