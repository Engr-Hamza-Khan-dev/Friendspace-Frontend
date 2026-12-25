import { graphqlRequest } from './api-client';

export const usersApi = {
  getMe: () =>
    graphqlRequest<Record<string, unknown>>(
      `query Me { me }`
    ),
  updateMe: (updates: {
    fullName?: string;
    username?: string;
    bio?: string;
    avatar?: string;
    status?: 'online' | 'away' | 'offline';
  }) =>
    graphqlRequest<Record<string, unknown>>(
      `mutation UpdateProfile($input: JSON!) { updateProfile(input: $input) }`,
      { input: updates }
    ),
  search: (q: string, page = 1, limit = 20) =>
    graphqlRequest<Record<string, unknown>[]>(
      `query SearchUsers($q: String!, $page: Int, $limit: Int) {
        searchUsers(q: $q, page: $page, limit: $limit)
      }`,
      { q, page, limit }
    ),
  getById: (userId: string) =>
    graphqlRequest<Record<string, unknown>>(
      `query User($userId: ID!) { user(userId: $userId) }`,
      { userId }
    ),
};

export const friendsApi = {
  getFriends: (page = 1, limit = 50) =>
    graphqlRequest<Record<string, unknown>[]>(
      `query Friends($page: Int, $limit: Int) { friends(page: $page, limit: $limit) }`,
      { page, limit }
    ),
  sendRequest: (recipientId: string) =>
    graphqlRequest<Record<string, unknown>>(
      `mutation SendFriendRequest($recipientId: ID!) { sendFriendRequest(recipientId: $recipientId) }`,
      { recipientId }
    ),
  getReceivedRequests: (page = 1, limit = 50) =>
    graphqlRequest<Record<string, unknown>[]>(
      `query ReceivedFriendRequests($page: Int, $limit: Int) {
        receivedFriendRequests(page: $page, limit: $limit)
      }`,
      { page, limit }
    ),
  getSentRequests: (page = 1, limit = 50) =>
    graphqlRequest<Record<string, unknown>[]>(
      `query SentFriendRequests($page: Int, $limit: Int) {
        sentFriendRequests(page: $page, limit: $limit)
      }`,
      { page, limit }
    ),
  acceptRequest: (requestId: string) =>
    graphqlRequest<Record<string, unknown>>(
      `mutation AcceptFriendRequest($requestId: ID!) { acceptFriendRequest(requestId: $requestId) }`,
      { requestId }
    ),
  rejectRequest: (requestId: string) =>
    graphqlRequest<Record<string, unknown>>(
      `mutation RejectFriendRequest($requestId: ID!) { rejectFriendRequest(requestId: $requestId) }`,
      { requestId }
    ),
  cancelRequest: (requestId: string) =>
    graphqlRequest<Record<string, unknown>>(
      `mutation CancelFriendRequest($requestId: ID!) { cancelFriendRequest(requestId: $requestId) }`,
      { requestId }
    ),
  removeFriend: (friendId: string) =>
    graphqlRequest<Record<string, unknown>>(
      `mutation RemoveFriend($friendId: ID!) { removeFriend(friendId: $friendId) }`,
      { friendId }
    ),
};

export const conversationsApi = {
  list: (page = 1, limit = 50) =>
    graphqlRequest<Record<string, unknown>[]>(
      `query Conversations($page: Int, $limit: Int) { conversations(page: $page, limit: $limit) }`,
      { page, limit }
    ),
  createDirect: (recipientId: string) =>
    graphqlRequest<Record<string, unknown>>(
      `mutation CreateDirectConversation($recipientId: ID!) {
        createDirectConversation(recipientId: $recipientId)
      }`,
      { recipientId }
    ),
  getById: (conversationId: string) =>
    graphqlRequest<Record<string, unknown>>(
      `query Conversation($conversationId: ID!) { conversation(conversationId: $conversationId) }`,
      { conversationId }
    ),
  getMessages: (conversationId: string, page = 1, limit = 50) =>
    graphqlRequest<Record<string, unknown>[]>(
      `query Messages($conversationId: ID!, $page: Int, $limit: Int) {
        messages(conversationId: $conversationId, page: $page, limit: $limit)
      }`,
      { conversationId, page, limit }
    ),
};

export const messagesApi = {
  send: (payload: {
    conversationId: string;
    content: string;
    type?: string;
    attachments?: unknown[];
    replyTo?: string;
  }) =>
    graphqlRequest<Record<string, unknown>>(
      `mutation SendMessage($input: JSON!) { sendMessage(input: $input) }`,
      { input: payload }
    ),
  edit: (messageId: string, content: string) =>
    graphqlRequest<Record<string, unknown>>(
      `mutation EditMessage($messageId: ID!, $content: String!) {
        editMessage(messageId: $messageId, content: $content)
      }`,
      { messageId, content }
    ),
  remove: (messageId: string, scope: 'me' | 'everyone' = 'everyone') =>
    graphqlRequest<Record<string, unknown>>(
      `mutation DeleteMessage($messageId: ID!, $scope: String) { deleteMessage(messageId: $messageId, scope: $scope) }`,
      { messageId, scope }
    ),
  addReaction: (messageId: string, emoji: string) =>
    graphqlRequest<Record<string, unknown>>(
      `mutation AddReaction($messageId: ID!, $emoji: String!) {
        addReaction(messageId: $messageId, emoji: $emoji)
      }`,
      { messageId, emoji }
    ),
  removeReaction: (messageId: string, emoji: string) =>
    graphqlRequest<Record<string, unknown>>(
      `mutation RemoveReaction($messageId: ID!, $emoji: String!) {
        removeReaction(messageId: $messageId, emoji: $emoji)
      }`,
      { messageId, emoji }
    ),
  markRead: (messageId: string) =>
    graphqlRequest<Record<string, unknown>>(
      `mutation MarkMessageRead($messageId: ID!) { markMessageRead(messageId: $messageId) }`,
      { messageId }
    ),
  markConversationRead: (conversationId: string) =>
    graphqlRequest<Record<string, unknown>>(
      `mutation MarkConversationRead($conversationId: ID!) {
        markConversationRead(conversationId: $conversationId)
      }`,
      { conversationId }
    ),
};

export const groupsApi = {
  create: (payload: {
    name: string;
    description?: string;
    memberIds?: string[];
  }) =>
    graphqlRequest<Record<string, unknown>>(
      `mutation CreateGroup($input: JSON!) { createGroup(input: $input) }`,
      { input: payload }
    ),
  listMyGroups: (page = 1, limit = 50) =>
    graphqlRequest<Record<string, unknown>[]>(
      `query Groups($page: Int, $limit: Int) { groups(page: $page, limit: $limit) }`,
      { page, limit }
    ),
  getById: (groupId: string) =>
    graphqlRequest<Record<string, unknown>>(
      `query Group($groupId: ID!) { group(groupId: $groupId) }`,
      { groupId }
    ),
  update: (groupId: string, updates: { name?: string; description?: string; avatar?: string }) =>
    graphqlRequest<Record<string, unknown>>(
      `mutation UpdateGroup($groupId: ID!, $input: JSON!) {
        updateGroup(groupId: $groupId, input: $input)
      }`,
      { groupId, input: updates }
    ),
  getMembers: (groupId: string) =>
    graphqlRequest<Record<string, unknown>[]>(
      `query GroupMembers($groupId: ID!) { groupMembers(groupId: $groupId) }`,
      { groupId }
    ),
  addMember: (groupId: string, userId: string) =>
    graphqlRequest<Record<string, unknown>>(
      `mutation AddGroupMember($groupId: ID!, $userId: ID!) {
        addGroupMember(groupId: $groupId, userId: $userId)
      }`,
      { groupId, userId }
    ),
  removeMember: (groupId: string, userId: string) =>
    graphqlRequest<Record<string, unknown>>(
      `mutation RemoveGroupMember($groupId: ID!, $userId: ID!) {
        removeGroupMember(groupId: $groupId, userId: $userId)
      }`,
      { groupId, userId }
    ),
  leave: (groupId: string) =>
    graphqlRequest<Record<string, unknown>>(
      `mutation LeaveGroup($groupId: ID!) { leaveGroup(groupId: $groupId) }`,
      { groupId }
    ),
  delete: (groupId: string) =>
    graphqlRequest<Record<string, unknown>>(
      `mutation DeleteGroup($groupId: ID!) { deleteGroup(groupId: $groupId) }`,
      { groupId }
    ),
};

export const summariesApi = {
  generate: (groupId: string, payload: { messageLimit?: number } = {}) =>
    graphqlRequest<Record<string, unknown>>(
      `mutation GenerateSummary($groupId: ID!, $messageLimit: Int) {
        generateSummary(groupId: $groupId, messageLimit: $messageLimit)
      }`,
      { groupId, messageLimit: payload.messageLimit }
    ),
  list: (groupId: string, page = 1, limit = 20) =>
    graphqlRequest<Record<string, unknown>[]>(
      `query Summaries($groupId: ID!, $page: Int, $limit: Int) {
        summaries(groupId: $groupId, page: $page, limit: $limit)
      }`,
      { groupId, page, limit }
    ),
  getById: (groupId: string, summaryId: string) =>
    graphqlRequest<Record<string, unknown>>(
      `query Summary($groupId: ID!, $summaryId: ID!) {
        summary(groupId: $groupId, summaryId: $summaryId)
      }`,
      { groupId, summaryId }
    ),
  toggleActionItem: (
    groupId: string,
    summaryId: string,
    itemId: string,
    completed: boolean
  ) =>
    graphqlRequest<Record<string, unknown>>(
      `mutation ToggleActionItem($groupId: ID!, $summaryId: ID!, $itemId: ID!, $completed: Boolean!) {
        toggleActionItem(groupId: $groupId, summaryId: $summaryId, itemId: $itemId, completed: $completed)
      }`,
      { groupId, summaryId, itemId, completed }
    ),
};

export const realtimeApi = {
  getAuthToken: () =>
    graphqlRequest<Record<string, unknown>>(`query RealtimeAuth { realtimeAuth }`),
};

export const notificationsApi = {
  list: (page = 1, limit = 30) =>
    graphqlRequest<Record<string, unknown>[]>(
      `query Notifications($page: Int, $limit: Int) { notifications(page: $page, limit: $limit) }`,
      { page, limit }
    ),
  markAllRead: () =>
    graphqlRequest<Record<string, unknown>>(
      `mutation MarkAllNotificationsRead { markAllNotificationsRead }`
    ),
  markRead: (notificationId: string) =>
    graphqlRequest<Record<string, unknown>>(
      `mutation MarkNotificationRead($notificationId: ID!) {
        markNotificationRead(notificationId: $notificationId)
      }`,
      { notificationId }
    ),
};

export const uploadApi = {
  uploadImage: (dataUrl: string, folder = 'friendspace') =>
    graphqlRequest<{ url: string; publicId?: string }>(
      `mutation UploadImage($dataUrl: String!, $folder: String) {
        uploadImage(dataUrl: $dataUrl, folder: $folder)
      }`,
      { dataUrl, folder }
    ),
};
