import type { User } from '@/types';

export interface MockUserRecord extends User {
  password: string;
}

export const mockUsers: MockUserRecord[] = [
  {
    id: 'u-001',
    name: 'Test User',
    email: 'test@cinebook.com',
    password: 'Test@123',
    phone: '+91 9876543210',
    avatar:
      'https://api.dicebear.com/7.x/avataaars/svg?seed=test&backgroundColor=b6e3f4',
  },
  {
    id: 'u-002',
    name: 'Manish Chouhan',
    email: 'manish@cinebook.com',
    password: 'Manish@123',
    phone: '+91 9000000001',
    avatar:
      'https://api.dicebear.com/7.x/avataaars/svg?seed=manish&backgroundColor=ffd5dc',
  },
];
