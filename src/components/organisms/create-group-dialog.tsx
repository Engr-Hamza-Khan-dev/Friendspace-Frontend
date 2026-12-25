'use client';

import { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { UserAvatar } from '@/components/atoms/user-avatar';
import { mockUsers } from '@/data/mock-users';
import { friendsApi, usersApi } from '@/lib/api';
import { mapBackendUser } from '@/lib/mappers';
import type { User } from '@/types';

export interface CreateGroupDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onCreateGroup?: (name: string, description: string, memberIds: string[]) => void;
}

export function CreateGroupDialog({
  open = false,
  onOpenChange,
  onCreateGroup,
}: CreateGroupDialogProps) {
  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<Set<string>>(
    new Set()
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [backendUsers, setBackendUsers] = useState<User[]>([]);

  const isBackendEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  useEffect(() => {
    if (!isBackendEnabled || !open) return;
    let cancelled = false;

    const load = async () => {
      try {
        const res = searchQuery.trim()
          ? await usersApi.search(searchQuery.trim())
          : await friendsApi.getFriends();
        if (!cancelled && res.data) {
          const rawData = res.data as unknown as
            | Record<string, unknown>[]
            | { users?: Record<string, unknown>[]; friends?: Record<string, unknown>[] };
          const list = Array.isArray(rawData)
            ? rawData
            : rawData.users || rawData.friends || [];
          setBackendUsers(list.map(mapBackendUser));
        }
      } catch {
        // Keep current list on transient error
      }
    };

    const timer = setTimeout(load, searchQuery.trim() ? 250 : 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isBackendEnabled, open, searchQuery]);

  const availableUsers = isBackendEnabled
    ? backendUsers
    : mockUsers.filter(
        (user) =>
          user.id !== 'user-1' &&
          user.name.toLowerCase().includes(searchQuery.toLowerCase())
      );

  const handleMemberToggle = (userId: string) => {
    const newSelected = new Set(selectedMembers);
    if (newSelected.has(userId)) {
      newSelected.delete(userId);
    } else {
      newSelected.add(userId);
    }
    setSelectedMembers(newSelected);
  };

  const handleCreate = () => {
    if (groupName.trim() && selectedMembers.size > 0) {
      onCreateGroup?.(
        groupName,
        description,
        Array.from(selectedMembers)
      );
      // Reset form
      setGroupName('');
      setDescription('');
      setSelectedMembers(new Set());
      setSearchQuery('');
      onOpenChange?.(false);
    }
  };

  const isValid = groupName.trim() && selectedMembers.size > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Create a Group</DialogTitle>
          <DialogDescription>
            Give your group a name and add members to get started.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Group Name */}
          <div>
            <label className="text-sm font-medium text-gray-900 block mb-2">
              Group Name
            </label>
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="e.g., Project Team"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-sm font-medium text-gray-900 block mb-2">
              Description (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this group about?"
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 resize-none"
            />
          </div>

          {/* Member Search */}
          <div>
            <label className="text-sm font-medium text-gray-900 block mb-2">
              Add Members
            </label>
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search friends..."
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
              />
            </div>

            {/* Members List */}
            <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-lg">
              {availableUsers.length > 0 ? (
                availableUsers.map((user) => (
                  <label
                    key={user.id}
                    className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"
                  >
                    <Checkbox
                      checked={selectedMembers.has(user.id)}
                      onCheckedChange={() =>
                        handleMemberToggle(user.id)
                      }
                    />
                    <UserAvatar
                      name={user.name}
                      id={user.id}
                      size="sm"
                    />
                    <span className="text-sm text-gray-900 flex-1">
                      {user.name}
                    </span>
                  </label>
                ))
              ) : (
                <div className="p-4 text-center text-sm text-gray-500">
                  No users found
                </div>
              )}
            </div>

            {/* Selected Members Chips */}
            {selectedMembers.size > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {Array.from(selectedMembers).map((userId) => {
                  const user = mockUsers.find((u) => u.id === userId);
                  return (
                    <div
                      key={userId}
                      className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs"
                    >
                      {user?.name}
                      <button
                        onClick={() => handleMemberToggle(userId)}
                        className="ml-1 hover:text-green-900"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange?.(false)}
          >
            Cancel
          </Button>
          <Button
            onClick={handleCreate}
            disabled={!isValid}
          >
            Create Group
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
