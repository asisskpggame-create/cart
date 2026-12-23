import { readFile, writeFile, mkdir, unlink, readdir, stat, rmdir } from 'node:fs/promises';
import { randomUUID, createHash } from 'node:crypto';
import path from 'node:path';
export const root = path.resolve(process.env.MEDIA_DIR || 'uploads/media');
const digest = (uid: string) => createHash('sha256').update(uid).digest('hex');
export class MediaQuotaError extends Error {}
const pending = new Map<string, Promise<void>>();
export async function storeMedia(bytes: Buffer, ext: string, uid: string) {
  const previous = pending.get(uid) ?? Promise.resolve();
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const tail = previous.then(() => gate);
  pending.set(uid, tail);
  await previous;
  try {
    await mkdir(root, { recursive: true });
    const lock = path.join(root, `.quota-${digest(uid)}.lock`);
    const deadline = Date.now() + 5000;
    for (;;) {
      try {
        await mkdir(lock, { mode: 0o700 });
        break;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'EEXIST' || Date.now() >= deadline)
          throw error;
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
    }
    try {
      return await storeWithinQuota(bytes, ext, uid);
    } finally {
      await rmdir(lock);
    }
  } finally {
    release();
    if (pending.get(uid) === tail) pending.delete(uid);
  }
}
async function storeWithinQuota(bytes: Buffer, ext: string, uid: string) {
  await mkdir(root, { recursive: true });
  if (!['mp3', 'wav', 'png', 'jpg'].includes(ext)) throw new Error('Unsupported media');
  const quota = Number(process.env.MEDIA_USER_QUOTA_BYTES ?? 104857600);
  if (!Number.isSafeInteger(quota) || quota < 1) throw new Error('Invalid media quota');
  let used = 0;
  for (const entry of await readdir(root)) {
    if (!/^[a-f0-9-]{36}\.(mp3|wav|png|jpg)\.owner$/.test(entry)) continue;
    if ((await readFile(path.join(root, entry), 'utf8')) !== digest(uid)) continue;
    try {
      used += (await stat(path.join(root, entry.slice(0, -6)))).size;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
  }
  if (used + bytes.length > quota) throw new MediaQuotaError('Storage quota exceeded');
  const name = randomUUID() + '.' + ext;
  const file = path.join(root, name);
  await writeFile(file, bytes, { flag: 'wx', mode: 0o600 });
  try {
    await writeFile(file + '.owner', digest(uid), { flag: 'wx', mode: 0o600 });
  } catch (e) {
    await unlink(file);
    throw e;
  }
  return '/api/v1/invite/media/' + name;
}
export async function ownsMedia(url: string, uid: string, legacy: Set<string>) {
  const match = /^\/api\/v1\/invite\/media\/([a-f0-9-]{36}\.(?:jpg|png|mp3|wav))$/.exec(url);
  if (!match) return false;
  try {
    const file = path.join(root, match[1]);
    const owner = await readFile(file + '.owner', 'utf8');
    return owner === digest(uid) && (await stat(file)).isFile();
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT' || !legacy.has(url)) return false;
    try {
      return (await stat(path.join(root, match[1]))).isFile();
    } catch {
      return false;
    }
  }
}
