# Payments

Prepped Pro is a monthly Stripe subscription. The price and the free plan's
limits are in `lib/config.ts`. `lib/plan.ts` is the only place that decides
whether someone has Pro.

Payments are off until `PAYMENTS_ENABLED` is `true`. While off, there are no
limits, no pricing page, and the `memberships` table is never read.

## Turning it on

**Not yet:** the phone app shares these limits and honors Pro. Apple requires a
subscription like this to be sold inside the app too (guidelines 3.1.1 and
3.1.3(b)), and that isn't built. Settle it with the app work before setting
`PAYMENTS_ENABLED`.

1. Run `supabase/sql/015_memberships.sql` in the Supabase SQL Editor.
2. In Stripe, open **Developers > Webhooks** and add an endpoint:
   - address: `https://www.prepped.live/api/billing/webhook`
   - events: `customer.subscription.created`, `customer.subscription.updated`,
     `customer.subscription.deleted`
3. In Vercel, open **Settings > Environment Variables** and add these, then redeploy:
   - `STRIPE_SECRET_KEY`: from Stripe, **Developers > API keys**
   - `STRIPE_WEBHOOK_SECRET`: shown on the webhook you just added
   - `PAYMENTS_ENABLED`: `true`

Start with Stripe's test keys (`sk_test_...`) and pay with card
`4242 4242 4242 4242`. Test purchases stop counting once you switch to live
keys. Live mode needs its own webhook and its own two values.

The Pro price is created in Stripe automatically at the first checkout.

## Giving someone Pro for free

```sql
insert into public.memberships (user_id, free_pro_until)
select id, now() + interval '3 months' from public.profiles where email = 'them@example.com'
on conflict (user_id) do update set free_pro_until = excluded.free_pro_until;
```
