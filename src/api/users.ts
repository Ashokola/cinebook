import type { User } from '@/types';
import { mockUsers, type MockUserRecord } from '@/data/mockUsers';
import { delay } from './_helpers';

const dynamicUsers: MockUserRecord[] = [];

function publicUser(u: MockUserRecord): User {
  const { password: _password, ...rest } = u;
  return rest;
}

export async function loginRequest(
  email: string,
  password: string,
): Promise<{ ok: true; user: User } | { ok: false; message: string }> {
  await new Promise((r) => setTimeout(r, 600));
  const found = [...mockUsers, ...dynamicUsers].find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password,
  );
  if (!found) {
    return { ok: false, message: 'Invalid email or password.' };
  }
  return { ok: true, user: publicUser(found) };
}

export interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export async function registerRequest(
  input: RegisterInput,
): Promise<{ ok: true; user: User } | { ok: false; message: string }> {
  await new Promise((r) => setTimeout(r, 700));
  const exists = [...mockUsers, ...dynamicUsers].some(
    (u) => u.email.toLowerCase() === input.email.toLowerCase(),
  );
  if (exists) {
    return { ok: false, message: 'An account with that email already exists.' };
  }
  const user: MockUserRecord = {
    id: `u-${Date.now().toString(36)}`,
    name: input.name,
    email: input.email,
    phone: input.phone,
    password: input.password,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(input.email)}`,
  };
  dynamicUsers.push(user);
  return { ok: true, user: publicUser(user) };
}

export { delay };
