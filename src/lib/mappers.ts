import type {
  AISummary,
  ActionItem,
  Conversation,
  CurrentUser,
  FriendRequest,
  Message,
  User,
} from '@/types';
import { registerUser } from '@/data/mock-users';

type RawDoc = Record<string, unknown>;

/** Registers a populated user object (e.g. participant/sender) so UI lookups by ID resolve. */
function registerIfPopulated(val: unknown) {
  if (val && typeof val === 'object' && ((val as RawDoc)._id || (val as RawDoc).id)) {
    mapBackendUser(val as RawDoc);
  }
}

function idOf(val: unknown): string {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val !== null) {
    const obj = val as RawDoc;
    return String(obj._id || obj.id || '');
  }
  return String(val);
}

function formatTime(dateValue: unknown): string {
  if (!dateValue) return '';
  const d = new Date(String(dateValue));
  if (Number.isNaN(d.getTime())) return String(dateValue);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function nameFromEmail(email: string): string {
  const local = email.split('@')[0] || '';
  if (!local) return 'User';
  return local
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

export function mapBackendUser(raw: RawDoc): User {
  const statusRaw = String(raw.status || (raw.isOnline ? 'online' : 'offline'));
  const status =
    statusRaw === 'online' || statusRaw === 'away' || statusRaw === 'offline'
      ? statusRaw
      : 'offline';

  const email = String(raw.email || '');
  const rawName = String(raw.fullName || raw.name || '').trim();
  const displayName = rawName || (email ? nameFromEmail(email) : String(raw.username || 'User'));

  const user: User = {
    id: idOf(raw),
    name: displayName,
    username: String(raw.username || ''),
    email,
    avatar: String(raw.avatar || raw.avatarUrl || ''),
    online: Boolean(raw.isOnline ?? status === 'online'),
    status,
    lastSeen: raw.lastSeenAt ? formatTime(raw.lastSeenAt) : undefined,
    bio: raw.bio ? String(raw.bio) : undefined,
  };
  registerUser(user);
  return user;
}

export function mapBackendCurrentUser(raw: RawDoc): CurrentUser {
  const base = mapBackendUser(raw);
  return {
    ...base,
    status: base.status,
  };
}

export function mapBackendConversation(raw: RawDoc): Conversation {
  const type = raw.type === 'group' ? 'group' : 'direct';
  if (Array.isArray(raw.participants)) raw.participants.forEach(registerIfPopulated);
  const participants = Array.isArray(raw.participants)
    ? raw.participants.map((p) => idOf(p))
    : Array.isArray(raw.participantIds)
      ? raw.participantIds.map((p) => idOf(p))
      : [];

  const lastMsgObj =
    raw.lastMessage && typeof raw.lastMessage === 'object'
      ? (raw.lastMessage as RawDoc)
      : null;

  const lastMessageText = lastMsgObj
    ? String(lastMsgObj.content || '')
    : typeof raw.lastMessage === 'string'
      ? raw.lastMessage
      : undefined;

  const lastMessageTime =
    formatTime(raw.lastMessageAt || lastMsgObj?.createdAt) || undefined;

  if (type === 'group') {
    const groupObj =
      raw.group && typeof raw.group === 'object' ? (raw.group as RawDoc) : raw;
    return {
      id: idOf(raw),
      groupId: idOf(raw.group) || undefined,
      type: 'group',
      name: String(groupObj.name || raw.name || 'Group Chat'),
      description: groupObj.description
        ? String(groupObj.description)
        : raw.description
          ? String(raw.description)
          : undefined,
      avatar: groupObj.avatarUrl
        ? String(groupObj.avatarUrl)
        : raw.avatar
          ? String(raw.avatar)
          : undefined,
      participantIds: participants,
      adminIds: Array.isArray(groupObj.admins)
        ? groupObj.admins.map((a) => idOf(a))
        : [],
      createdBy: idOf(groupObj.createdBy || raw.createdBy),
      createdAt: String(raw.createdAt || new Date().toISOString()),
      lastMessage: lastMessageText,
      lastMessageTime,
      unreadCount: Number(raw.unreadCount || 0),
      muted: Boolean(raw.muted),
    };
  }

  return {
    id: idOf(raw),
    type: 'direct',
    participantIds: participants,
    lastMessage: lastMessageText,
    lastMessageTime,
    unreadCount: Number(raw.unreadCount || 0),
    muted: Boolean(raw.muted),
  };
}

export function mapBackendMessage(raw: RawDoc): Message {
  const msgType = String(raw.type || 'text');
  const validType =
    msgType === 'text' ||
    msgType === 'image' ||
    msgType === 'file' ||
    msgType === 'link' ||
    msgType === 'system' ||
    msgType === 'summary'
      ? msgType
      : 'text';

  return {
    id: (registerIfPopulated(raw.sender), idOf(raw) || idOf(raw.messageId)),
    conversationId: idOf(raw.conversationId || raw.conversation),
    senderId: idOf(raw.senderId || raw.sender),
    content: String(raw.content || ''),
    type: validType,
    createdAt: raw.createdAt ? String(raw.createdAt) : new Date().toISOString(),
    edited: Boolean(raw.edited || raw.isEdited),
    isDeleted: Boolean(raw.deletedAt),
    status:
      raw.status === 'sending' ||
      raw.status === 'sent' ||
      raw.status === 'delivered' ||
      raw.status === 'read'
        ? raw.status
        : 'sent',
  } as Message;
}

export function mapBackendFriendRequest(
  raw: RawDoc,
  direction: 'received' | 'sent'
): FriendRequest {
  const otherUser =
    direction === 'received' ? raw.sender || raw.senderId : raw.recipient || raw.recipientId;

  const statusRaw = String(raw.status || 'pending');
  const status =
    statusRaw === 'accepted' || statusRaw === 'rejected' ? statusRaw : 'pending';

  return {
    id: idOf(raw),
    userId: idOf(otherUser),
    direction,
    status,
    createdAt: String(raw.createdAt || new Date().toISOString()),
  };
}

export function mapBackendSummary(raw: RawDoc, groupName = ''): AISummary {
  const rawActionItems = Array.isArray(raw.actionItems) ? raw.actionItems : [];
  const actionItems: ActionItem[] = rawActionItems.map((item) => {
    const obj = (item || {}) as RawDoc;
    return {
      id: idOf(obj) || String(obj.title || Math.random()),
      title: String(obj.title || obj.task || ''),
      assignedTo: obj.assignedTo ? String(obj.assignedTo) : undefined,
      completed: Boolean(obj.completed),
      createdAt: String(obj.createdAt || raw.createdAt || new Date().toISOString()),
    };
  });

  return {
    id: idOf(raw),
    groupId: idOf(raw.groupId || raw.group),
    groupName: String(raw.groupName || groupName || 'Group'),
    messageRange: String(raw.messageRange || 'Recent messages'),
    messageCount: Number(raw.messageCount || 0),
    summary: String(raw.summary || raw.overview || ''),
    keyPoints: Array.isArray(raw.keyPoints)
      ? raw.keyPoints.map((k) => String(k))
      : [],
    decisions: Array.isArray(raw.decisions)
      ? raw.decisions.map((d) => String(d))
      : [],
    actionItems,
    generatedAt: String(raw.generatedAt || raw.createdAt || new Date().toISOString()),
  };
}
