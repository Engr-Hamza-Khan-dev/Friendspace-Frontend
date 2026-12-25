'use client';

import { useState, useCallback } from 'react';
import type { Message } from '@/types';
import { mockMessages } from '@/data/mock-messages';

export function useChatState() {
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(null);

  const addMessage = useCallback((message: Message) => {
    setMessages((prev) => [...prev, message]);
  }, []);

  const getConversationMessages = useCallback(
    (conversationId: string) =>
      messages.filter((msg) => msg.conversationId === conversationId),
    [messages]
  );

  const sendMessage = useCallback(
    (conversationId: string, content: string, senderId: string) => {
      const newMessage: Message = {
        id: `msg-${Date.now()}`,
        conversationId,
        senderId,
        content,
        type: 'text',
        createdAt: new Date().toISOString(),
        status: 'read',
      };

      addMessage(newMessage);
      return newMessage;
    },
    [addMessage]
  );

  return {
    messages,
    selectedConversationId,
    setSelectedConversationId,
    addMessage,
    getConversationMessages,
    sendMessage,
  };
}
