'use client';

import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { toast } from 'sonner';
import {
  usersApi,
  conversationsApi,
  friendsApi,
  messagesApi,
  groupsApi,
  summariesApi,
} from '@/lib/api';
import {
  mapBackendCurrentUser,
  mapBackendConversation,
  mapBackendMessage,
  mapBackendFriendRequest,
  mapBackendSummary,
} from '@/lib/mappers';
import { getAblyClient, refreshAblyAuth, closeAblyClient } from '@/lib/realtime';
import { getClerkSignOutHandler } from '@/components/clerk-sync';
import { mockConversations } from '@/data/mock-conversations';
import { mockMessages } from '@/data/mock-messages';
import { mockSummaries } from '@/data/mock-summaries';
import { currentUser as defaultUser } from '@/data/mock-users';
import { initialFriendIds, initialFriendRequests } from '@/data/mock-friends';
import type {
  AISummary,
  Conversation,
  CurrentUser,
  FriendRequest,
  GroupConversation,
  Message,
  MessageAttachment,
} from '@/types';

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  messageNotifications: boolean;
  groupNotifications: boolean;
  friendRequestNotifications: boolean;
  profileVisibility: 'everyone' | 'friends' | 'nobody';
  onlineStatusVisibility: boolean;
  lastSeenVisibility: boolean;
}

interface AppContextValue {
  user: CurrentUser;
  updateUserProfile: (updates: Partial<CurrentUser>) => void;
  conversations: Conversation[];
  selectedConversationId: string;
  unreadBannerCount: number;
  setSelectedConversationId: (id: string) => void;
  messages: Message[];
  sendMessage: (
    conversationId: string,
    content: string,
    attachment?: MessageAttachment
  ) => void;
  editMessage: (messageId: string, content: string) => void;
  deleteMessage: (messageId: string, scope?: 'me' | 'everyone') => void;
  shareSummaryToChat: (groupId: string, summary: AISummary) => void;
  toggleMuteConversation: (conversationId: string) => void;
  clearConversationMessages: (conversationId: string) => void;
  createGroup: (
    name: string,
    description: string,
    memberIds: string[]
  ) => GroupConversation;
  updateGroupDetails: (
    groupId: string,
    updates: { name?: string; description?: string }
  ) => void;
  addGroupMembers: (groupId: string, memberIds: string[]) => void;
  deleteGroup: (groupId: string) => void;
  updateGroupAvatar: (groupId: string, avatar: string) => void;
  updateProfileAvatar: (avatar: string) => void;
  removeGroupMember: (groupId: string, memberId: string) => void;
  startDirectConversation: (userId: string) => string;
  friendIds: string[];
  friendRequests: FriendRequest[];
  sendFriendRequest: (userId: string) => void;
  acceptFriendRequest: (requestId: string) => void;
  rejectFriendRequest: (requestId: string) => void;
  cancelFriendRequest: (requestId: string) => void;
  summaries: AISummary[];
  getSummaryForGroup: (groupId: string) => AISummary | undefined;
  toggleActionItem: (summaryId: string, actionItemId: string) => void;
  regenerateSummary: (groupId: string, groupName: string) => Promise<AISummary>;
  settings: AppSettings;
  updateSettings: (updates: Partial<AppSettings>) => void;
  totalUnreadCount: number;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  messageNotifications: true,
  groupNotifications: true,
  friendRequestNotifications: true,
  profileVisibility: 'everyone',
  onlineStatusVisibility: true,
  lastSeenVisibility: true,
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const isBackendEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  const [user, setUser] = useState<CurrentUser>(defaultUser);
  const [conversations, setConversations] = useState<Conversation[]>(
    isBackendEnabled ? [] : mockConversations
  );
  const [selectedConversationId, setSelectedConversationIdState] = useState<string>(
    isBackendEnabled ? '' : (mockConversations[0]?.id ?? '')
  );
  const [unreadBannerCount, setUnreadBannerCount] = useState<number>(0);
  const [messages, setMessages] = useState<Message[]>(
    isBackendEnabled ? [] : mockMessages
  );
  const [friendIds, setFriendIds] = useState<string[]>(
    isBackendEnabled ? [] : initialFriendIds
  );
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>(
    isBackendEnabled ? [] : initialFriendRequests
  );
  const [summaries, setSummaries] = useState<AISummary[]>(
    isBackendEnabled ? [] : mockSummaries
  );
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [typingUsersByConv, setTypingUsersByConv] = useState<Record<string, string[]>>({});

  useEffect(() => {
    if (!isBackendEnabled) return;
    let cancelled = false;

    async function hydrateFromBackend() {
      try {
        const [meRes, convRes, friendsRes, receivedRes, sentRes] = await Promise.allSettled([
          usersApi.getMe(),
          conversationsApi.list(),
          friendsApi.getFriends(),
          friendsApi.getReceivedRequests(),
          friendsApi.getSentRequests(),
        ]);
        if (cancelled) return;

        if (meRes.status === 'fulfilled' && meRes.value.data) {
          const userObj = (meRes.value.data as Record<string, unknown>).user as Record<string, unknown> | undefined;
          setUser(mapBackendCurrentUser(userObj || meRes.value.data));
        }
        if (convRes.status === 'fulfilled' && convRes.value.data) {
          const rawConvs = Array.isArray(convRes.value.data)
            ? convRes.value.data
            : ((convRes.value.data as Record<string, unknown>).conversations as Record<string, unknown>[]) || [];
          const mappedConvs = rawConvs.map(mapBackendConversation);
          setConversations(mappedConvs);
          setSelectedConversationIdState(mappedConvs[0]?.id || '');
          if (mappedConvs.length === 0) {
            setMessages([]);
          }
        }
        if (friendsRes.status === 'fulfilled' && friendsRes.value.data) {
          const rawFriends = Array.isArray(friendsRes.value.data)
            ? friendsRes.value.data
            : ((friendsRes.value.data as Record<string, unknown>).friends as Record<string, unknown>[]) || [];
          setFriendIds(
            rawFriends
              .map((f) => {
                const nestedUser = f.user as Record<string, unknown> | undefined;
                return String(
                  nestedUser?._id || nestedUser?.id || f._id || f.id || ''
                );
              })
              .filter(Boolean)
          );
        }
        const rawReceived =
          receivedRes.status === 'fulfilled' && receivedRes.value.data
            ? Array.isArray(receivedRes.value.data)
              ? receivedRes.value.data
              : ((receivedRes.value.data as Record<string, unknown>).requests as Record<string, unknown>[]) || []
            : [];
        const rawSent =
          sentRes.status === 'fulfilled' && sentRes.value.data
            ? Array.isArray(sentRes.value.data)
              ? sentRes.value.data
              : ((sentRes.value.data as Record<string, unknown>).requests as Record<string, unknown>[]) || []
            : [];
        const received = rawReceived.map((r) => mapBackendFriendRequest(r, 'received'));
        const sent = rawSent.map((r) => mapBackendFriendRequest(r, 'sent'));
        setFriendRequests([...received, ...sent]);
      } catch {
        // Keep fallback state if user is not signed in yet or backend is offline
      }
    }

    hydrateFromBackend();
    const onTokenReady = () => {
      void hydrateFromBackend();
    };
    window.addEventListener('clerk-token-ready', onTokenReady);
    return () => {
      cancelled = true;
      window.removeEventListener('clerk-token-ready', onTokenReady);
    };
  }, [isBackendEnabled]);

  useEffect(() => {
    if (!isBackendEnabled || !user.id || !/^[a-f\d]{24}$/i.test(user.id)) return;

    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }

    try {
      const ably = getAblyClient();
      const notifChannel = ably.channels.get(`user:${user.id}:notifications`);

      const reloadConversations = () => {
        conversationsApi
          .list()
          .then((res) => {
            if (!res.data) return;
            const rawConvs = Array.isArray(res.data)
              ? res.data
              : ((res.data as Record<string, unknown>).conversations as Record<string, unknown>[]) || [];
            setConversations(rawConvs.map(mapBackendConversation));
          })
          .catch(() => {});
      };

      const onNewChatOrGroup = () => {
        void refreshAblyAuth();
        reloadConversations();
      };

      const onGroupRemoved = () => {
        reloadConversations();
      };

      const onFriendEvent = (msg: { name?: string }) => {
        if (
          typeof window !== 'undefined' &&
          'Notification' in window &&
          Notification.permission === 'granted' &&
          document.hidden &&
          settings.friendRequestNotifications
        ) {
          new Notification('FriendSpace', {
            body:
              msg.name === 'FRIEND_REQUEST_ACCEPTED'
                ? 'Your friend request was accepted!'
                : 'You received a new friend request!',
          });
        }
      };

      notifChannel.subscribe('CONVERSATION_CREATED', onNewChatOrGroup);
      notifChannel.subscribe('GROUP_CREATED', onNewChatOrGroup);
      notifChannel.subscribe('GROUP_MEMBER_ADDED', onNewChatOrGroup);
      notifChannel.subscribe('GROUP_DELETED', onGroupRemoved);
      notifChannel.subscribe('GROUP_MEMBER_REMOVED', onGroupRemoved);
      notifChannel.subscribe('FRIEND_REQUEST_RECEIVED', onFriendEvent);
      notifChannel.subscribe('FRIEND_REQUEST_ACCEPTED', onFriendEvent);

      return () => {
        notifChannel.unsubscribe('CONVERSATION_CREATED', onNewChatOrGroup);
        notifChannel.unsubscribe('GROUP_CREATED', onNewChatOrGroup);
        notifChannel.unsubscribe('GROUP_MEMBER_ADDED', onNewChatOrGroup);
        notifChannel.unsubscribe('GROUP_DELETED', onGroupRemoved);
        notifChannel.unsubscribe('GROUP_MEMBER_REMOVED', onGroupRemoved);
        notifChannel.unsubscribe('FRIEND_REQUEST_RECEIVED', onFriendEvent);
        notifChannel.unsubscribe('FRIEND_REQUEST_ACCEPTED', onFriendEvent);
      };
    } catch {
      return undefined;
    }
  }, [isBackendEnabled, user.id, settings.friendRequestNotifications]);

  useEffect(() => {
    if (!isBackendEnabled || !selectedConversationId || !/^[a-f\d]{24}$/i.test(selectedConversationId)) return;
    let cancelled = false;

    const fetchMessages = () => {
      conversationsApi
        .getMessages(selectedConversationId)
        .then((res) => {
          if (cancelled || !res.data) return;
          const rawMsgs = Array.isArray(res.data)
            ? res.data
            : ((res.data as Record<string, unknown>).messages as Record<string, unknown>[]) || [];
          const mapped = rawMsgs.map(mapBackendMessage).reverse();
          setMessages((prev) => {
            const others = prev.filter((m) => m.conversationId !== selectedConversationId);
            const seen = new Set<string>();
            const unique = mapped.filter((m) => (seen.has(m.id) ? false : (seen.add(m.id), true)));
            return [...others, ...unique];
          });
        })
        .catch(() => {});
    };

    fetchMessages();

    try {
      const ably = getAblyClient();
      const channel = ably.channels.get(`conversation:${selectedConversationId}`);
      const handler = (msg: { data?: Record<string, unknown> }) => {
        if (!msg.data) return;
        const inner = (msg.data.data as Record<string, unknown>) || msg.data;
        const rawMsg = (inner.message as Record<string, unknown>) || inner;
        const incoming = mapBackendMessage(rawMsg);
        if (!incoming.id) return;
        setMessages((prev) =>
          prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
        );
        if (
          incoming.senderId !== user.id &&
          typeof window !== 'undefined' &&
          'Notification' in window &&
          Notification.permission === 'granted' &&
          document.hidden &&
          settings.messageNotifications
        ) {
          new Notification('New message on FriendSpace', {
            body: incoming.content || 'Sent an attachment',
          });
        }
      };
      channel.subscribe('MESSAGE_CREATED', handler);
      return () => {
        cancelled = true;
        channel.unsubscribe('MESSAGE_CREATED', handler);
      };
    } catch {
      return () => {
        cancelled = true;
      };
    }
  }, [isBackendEnabled, selectedConversationId]);

  const setSelectedConversationId = useCallback(
    (id: string) => {
      setSelectedConversationIdState(id);
      const target = conversations.find((c) => c.id === id);
      setUnreadBannerCount(target?.unreadCount || 0);
      setConversations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c))
      );
      if (isBackendEnabled && /^[a-f\d]{24}$/i.test(id)) {
        messagesApi.markConversationRead(id).catch(() => {});
      }
    },
    [conversations, isBackendEnabled]
  );

  const updateUserProfile = useCallback(
    (updates: Partial<CurrentUser>) => {
      setUser((prev) => ({ ...prev, ...updates }));
      if (isBackendEnabled) {
        usersApi
          .updateMe({
            fullName: updates.name,
            username: updates.username,
            bio: updates.bio,
            avatar: updates.avatar,
            status: updates.status,
          })
          .catch(() => toast.error('Failed to sync profile update'));
      }
      toast.success('Profile updated');
    },
    [isBackendEnabled]
  );

  const sendMessage = useCallback(
    (
      conversationId: string,
      content: string,
      attachment?: MessageAttachment
    ) => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });

      const newMessage: Message = {
        id: `msg-${Date.now()}`,
        conversationId,
        senderId: user.id,
        content: content.trim(),
        type: attachment ? 'file' : 'text',
        createdAt: now.toISOString(),
        status: 'read',
        attachment,
      };

      setMessages((prev) => [...prev, newMessage]);
      if (isBackendEnabled) {
        if (!/^[a-f\d]{24}$/i.test(conversationId)) {
          toast.error('Please select or create a valid conversation first');
          return;
        }
        messagesApi
          .send({
            conversationId,
            content: content.trim(),
            type: attachment ? 'file' : 'text',
            attachments: attachment ? [attachment] : undefined,
          })
          .then((res) => {
            if (res.data) {
              const saved = mapBackendMessage(res.data);
              setMessages((prev) =>
                prev.some((m) => m.id === saved.id)
                  ? prev.filter((m) => m.id !== newMessage.id)
                  : prev.map((m) => (m.id === newMessage.id ? saved : m))
              );
            }
          })
          .catch(() => {
            toast.error('Failed to send message');
          });
      }
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                lastMessage: attachment
                  ? `You: Shared ${attachment.name}`
                  : `You: ${content.trim()}`,
                lastMessageTime: timeStr,
                unreadCount: 0,
              }
            : c
        )
      );
    },
    [user.id]
  );

  const editMessage = useCallback(
    (messageId: string, content: string) => {
      const trimmed = content.trim();
      if (!trimmed) return;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId
            ? ({ ...m, content: trimmed, edited: true } as Message)
            : m
        )
      );
      if (isBackendEnabled && /^[a-f\d]{24}$/i.test(messageId)) {
        messagesApi.edit(messageId, trimmed).catch((err) => {
          toast.error(
            err instanceof Error ? err.message : 'Failed to edit message'
          );
        });
      }
    },
    [isBackendEnabled]
  );

  const deleteMessage = useCallback(
    (messageId: string, scope: 'me' | 'everyone' = 'everyone') => {
      if (scope === 'me') {
        setMessages((prev) => prev.filter((m) => m.id !== messageId));
      } else {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId
              ? ({ ...m, content: 'This message was deleted', isDeleted: true } as Message)
              : m
          )
        );
      }
      if (isBackendEnabled && /^[a-f\d]{24}$/i.test(messageId)) {
        messagesApi.remove(messageId, scope).catch((err: unknown) => {
          toast.error(
            err instanceof Error ? err.message : 'Failed to delete message'
          );
        });
      }
    },
    [isBackendEnabled]
  );

  const shareSummaryToChat = useCallback(
    (groupId: string, summary: AISummary) => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });

      const summaryMsg: Message = {
        id: `msg-summary-${Date.now()}`,
        conversationId: groupId,
        senderId: user.id,
        content: `Shared AI Summary for ${summary.groupName}`,
        type: 'summary',
        createdAt: now.toISOString(),
        status: 'read',
        sharedSummary: {
          summaryId: summary.id,
          groupName: summary.groupName,
          summaryText: summary.summary,
          keyPointsCount: summary.keyPoints.length,
          actionItemsCount: summary.actionItems.length,
        },
      };

      setMessages((prev) => [...prev, summaryMsg]);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === groupId
            ? {
                ...c,
                lastMessage: 'You: Shared AI Summary',
                lastMessageTime: timeStr,
              }
            : c
        )
      );
      toast.success('AI Summary shared to group chat');
    },
    [user.id]
  );

  const toggleMuteConversation = useCallback((conversationId: string) => {
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== conversationId) return c;
        const nextMuted = !c.muted;
        toast.success(
          nextMuted ? 'Notifications muted' : 'Notifications unmuted'
        );
        return { ...c, muted: nextMuted };
      })
    );
  }, []);

  const clearConversationMessages = useCallback((conversationId: string) => {
    setMessages((prev) =>
      prev.filter((m) => m.conversationId !== conversationId)
    );
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId
          ? { ...c, lastMessage: 'No messages yet', unreadCount: 0 }
          : c
      )
    );
    toast.success('Conversation cleared');
  }, []);

  const createGroup = useCallback(
    (name: string, description: string, memberIds: string[]) => {
      const now = new Date();
      const initials = name
        .split(' ')
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

      const newGroup: GroupConversation = {
        id: `conv-group-${Date.now()}`,
        type: 'group',
        name: name.trim(),
        description: description.trim() || 'New FriendSpace group',
        avatar: initials || 'GR',
        participantIds: Array.from(new Set([user.id, ...memberIds])),
        adminIds: [user.id],
        createdBy: user.id,
        createdAt: now.toISOString(),
        lastMessage: 'Group created',
        lastMessageTime: 'Just now',
        unreadCount: 0,
        muted: false,
      };

      const systemMsg: Message = {
        id: `msg-sys-${Date.now()}`,
        conversationId: newGroup.id,
        senderId: 'system',
        content: `${user.name} created the group "${newGroup.name}"`,
        type: 'system',
        createdAt: now.toISOString(),
        status: 'read',
      };

      setConversations((prev) => [newGroup, ...prev]);
      setMessages((prev) => [...prev, systemMsg]);
      if (isBackendEnabled) {
        groupsApi
          .create({
            name: name.trim(),
            description: description.trim() || undefined,
            memberIds,
          })
          .then((res) => {
            if (res.data) {
              const savedConv = mapBackendConversation(
                (res.data.conversation as Record<string, unknown>) || res.data
              );
              setConversations((prev) =>
                prev.map((c) => (c.id === newGroup.id ? savedConv : c))
              );
              setSelectedConversationIdState(savedConv.id);
            }
          })
          .catch(() => {
            toast.error('Failed to create group on server');
          });
      }
      setSelectedConversationIdState(newGroup.id);
      toast.success(`Group "${newGroup.name}" created`);
      return newGroup;
    },
    [user.id, user.name]
  );

  const updateGroupDetails = useCallback(
    (groupId: string, updates: { name?: string; description?: string }) => {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === groupId && c.type === 'group' ? { ...c, ...updates } : c
        )
      );
      toast.success('Group details updated');
    },
    []
  );

  const deleteGroup = useCallback(
    (groupId: string) => {
      const conv = conversations.find((c) => c.id === groupId);
      const resolvedGroupId =
        (conv?.type === 'group' ? conv.groupId : undefined) || groupId;
      setConversations((prev) =>
        prev.filter(
          (c) =>
            c.id !== groupId &&
            (c.type !== 'group' || c.groupId !== resolvedGroupId)
        )
      );
      if (selectedConversationId === groupId) {
        setSelectedConversationIdState('');
      }
      if (isBackendEnabled && /^[a-f\d]{24}$/i.test(resolvedGroupId)) {
        groupsApi.delete(resolvedGroupId).catch((err: unknown) => {
          toast.error(
            err instanceof Error ? err.message : 'Failed to delete group'
          );
        });
      }
      toast.success('Group deleted');
    },
    [conversations, isBackendEnabled, selectedConversationId]
  );

  const updateGroupAvatar = useCallback(
    (groupId: string, avatar: string) => {
      const conv = conversations.find((c) => c.id === groupId);
      const resolvedGroupId =
        (conv?.type === 'group' ? conv.groupId : undefined) || groupId;
      setConversations((prev) =>
        prev.map((c) =>
          c.id === groupId ||
          (c.type === 'group' && c.groupId === resolvedGroupId)
            ? { ...c, avatar }
            : c
        )
      );
      if (isBackendEnabled && /^[a-f\d]{24}$/i.test(resolvedGroupId)) {
        groupsApi.update(resolvedGroupId, { avatar }).catch((err: unknown) => {
          toast.error(
            err instanceof Error ? err.message : 'Failed to update group picture'
          );
        });
      }
      toast.success('Group picture updated');
    },
    [conversations, isBackendEnabled]
  );

  const updateProfileAvatar = useCallback(
    (avatar: string) => {
      setUser((prev) => ({ ...prev, avatar }));
      if (isBackendEnabled) {
        usersApi.updateMe({ avatar }).catch((err: unknown) => {
          toast.error(
            err instanceof Error ? err.message : 'Failed to update profile picture'
          );
        });
      }
      toast.success('Profile picture updated');
    },
    [isBackendEnabled]
  );

  const addGroupMembers = useCallback(
    (groupId: string, memberIds: string[]) => {
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== groupId || c.type !== 'group') return c;
          const merged = Array.from(new Set([...c.participantIds, ...memberIds]));
          return { ...c, participantIds: merged };
        })
      );
      toast.success('Members added to group');
    },
    []
  );

  const removeGroupMember = useCallback(
    (groupId: string, memberId: string) => {
      const conv = conversations.find((c) => c.id === groupId);
      const resolvedGroupId =
        (conv?.type === 'group' ? conv.groupId : undefined) || groupId;
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== groupId || c.type !== 'group') return c;
          return {
            ...c,
            participantIds: c.participantIds.filter((id) => id !== memberId),
            adminIds: c.adminIds.filter((id) => id !== memberId),
          };
        })
      );
      if (isBackendEnabled && /^[a-f\d]{24}$/i.test(resolvedGroupId)) {
        groupsApi.removeMember(resolvedGroupId, memberId).catch((err: unknown) => {
          toast.error(
            err instanceof Error ? err.message : 'Failed to remove member'
          );
        });
      }
      toast.success('Member removed from group');
    },
    [conversations, isBackendEnabled]
  );

  const startDirectConversation = useCallback(
    (targetUserId: string) => {
      const existing = conversations.find(
        (c) =>
          c.type === 'direct' &&
          c.participantIds.includes(targetUserId) &&
          c.participantIds.includes(user.id)
      );
      if (existing) {
        setSelectedConversationId(existing.id);
        return existing.id;
      }

      const tempId = `conv-dm-${Date.now()}`;
      const newConv: Conversation = {
        id: tempId,
        type: 'direct',
        participantIds: [user.id, targetUserId],
        lastMessage: 'Start a conversation',
        lastMessageTime: 'Just now',
        unreadCount: 0,
        muted: false,
      };
      setConversations((prev) => [newConv, ...prev]);
      setSelectedConversationIdState(tempId);

      if (isBackendEnabled && /^[a-f\d]{24}$/i.test(targetUserId)) {
        conversationsApi
          .createDirect(targetUserId)
          .then((res) => {
            if (res.data) {
              const dataObj = res.data as Record<string, unknown>;
              const rawConv =
                (dataObj.conversation as Record<string, unknown>) || dataObj;
              const mapped = mapBackendConversation(rawConv);
              if (mapped.id) {
                setConversations((prev) => {
                  const withoutTemp = prev.filter((c) => c.id !== tempId);
                  if (withoutTemp.some((c) => c.id === mapped.id)) {
                    return withoutTemp;
                  }
                  return [mapped, ...withoutTemp];
                });
                setSelectedConversationIdState(mapped.id);
              }
            }
          })
          .catch((err) => {
            setConversations((prev) => prev.filter((c) => c.id !== tempId));
            toast.error(
              err instanceof Error ? err.message : 'Failed to start conversation'
            );
          });
      }

      return tempId;
    },
    [conversations, isBackendEnabled, setSelectedConversationId, user.id]
  );

  const sendFriendRequest = useCallback(
    (userId: string) => {
      const tempId = `req-${Date.now()}`;
      setFriendRequests((prev) => {
        if (prev.some((r) => r.userId === userId && r.status === 'pending')) {
          return prev;
        }
        return [
          {
            id: tempId,
            userId,
            direction: 'sent',
            status: 'pending',
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ];
      });
      if (isBackendEnabled) {
        friendsApi
          .sendRequest(userId)
          .then((res) => {
            if (res.data) {
              const saved = mapBackendFriendRequest(res.data, 'sent');
              setFriendRequests((prev) =>
                prev.map((r) => (r.id === tempId ? saved : r))
              );
            }
          })
          .catch((err) => {
            setFriendRequests((prev) => prev.filter((r) => r.id !== tempId));
            toast.error(
              err instanceof Error ? err.message : 'Failed to send friend request'
            );
          });
      }
      toast.success('Friend request sent');
    },
    [isBackendEnabled]
  );

  const acceptFriendRequest = useCallback(
    (requestId: string) => {
      const targetReq = friendRequests.find((r) => r.id === requestId);
      const acceptedUserId = targetReq?.userId;

      setFriendRequests((prev) => {
        const req = prev.find((r) => r.id === requestId);
        if (req) {
          setFriendIds((f) => Array.from(new Set([...f, req.userId])));
        }
        return prev.filter((r) => r.id !== requestId);
      });
      if (isBackendEnabled) {
        friendsApi
          .acceptRequest(requestId)
          .then(() => {
            if (acceptedUserId && /^[a-f\d]{24}$/i.test(acceptedUserId)) {
              return conversationsApi.createDirect(acceptedUserId).then((res) => {
                if (res.data) {
                  const dataObj = res.data as Record<string, unknown>;
                  const rawConv =
                    (dataObj.conversation as Record<string, unknown>) || dataObj;
                  const mapped = mapBackendConversation(rawConv);
                  if (mapped.id) {
                    setConversations((prev) => {
                      if (prev.some((c) => c.id === mapped.id)) return prev;
                      return [mapped, ...prev];
                    });
                  }
                }
              });
            }
          })
          .catch(() => toast.error('Failed to accept friend request'));
      }
      toast.success('Friend request accepted');
    },
    [isBackendEnabled, friendRequests]
  );

  const rejectFriendRequest = useCallback(
    (requestId: string) => {
      setFriendRequests((prev) => prev.filter((r) => r.id !== requestId));
      if (isBackendEnabled) {
        friendsApi
          .rejectRequest(requestId)
          .catch(() => toast.error('Failed to decline friend request'));
      }
      toast.info('Friend request declined');
    },
    [isBackendEnabled]
  );

  const cancelFriendRequest = useCallback(
    (requestId: string) => {
      setFriendRequests((prev) => prev.filter((r) => r.id !== requestId));
      if (isBackendEnabled) {
        friendsApi
          .cancelRequest(requestId)
          .catch(() => toast.error('Failed to cancel friend request'));
      }
      toast.info('Friend request cancelled');
    },
    [isBackendEnabled]
  );

  const resolveGroupId = useCallback(
    (conversationOrGroupId: string) => {
      const conv = conversations.find(
        (c) =>
          c.id === conversationOrGroupId ||
          (c.type === 'group' && c.groupId === conversationOrGroupId)
      );
      return conv?.type === 'group' && conv.groupId
        ? conv.groupId
        : conversationOrGroupId;
    },
    [conversations]
  );

  const getSummaryForGroup = useCallback(
    (groupId: string) => {
      const resolved = resolveGroupId(groupId);
      return summaries.find(
        (s) => s.groupId === groupId || s.groupId === resolved
      );
    },
    [summaries, resolveGroupId]
  );

  const toggleActionItem = useCallback(
    (summaryId: string, actionItemId: string) => {
      const targetSummary = summaries.find((s) => s.id === summaryId);
      const targetItem = targetSummary?.actionItems.find(
        (i) => i.id === actionItemId
      );
      const nextCompleted = targetItem ? !targetItem.completed : true;

      setSummaries((prev) =>
        prev.map((s) =>
          s.id === summaryId
            ? {
                ...s,
                actionItems: s.actionItems.map((item) =>
                  item.id === actionItemId
                    ? { ...item, completed: nextCompleted }
                    : item
                ),
              }
            : s
        )
      );

      if (isBackendEnabled && targetSummary && /^[a-f\d]{24}$/i.test(summaryId)) {
        summariesApi
          .toggleActionItem(
            resolveGroupId(targetSummary.groupId),
            summaryId,
            actionItemId,
            nextCompleted
          )
          .catch(() => toast.error('Failed to update action item'));
      }
    },
    [isBackendEnabled, summaries, resolveGroupId]
  );

  const regenerateSummary = useCallback(
    async (groupId: string, groupName: string): Promise<AISummary> => {
      const resolvedGroupId = resolveGroupId(groupId);
      const timeStr = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      const existing = summaries.find(
        (s) => s.groupId === groupId || s.groupId === resolvedGroupId
      );
      const updated: AISummary = existing
        ? {
            ...existing,
            generatedAt: timeStr,
          }
        : {
            id: `summary-${Date.now()}`,
            groupId,
            groupName,
            messageRange: 'Last 50 messages',
            messageCount: 50,
            summary: `Here's a quick summary of the recent discussion in ${groupName}.`,
            keyPoints: [
              'Members shared updates on upcoming tasks.',
              'Key resources and links were discussed.',
              'Next steps were aligned for this week.',
            ],
            decisions: [
              `The ${groupName} team agreed to follow up in the next sync.`,
            ],
            actionItems: [
              {
                id: `ai-${Date.now()}-1`,
                title: 'Review shared notes and files',
                assignedTo: 'Everyone',
                completed: false,
                createdAt: new Date().toISOString(),
              },
              {
                id: `ai-${Date.now()}-2`,
                title: 'Confirm availability for next meeting',
                assignedTo: 'Everyone',
                completed: false,
                createdAt: new Date().toISOString(),
              },
            ],
            generatedAt: timeStr,
          };

      setSummaries((prev) => {
        const exists = prev.some(
          (s) => s.groupId === groupId || s.groupId === resolvedGroupId
        );
        if (exists) {
          return prev.map((s) =>
            s.groupId === groupId || s.groupId === resolvedGroupId ? updated : s
          );
        }
        return [updated, ...prev];
      });

      if (isBackendEnabled && /^[a-f\d]{24}$/i.test(resolvedGroupId)) {
        try {
          const res = await summariesApi.generate(resolvedGroupId, {
            messageLimit: 50,
          });
          if (res.data) {
            const dataObj = res.data as Record<string, unknown>;
            const rawSummary =
              dataObj.summary && typeof dataObj.summary === 'object'
                ? (dataObj.summary as Record<string, unknown>)
                : dataObj;
            const mapped = mapBackendSummary(rawSummary, groupName);
            if (!mapped.groupId) {
              mapped.groupId = resolvedGroupId;
            }
            setSummaries((prev) => {
              const rest = prev.filter(
                (s) => s.groupId !== groupId && s.groupId !== resolvedGroupId
              );
              return [mapped, ...rest];
            });
            toast.success('AI Summary generated');
            return mapped;
          }
        } catch (err) {
          toast.error(
            err instanceof Error ? err.message : 'Failed to generate AI summary'
          );
        }
      } else {
        toast.success('AI Summary updated');
      }
      return updated;
    },
    [isBackendEnabled, summaries, resolveGroupId]
  );

  const updateSettings = useCallback((updates: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
    toast.success('Settings saved');
  }, []);

  const totalUnreadCount = useMemo(
    () => conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0),
    [conversations]
  );

  const logout = useCallback(async () => {
    closeAblyClient();
    const clerkSignOut = getClerkSignOutHandler();
    if (clerkSignOut) {
      await clerkSignOut();
    } else if (typeof window !== 'undefined') {
      window.location.href = '/sign-in';
    }
  }, []);

  const value: AppContextValue = {
    user,
    updateUserProfile,
    conversations,
    selectedConversationId,
    unreadBannerCount,
    setSelectedConversationId,
    messages,
    sendMessage,
    editMessage,
    deleteMessage,
    shareSummaryToChat,
    toggleMuteConversation,
    clearConversationMessages,
    createGroup,
    updateGroupDetails,
    addGroupMembers,
    deleteGroup,
    updateGroupAvatar,
    updateProfileAvatar,
    removeGroupMember,
    startDirectConversation,
    friendIds,
    friendRequests,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    cancelFriendRequest,
    summaries,
    getSummaryForGroup,
    toggleActionItem,
    regenerateSummary,
    settings,
    updateSettings,
    totalUnreadCount,
    logout,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
