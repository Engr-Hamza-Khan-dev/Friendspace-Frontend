import type { FriendRequest } from '@/types';

export const initialFriendIds: string[] = [
  'user-2',
  'user-3',
  'user-4',
  'user-5',
  'user-6',
  'user-7',
  'user-8',
  'user-9',
];

export const initialFriendRequests: FriendRequest[] = [
  {
    id: 'req-1',
    userId: 'user-10',
    direction: 'received',
    status: 'pending',
    createdAt: '2026-12-04T08:30:00Z',
  },
  {
    id: 'req-2',
    userId: 'user-11',
    direction: 'received',
    status: 'pending',
    createdAt: '2026-12-03T19:15:00Z',
  },
  {
    id: 'req-3',
    userId: 'user-12',
    direction: 'received',
    status: 'pending',
    createdAt: '2026-12-03T14:00:00Z',
  },
  {
    id: 'req-4',
    userId: 'user-13',
    direction: 'sent',
    status: 'pending',
    createdAt: '2026-12-02T11:20:00Z',
  },
];
