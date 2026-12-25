'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Menu,
  User,
  Bell,
  Lock,
  Palette,
  LogOut,
  Check,
  Camera,
} from 'lucide-react';
import { AppSidebar } from '@/components/organisms/app-sidebar';
import { IconButton } from '@/components/atoms/icon-button';
import { UserAvatar } from '@/components/atoms/user-avatar';
import { Button } from '@/components/ui/button';
import { useApp } from '@/context/app-provider';
import { uploadImageToCloudinary } from '@/lib/cloudinary';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function SettingsPage() {
  const router = useRouter();
  const { user, updateUserProfile, updateProfileAvatar, conversations, settings, updateSettings, logout } =
    useApp();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [nameInput, setNameInput] = useState(user.name);
  const [usernameInput, setUsernameInput] = useState(user.username);
  const [bioInput, setBioInput] = useState(user.bio ?? '');

  const totalUnreadChats = useMemo(
    () => conversations.reduce((acc, c) => acc + c.unreadCount, 0),
    [conversations]
  );

  const handleNavClick = (section: string) => {
    router.push(section === 'chats' ? '/' : `/${section}`);
  };

  const handleSaveProfile = () => {
    if (!nameInput.trim()) return;
    updateUserProfile({
      name: nameInput.trim(),
      username: usernameInput.trim(),
      bio: bioInput.trim(),
    });
    setEditingProfile(false);
  };

  return (
    <div className="h-screen flex overflow-hidden bg-white">
      <AppSidebar
        currentUser={user}
        activeSection="settings"
        onSectionChange={handleNavClick}
        onClose={() => setSidebarOpen(false)}
        unreadChatsCount={totalUnreadChats}
        open={sidebarOpen}
      />

      <div className="flex-1 flex flex-col overflow-hidden bg-[#F8FAFC]">
        <header className="px-6 py-4 border-b border-[#E5E7EB] bg-white flex items-center gap-3">
          <div className="lg:hidden">
            <IconButton
              icon={<Menu className="w-5 h-5" />}
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#172033]">Settings</h1>
            <p className="text-xs text-[#64748B]">
              Manage your profile, notifications, privacy, and appearance
            </p>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Profile Section */}
            <section className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-[#16A34A]" />
                  <h2 className="text-base font-bold text-[#172033]">Profile</h2>
                </div>
                {!editingProfile ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingProfile(true)}
                  >
                    Edit Profile
                  </Button>
                ) : (
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingProfile(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleSaveProfile}
                      className="bg-[#16A34A] hover:bg-[#15803D] text-white"
                    >
                      <Check className="w-3.5 h-3.5 mr-1" />
                      Save
                    </Button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-4">
                <div className="relative shrink-0">
                  <UserAvatar
                    src={user.avatar}
                    name={user.name}
                    initials={user.avatar}
                    online={user.online}
                    size="lg"
                  />
                  <label
                    title="Change profile picture"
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
                          updateProfileAvatar(url);
                        } catch (err) {
                          toast.error(
                            err instanceof Error
                              ? err.message
                              : 'Failed to upload profile picture'
                          );
                        } finally {
                          e.target.value = '';
                        }
                      }}
                    />
                  </label>
                </div>
                <div className="min-w-0">
                  <p className="text-base font-bold text-[#172033]">
                    {user.name}
                  </p>
                  <p className="text-xs text-[#64748B]">
                    {user.username} • {user.email}
                  </p>
                  {user.bio && (
                    <p className="text-xs text-[#172033] mt-1">{user.bio}</p>
                  )}
                </div>
              </div>

              {editingProfile && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#E5E7EB]">
                  <div>
                    <label className="block text-xs font-medium text-[#64748B] mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#16A34A]/30"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#64748B] mb-1">
                      Username
                    </label>
                    <input
                      type="text"
                      value={usernameInput}
                      onChange={(e) => setUsernameInput(e.target.value)}
                      className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#16A34A]/30"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#64748B] mb-1">
                      Bio
                    </label>
                    <input
                      type="text"
                      value={bioInput}
                      onChange={(e) => setBioInput(e.target.value)}
                      className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#16A34A]/30"
                    />
                  </div>
                </div>
              )}
            </section>

            {/* Appearance */}
            <section className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-[#16A34A]" />
                <h2 className="text-base font-bold text-[#172033]">
                  Appearance
                </h2>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {(['light', 'dark', 'system'] as const).map((themeOption) => (
                  <button
                    key={themeOption}
                    type="button"
                    onClick={() => updateSettings({ theme: themeOption })}
                    className={cn(
                      'rounded-xl border p-3 text-sm font-medium capitalize transition-colors',
                      settings.theme === themeOption
                        ? 'border-[#16A34A] bg-[#DCFCE7]/50 text-[#15803D]'
                        : 'border-[#E5E7EB] text-[#64748B] hover:bg-[#F8FAFC]'
                    )}
                  >
                    {themeOption}
                  </button>
                ))}
              </div>
            </section>

            {/* Notifications */}
            <section className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#16A34A]" />
                <h2 className="text-base font-bold text-[#172033]">
                  Notifications
                </h2>
              </div>
              <div className="space-y-3">
                {[
                  {
                    key: 'messageNotifications' as const,
                    label: 'Direct message notifications',
                    desc: 'Receive alerts for new private messages',
                  },
                  {
                    key: 'groupNotifications' as const,
                    label: 'Group notifications',
                    desc: 'Receive alerts for group chats and AI summaries',
                  },
                  {
                    key: 'friendRequestNotifications' as const,
                    label: 'Friend request notifications',
                    desc: 'Get notified when someone sends you a request',
                  },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center justify-between gap-4 py-1 cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#172033]">
                        {item.label}
                      </p>
                      <p className="text-xs text-[#64748B]">{item.desc}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings[item.key]}
                      onChange={(e) =>
                        updateSettings({ [item.key]: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#16A34A]"
                    />
                  </label>
                ))}
              </div>
            </section>

            {/* Privacy */}
            <section className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#16A34A]" />
                <h2 className="text-base font-bold text-[#172033]">Privacy</h2>
              </div>
              <div className="space-y-3">
                <label className="flex items-center justify-between gap-4 py-1 cursor-pointer">
                  <div>
                    <p className="text-sm font-medium text-[#172033]">
                      Show online status
                    </p>
                    <p className="text-xs text-[#64748B]">
                      Let friends see when you are active
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.onlineStatusVisibility}
                    onChange={(e) =>
                      updateSettings({ onlineStatusVisibility: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#16A34A]"
                  />
                </label>
                <label className="flex items-center justify-between gap-4 py-1 cursor-pointer">
                  <div>
                    <p className="text-sm font-medium text-[#172033]">
                      Show last seen
                    </p>
                    <p className="text-xs text-[#64748B]">
                      Display your last active timestamp when offline
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.lastSeenVisibility}
                    onChange={(e) =>
                      updateSettings({ lastSeenVisibility: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#16A34A]"
                  />
                </label>
              </div>
            </section>

            {/* Account */}
            <section className="bg-white rounded-2xl border border-[#E5E7EB] p-6 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#172033]">Account</h2>
                <p className="text-xs text-[#64748B]">
                  Signed in as {user.email}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  void logout();
                }}
                className="text-[#EF4444] border-[#EF4444]/30 hover:bg-red-50"
              >
                <LogOut className="w-4 h-4 mr-1.5" />
                Sign Out
              </Button>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
