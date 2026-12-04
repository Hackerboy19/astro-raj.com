# Payment provider adapters

| Adapter | File | Status |
|---|---|---|
| Razorpay (Orders API + Standard Checkout) | `razorpay.ts` | Implemented and tested against a local stand-in API. **Inactive**: astro-raj.com mentions a "payment gateway" without naming one, so the client must confirm the gateway first. |
| Mock (test only) | `mock.ts` | For automated tests on a developer machine. Refuses to load when any `VERCEL*` variable is present. |

Activate Razorpay (after client approval): set `PAYMENT_PROVIDER=razorpay`, `RAZORPAY_KEY_ID`,
`RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` in Vercel, and add a webhook in the Razorpay dashboard for
`https://<site>/api/payments/webhook` with events `payment.captured`, `order.paid`, `payment.failed`.

Add or replace a gateway:

1. Create `src/lib/payments/adapters/<provider>.ts` implementing `PaymentProvider` (`../types.ts`):
   `createPayment(order)` (server-side credentials from `process.env`), `verifyWebhook(rawBody, headers)`
   (verify the signature; return `null` otherwise), optionally `verifyCheckout(data)`.
2. Register it in `src/lib/payments/index.ts` and set `PAYMENT_PROVIDER=<provider>`.

The checkout UI, `/api/orders`, `/api/payments/verify`, `/api/payments/webhook`, the order records
and the enquiry records do not change when the provider changes. Orders become `paid` only after a
signature check on the server.
