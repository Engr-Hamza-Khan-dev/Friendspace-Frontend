import type { CurrentUser, User } from '@/types';

export const currentUser: CurrentUser = {
  id: 'user-1',
  name: 'Alex Carter',
  username: '@alexcarter',
  email: 'alex.carter@friendspace.app',
  avatar: 'AC',
  online: true,
  status: 'online',
  bio: 'Product Designer & Frontend Engineer. Building calm tools.',
};

export const mockUsers: User[] = [
  {
    id: 'user-2',
    name: 'Riya Sharma',
    username: '@riyasharma',
    email: 'riya@friendspace.app',
    avatar: 'RS',
    online: true,
    status: 'online',
    bio: 'CS grad student • Loves systems design & coffee',
  },
  {
    id: 'user-3',
    name: 'Arjun Mehta',
    username: '@arjunmehta',
    email: 'arjun@friendspace.app',
    avatar: 'AM',
    online: true,
    status: 'online',
    bio: 'Full-stack developer & algorithm enthusiast',
  },
  {
    id: 'user-4',
    name: 'Sneha Patel',
    username: '@snehapatel',
    email: 'sneha@friendspace.app',
    avatar: 'SP',
    online: false,
    status: 'offline',
    lastSeen: '10m ago',
    bio: 'UX Researcher & study group organizer',
  },
  {
    id: 'user-5',
    name: 'Sarah Johnson',
    username: '@sarahj',
    email: 'sarah.j@friendspace.app',
    avatar: 'SJ',
    online: true,
    status: 'online',
    bio: 'Design Lead at PixelCraft',
  },
  {
    id: 'user-6',
    name: 'Mike Rodriguez',
    username: '@mikerod',
    email: 'mike.r@friendspace.app',
    avatar: 'MR',
    online: false,
    status: 'offline',
    lastSeen: '1h ago',
    bio: 'Weekend hiker & photography fan',
  },
  {
    id: 'user-7',
    name: 'Jessica Lee',
    username: '@jessicalee',
    email: 'jessica@friendspace.app',
    avatar: 'JL',
    online: true,
    status: 'online',
    bio: 'Frontend architect • React & TypeScript',
  },
  {
    id: 'user-8',
    name: 'David Kim',
    username: '@davidkim',
    email: 'david.k@friendspace.app',
    avatar: 'DK',
    online: false,
    status: 'away',
    lastSeen: '25m ago',
    bio: 'Product Manager • Always shipping',
  },
  {
    id: 'user-9',
    name: 'Priya Sharma',
    username: '@priyasharma',
    email: 'priya@friendspace.app',
    avatar: 'PS',
    online: true,
    status: 'online',
    bio: 'Data Scientist & ML engineer',
  },
  // Non-friends / discoverable users
  {
    id: 'user-10',
    name: 'Liam O’Connor',
    username: '@liamoc',
    email: 'liam@friendspace.app',
    avatar: 'LO',
    online: true,
    status: 'online',
    bio: 'Cloud infrastructure & DevOps',
  },
  {
    id: 'user-11',
    name: 'Elena Rostova',
    username: '@elenar',
    email: 'elena@friendspace.app',
    avatar: 'ER',
    online: false,
    status: 'offline',
    lastSeen: '2h ago',
    bio: 'Visual designer & illustrator',
  },
  {
    id: 'user-12',
    name: 'Marcus Vance',
    username: '@mvance',
    email: 'marcus@friendspace.app',
    avatar: 'MV',
    online: true,
    status: 'online',
    bio: 'Backend engineer • Node.js & Go',
  },
  {
    id: 'user-13',
    name: 'Nadia Al-Mansoor',
    username: '@nadia_am',
    email: 'nadia@friendspace.app',
    avatar: 'NA',
    online: false,
    status: 'offline',
    lastSeen: '5h ago',
    bio: 'Mobile developer • React Native',
  },
];

// Registry of real users seen from the backend (participants, senders, friends, search results).
const userRegistry = new Map<string, User>();

export function registerUser(user: User) {
  if (!user?.id) return;
  const existing = userRegistry.get(user.id);
  userRegistry.set(user.id, existing ? { ...existing, ...stripEmpty(user) } : user);
}

function stripEmpty(user: User): Partial<User> {
  return Object.fromEntries(
    Object.entries(user).filter(([, v]) => v !== '' && v !== undefined)
  ) as Partial<User>;
}

export function getUserById(id: string): User | undefined {
  const real = userRegistry.get(id);
  if (real) return real;
  if (id === currentUser.id) return currentUser;
  return mockUsers.find((u) => u.id === id);
}

export function getUsersByIds(ids: string[]): User[] {
  return ids
    .map((id) => getUserById(id))
    .filter((u): u is User => Boolean(u));
}

const SENDER_COLORS = [
  'text-indigo-600',
  'text-emerald-700',
  'text-rose-600',
  'text-amber-700',
  'text-sky-700',
  'text-violet-600',
];

export function getSenderColor(userId: string): string {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return SENDER_COLORS[Math.abs(hash) % SENDER_COLORS.length];
}
