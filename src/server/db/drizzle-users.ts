import { db } from './client.ts';
import { users } from './schema.ts';

export async function getOrCreateUser(uid: string, email: string, fullName = 'Host Member', isAdmin = false) {
  // Promote only: removing ADMIN_EMAIL never silently changes an existing role.
  const adminRole = isAdmin ? { role: 'SUPER_ADMIN' } : {};
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        fullName,
        ...adminRole,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          ...adminRole,
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Failed to synchronize user profile.', { cause: error });
  }
}

export async function getAllUsers() {
  try {
    return await db.select().from(users);
  } catch (error) {
    console.error('Database query failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}
