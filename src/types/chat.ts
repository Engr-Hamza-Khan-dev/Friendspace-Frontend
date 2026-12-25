export type MessageType = 'text' | 'image' | 'file' | 'link' | 'system' | 'summary';
export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read';

export interface MessageAttachment {
  id: string;
  name: string;
  size: string;
  type: 'pdf' | 'image' | 'doc' | 'other';
  url?: string;
}

export interface SharedSummaryData {
  summaryId: string;
  groupName: string;
  summaryText: string;
  keyPointsCount: number;
  actionItemsCount: number;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  type: MessageType;
  createdAt: string;
  status: MessageStatus;
  attachment?: MessageAttachment;
  linkUrl?: string;
  linkTitle?: string;
  sharedSummary?: SharedSummaryData;
}

export interface DirectConversation {
  id: string;
  type: 'direct';
  participantIds: string[];
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount: number;
  muted?: boolean;
}

export interface GroupConversation {
  id: string;
  groupId?: string;
  type: 'group';
  name: string;
  description?: string;
  avatar?: string;
  participantIds: string[];
  adminIds: string[];
  createdBy: string;
  createdAt: string;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount: number;
  muted?: boolean;
}

export type Conversation = DirectConversation | GroupConversation;
