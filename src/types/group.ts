import type { User } from './user';

export interface GroupMember extends User {
  joinedAt: Date;
  role?: 'admin' | 'member';
}

export interface Group {
  id: string;
  name: string;
  avatar?: string;
  description?: string;
  members: GroupMember[];
  createdAt: Date;
  createdBy: string;
}
