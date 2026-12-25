'use client';

import { useState, useEffect } from 'react';
import {
  UserPlus,
  UserMinus,
  Camera,
  Search,
  MoreHorizontal,
  Sparkles,
  Calendar,
  Info,
  BellOff,
  Bell,
  Trash2,
  Mail,
  AtSign,
} from 'lucide-react';
import { UserAvatar } from '@/components/atoms/user-avatar';
import { MemberAvatarList } from '@/components/molecules/member-avatar-list';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { getUsersByIds, mockUsers } from '@/data/mock-users';
import { friendsApi } from '@/lib/api';
import { mapBackendUser } from '@/lib/mappers';
import { useApp } from '@/context/app-provider';
import { uploadImageToCloudinary } from '@/lib/cloudinary';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import type { AISummary, Conversation, User } from '@/types';

interface GroupDetailsPanelProps {
  conversation: Conversation;
  otherUser?: User;
  summary?: AISummary;
  onOpenAISummary: () => void;
  onToggleActionItem: (summaryId: string, actionItemId: string) => void;
  onAddMembers?: (groupId: string, memberIds: string[]) => void;
  onToggleMute?: (conversationId: string) => void;
  onSearchInChat?: () => void;
  onClearChat?: (conversationId: string) => void;
}

export function GroupDetailsPanel({
  conversation,
  otherUser,
  summary,
  onOpenAISummary,
  onToggleActionItem,
  onAddMembers,
  onToggleMute,
  onSearchInChat,
  onClearChat,
}: GroupDetailsPanelProps) {
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [selectedNewMembers, setSelectedNewMembers] = useState<string[]>([]);
  const { user, removeGroupMember, deleteGroup, updateGroupAvatar } = useApp();
  const [backendFriends, setBackendFriends] = useState<User[]>([]);
  const isBackendEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  useEffect(() => {
    if (!isBackendEnabled || !addMemberOpen) return;
    let cancelled = false;
    friendsApi
      .getFriends()
      .then((res) => {
        if (!cancelled && res.data) {
          const rawData = res.data as unknown as
            | Record<string, unknown>[]
            | { friends?: Record<string, unknown>[] };
          const list = Array.isArray(rawData) ? rawData : rawData.friends || [];
          setBackendFriends(list.map(mapBackendUser));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isBackendEnabled, addMemberOpen]);

  if (conversation.type === 'direct') {
    return (
      <div className="h-full flex flex-col bg-white border-l border-[#E5E7EB] overflow-y-auto">
        <div className="p-5 border-b border-[#E5E7EB] flex flex-col items-center text-center">
          <UserAvatar
            name={otherUser?.name || 'User'}
            size="lg"
            online={otherUser?.online}
            className="w-16 h-16 text-lg mb-3"
          />
          <h3 className="text-base font-bold text-[#172033]">
            {otherUser?.name || 'Unknown User'}
          </h3>
          <p className="text-xs text-[#64748B] mt-0.5">
            {otherUser?.online
              ? 'Online'
              : `Last seen ${otherUser?.lastSeen || 'recently'}`}
          </p>

          <div className="flex items-center gap-3 mt-4">
            <button
              type="button"
              onClick={onSearchInChat}
              className="flex flex-col items-center gap-1 px-3 py-2 rounded-xl hover:bg-[#F8FAFC] text-[#64748B] hover:text-[#172033] transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-[#F8FAFC] border border-[#E5E7EB] flex items-center justify-center">
                <Search className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-medium">Search</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleMute?.(conversation.id)}
              className="flex flex-col items-center gap-1 px-3 py-2 rounded-xl hover:bg-[#F8FAFC] text-[#64748B] hover:text-[#172033] transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-[#F8FAFC] border border-[#E5E7EB] flex items-center justify-center">
                {conversation.muted ? (
                  <Bell className="w-4 h-4 text-[#16A34A]" />
                ) : (
                  <BellOff className="w-4 h-4" />
                )}
              </div>
              <span className="text-[11px] font-medium">
                {conversation.muted ? 'Unmute' : 'Mute'}
              </span>
            </button>
          </div>
        </div>

        <div className="p-4 space-y-4">
          <div className="rounded-xl p-3.5 bg-[#F8FAFC] border border-[#E5E7EB] space-y-2.5">
            <h4 className="text-xs font-bold text-[#172033]">Contact Info</h4>
            {otherUser?.username && (
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <AtSign className="w-3.5 h-3.5 shrink-0" />
                <span>{otherUser.username}</span>
              </div>
            )}
            {otherUser?.email && (
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{otherUser.email}</span>
              </div>
            )}
            {otherUser?.bio && (
              <p className="text-xs text-[#172033] pt-1 border-t border-[#E5E7EB]">
                {otherUser.bio}
              </p>
            )}
          </div>

          {onClearChat && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onClearChat(conversation.id)}
              className="w-full text-[#EF4444] border-[#EF4444]/30 hover:bg-[#EF4444]/5"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1.5" />
              Clear Conversation
            </Button>
          )}
        </div>
      </div>
    );
  }

  const isGroup = conversation.type === 'group';
  const isAdmin = isGroup && conversation.adminIds.includes(user.id);
  const members = getUsersByIds(conversation.participantIds);
  const nonMembers = (isBackendEnabled ? backendFriends : mockUsers).filter(
    (u) => !conversation.participantIds.includes(u.id)
  );

  const handleAddConfirm = () => {
    if (selectedNewMembers.length > 0 && onAddMembers) {
      onAddMembers(conversation.id, selectedNewMembers);
    }
    setSelectedNewMembers([]);
    setAddMemberOpen(false);
  };

  return (
    <div className="h-full flex flex-col bg-white border-l border-[#E5E7EB] overflow-y-auto">
      {/* Group Overview Card */}
      <div className="p-5 border-b border-[#E5E7EB] flex flex-col items-center text-center">
        <div className="flex items-center gap-3 w-full">
          <div className="relative shrink-0">
            <UserAvatar
              src={conversation.avatar}
              name={conversation.name}
              size="lg"
              isGroup
              className="w-14 h-14 text-base"
            />
            {conversation.type === 'group' && (
              <label
                title="Change group picture"
                className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white flex items-center justify-center cursor-pointer shadow-sm"
              >
                <Camera className="w-3.5 h-3.5" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const url = await uploadImageToCloudinary(file);
                      updateGroupAvatar(conversation.id, url);
                    } catch (err) {
                      toast.error(
                        err instanceof Error
                          ? err.message
                          : 'Failed to upload group picture'
                      );
                    } finally {
                      e.target.value = '';
                    }
                  }}
                />
              </label>
            )}
          </div>
          <div className="text-left min-w-0">
            <h3 className="text-base font-bold text-[#172033] truncate">
              {conversation.name}
            </h3>
            <p className="text-xs text-[#64748B]">
              {conversation.participantIds.length} members
            </p>
          </div>
        </div>

        <div className="w-full mt-3.5 flex justify-start">
          <MemberAvatarList members={members} />
        </div>

        {isGroup && members.length > 0 && (
          <div className="w-full mt-3 space-y-1.5 max-h-36 overflow-y-auto">
            {members.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-2 px-2 py-1 rounded-lg hover:bg-[#F8FAFC]"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <UserAvatar src={m.avatar} name={m.name} size="sm" />
                  <span className="text-xs font-medium text-[#111B21] truncate">
                    {m.name}
                    {m.id === user.id ? ' (You)' : ''}
                  </span>
                  {isGroup && conversation.adminIds.includes(m.id) && (
                    <span className="px-1.5 py-0.5 rounded bg-[#D9FDD3] text-[#008069] text-[10px] font-semibold shrink-0">
                      Admin
                    </span>
                  )}
                </div>
                {isAdmin && m.id !== user.id && (
                  <button
                    type="button"
                    onClick={() => removeGroupMember(conversation.id, m.id)}
                    title={`Remove ${m.name}`}
                    className="p-1 rounded-md text-[#64748B] hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
                  >
                    <UserMinus className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-3 gap-2 w-full mt-4 pt-3 border-t border-[#E5E7EB]">
          <button
            type="button"
            onClick={() => setAddMemberOpen(true)}
            className="flex flex-col items-center gap-1 py-1.5 rounded-xl hover:bg-[#F8FAFC] text-[#64748B] hover:text-[#172033] transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            <span className="text-[11px] font-medium">Add</span>
          </button>
          <button
            type="button"
            onClick={onSearchInChat}
            className="flex flex-col items-center gap-1 py-1.5 rounded-xl hover:bg-[#F8FAFC] text-[#64748B] hover:text-[#172033] transition-colors"
          >
            <Search className="w-4 h-4" />
            <span className="text-[11px] font-medium">Search</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleMute?.(conversation.id)}
            className="flex flex-col items-center gap-1 py-1.5 rounded-xl hover:bg-[#F8FAFC] text-[#64748B] hover:text-[#172033] transition-colors"
          >
            <MoreHorizontal className="w-4 h-4" />
            <span className="text-[11px] font-medium">
              {conversation.muted ? 'Unmute' : 'More'}
            </span>
          </button>
        </div>
      </div>

      {/* Group Info */}
      <div className="p-4 border-b border-[#E5E7EB] space-y-3">
        <h4 className="text-xs font-bold text-[#172033]">Group info</h4>
        {conversation.description && (
          <div className="space-y-1">
            <p className="text-[11px] font-medium text-[#64748B] flex items-center gap-1">
              <Info className="w-3 h-3" />
              Description
            </p>
            <p className="text-xs text-[#172033] leading-relaxed">
              {conversation.description}
            </p>
          </div>
        )}
        <div className="space-y-1">
          <p className="text-[11px] font-medium text-[#64748B] flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            Created on
          </p>
          <p className="text-xs text-[#172033]">
            {new Date(conversation.createdAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
        </div>
      </div>

      {/* AI Summary Preview Card */}
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#16A34A]" />
            <h4 className="text-xs font-bold text-[#172033]">AI Summary</h4>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={onOpenAISummary}
            className="h-7 px-2.5 text-xs bg-[#16A34A] hover:bg-[#15803D] text-white rounded-lg"
          >
            <Sparkles className="w-3 h-3 mr-1" />
            Summarize
          </Button>
        </div>

        {summary ? (
          <div className="space-y-2.5">
            <div className="rounded-xl p-3 bg-[#DCFCE7]/35 border border-[#bbf7d0]/70 space-y-1.5">
              <p className="text-[11px] font-bold text-[#15803D]">Key Points</p>
              <ul className="space-y-1">
                {summary.keyPoints.slice(0, 3).map((pt, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-1.5 text-[11px] text-[#172033]"
                  >
                    <span className="w-1 h-1 rounded-full bg-[#16A34A] mt-1.5 shrink-0" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl p-3 bg-[#F8FAFC] border border-[#E5E7EB] space-y-1.5">
              <p className="text-[11px] font-bold text-[#172033]">
                Action Items
              </p>
              <div className="space-y-1.5">
                {summary.actionItems.slice(0, 3).map((item) => (
                  <label
                    key={item.id}
                    className="flex items-start gap-2 cursor-pointer"
                  >
                    <Checkbox
                      checked={item.completed}
                      onCheckedChange={() =>
                        onToggleActionItem(summary.id, item.id)
                      }
                      className="mt-0.5 h-3.5 w-3.5 data-[state=checked]:bg-[#16A34A] data-[state=checked]:border-[#16A34A]"
                    />
                    <span
                      className={cn(
                        'text-[11px]',
                        item.completed
                          ? 'line-through text-[#64748B]'
                          : 'text-[#172033]'
                      )}
                    >
                      {item.title}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <p className="text-[10px] text-[#64748B]">
              Last updated: {summary.generatedAt}
            </p>
          </div>
        ) : (
          <p className="text-xs text-[#64748B]">
            Click Summarize to generate key points and action items for this group.
          </p>
        )}
      </div>

      {/* Add Member Dialog */}
      <Dialog open={addMemberOpen} onOpenChange={setAddMemberOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Members to {conversation.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 max-h-64 overflow-y-auto py-2">
            {nonMembers.length === 0 ? (
              <p className="text-xs text-[#64748B] text-center py-4">
                All available friends are already in this group.
              </p>
            ) : (
              nonMembers.map((u) => {
                const checked = selectedNewMembers.includes(u.id);
                return (
                  <label
                    key={u.id}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={(val) => {
                        setSelectedNewMembers((prev) =>
                          val
                            ? [...prev, u.id]
                            : prev.filter((id) => id !== u.id)
                        );
                      }}
                    />
                    <UserAvatar name={u.name} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#172033] truncate">
                        {u.name}
                      </p>
                      <p className="text-xs text-[#64748B] truncate">
                        {u.username}
                      </p>
                    </div>
                  </label>
                );
              })
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setAddMemberOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleAddConfirm}
              disabled={selectedNewMembers.length === 0}
              className="bg-[#16A34A] hover:bg-[#15803D] text-white"
            >
              Add Selected
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
