export function credentials() {
  const merchant_id = process.env.ZARINPAL_MERCHANT_ID?.trim();
  if (
    !merchant_id ||
    process.env.PAYMENT_GATEWAY_PROVIDER !== 'zarinpal' ||
    process.env.PAYMENT_SANDBOX_MODE !== 'false' ||
    !process.env.APP_URL?.startsWith('https://')
  )
    throw Error('Gateway disabled');
  return {
    merchant_id,
    callback_url: new URL('/api/v1/invite/payment/return', process.env.APP_URL).href,
  };
}

export const validAuthority = (value: unknown): value is string =>
  typeof value === 'string' && /^A[a-zA-Z0-9]{35}$/.test(value);

export async function payment(toman: number, authority?: string, transport = fetch) {
  const { merchant_id, callback_url } = credentials();
  const amount = toman * 10;
  if (
    !Number.isSafeInteger(amount) ||
    !Number.isInteger(toman) ||
    amount <= 0 ||
    (authority !== undefined && !validAuthority(authority))
  )
    throw Error('Invalid payment');
  const response = await transport(
    'https://api.zarinpal.com/pg/v4/payment/' + (authority ? 'verify' : 'request') + '.json',
    {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        merchant_id,
        amount,
        ...(authority
          ? { authority }
          : { currency: 'IRR', callback_url, description: 'انتشار دعوت‌نامه دیجیتال' }),
      }),
    }
  );
  if (!response.ok) throw Error('Gateway unavailable');
  const { data } = await response.json();
  if (!authority && data?.code === 100 && validAuthority(data.authority))
    return data.authority as string;
  if (
    authority &&
    [100, 101].includes(data?.code) &&
    (typeof data.ref_id === 'string' ||
      (typeof data.ref_id === 'number' && Number.isSafeInteger(data.ref_id))) &&
    /^[1-9]\d*$/.test(String(data.ref_id))
  )
    return String(data.ref_id);
  throw Error('Unconfirmed payment');
}
