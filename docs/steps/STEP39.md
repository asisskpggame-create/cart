# STEP39 — Commerce recovery (partial)
- Checkout attempts server-side verification of an existing pending authority before asking for payment again. Verified payments are persisted under the existing transaction lock.
- Return callback no longer trusts the browser Status parameter to determine payment; gateway verification remains mandatory.
- Failed verification does not mark orders paid or create another authority.
- Remaining: expired authority replacement, coupon integration, live gateway and database tests, callback UX. Verification on pending checkout adds gateway latency. No live credentials used.
