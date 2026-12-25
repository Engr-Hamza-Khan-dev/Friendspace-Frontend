'use client';

import { useState, useCallback } from 'react';
import type { Conversation, DirectConversation, GroupConversation } from '@/types';
import { mockConversations } from '@/data/mock-conversations';

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>(
    mockConversations
  );

  const addConversation = useCallback((conversation: Conversation) => {
    setConversations((prev) => [conversation, ...prev]);
  }, []);

  const updateConversation = useCallback(
    (id: string, updates: Partial<Conversation>) => {
      setConversations((prev) =>
        prev.map((conv) => {
          if (conv.id === id) {
            if (conv.type === 'group') {
              return { ...conv, ...updates } as GroupConversation;
            } else {
              return { ...conv, ...updates } as DirectConversation;
            }
          }
          return conv;
        })
      );
    },
    []
  );

  const getConversationById = useCallback(
    (id: string) => conversations.find((c) => c.id === id),
    [conversations]
  );

  return {
    conversations,
    addConversation,
    updateConversation,
    getConversationById,
  };
}
