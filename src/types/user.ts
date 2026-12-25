export type UserStatus = 'online' | 'offline' | 'away';

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  online: boolean;
  status: UserStatus;
  lastSeen?: string;
  bio?: string;
}

export interface CurrentUser extends User {
  status: 'online' | 'away' | 'offline';
}

export type FriendRequestStatus = 'pending' | 'accepted' | 'rejected';

export interface FriendRequest {
  id: string;
  userId: string;
  direction: 'received' | 'sent';
  status: FriendRequestStatus;
  createdAt: string;
}
