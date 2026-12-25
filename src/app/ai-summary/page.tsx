'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Menu, Clock, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { AppSidebar } from '@/components/organisms/app-sidebar';
import { IconButton } from '@/components/atoms/icon-button';
import { Button } from '@/components/ui/button';
import { useApp } from '@/context/app-provider';

export default function AISummaryPage() {
  const router = useRouter();
  const { user, summaries, setSelectedConversationId, totalUnreadCount } =
    useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleNavClick = (section: string) => {
    router.push(section === 'chats' ? '/' : `/${section}`);
  };

  const handleOpenGroupSummary = (groupId: string) => {
    setSelectedConversationId(groupId);
    router.push('/');
  };

  return (
    <div className="h-screen flex overflow-hidden bg-white">
      <div className="hidden lg:block lg:w-[15%] lg:min-w-[200px] lg:max-w-[240px] shrink-0 h-full">
        <AppSidebar
          currentUser={user}
          activeSection="ai-summary"
          onSectionChange={handleNavClick}
          unreadChatsCount={totalUnreadCount}
          open={true}
        />
      </div>

      <div className="lg:hidden">
        <AppSidebar
          currentUser={user}
          activeSection="ai-summary"
          onSectionChange={handleNavClick}
          onClose={() => setSidebarOpen(false)}
          unreadChatsCount={totalUnreadCount}
          open={sidebarOpen}
        />
      </div>

      <div className="flex-1 flex flex-col overflow-hidden bg-[#F8FAFC]">
        <div className="px-6 py-4 bg-white border-b border-[#E5E7EB] flex items-center gap-3">
          <div className="lg:hidden">
            <IconButton
              icon={<Menu className="w-5 h-5" />}
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#172033]">
              AI Summary History
            </h1>
            <p className="text-xs text-[#64748B]">
              Previously generated group conversation summaries and action items
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl space-y-4">
            {summaries.map((s) => {
              const completedCount = s.actionItems.filter(
                (i) => i.completed
              ).length;
              return (
                <div
                  key={s.id}
                  className="p-5 rounded-xl bg-white border border-[#E5E7EB] space-y-3 hover:border-[#16A34A]/40 transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-[#DCFCE7] flex items-center justify-center text-[#16A34A]">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#172033]">
                          {s.groupName}
                        </h3>
                        <p className="text-xs text-[#64748B] flex items-center gap-1.5">
                          <Clock className="w-3 h-3" />
                          Generated {s.generatedAt} • {s.messageRange}
                        </p>
                      </div>
                    </div>

                    <Button
                      size="sm"
                      onClick={() => handleOpenGroupSummary(s.groupId)}
                      className="bg-[#16A34A] hover:bg-[#15803D] text-white"
                    >
                      Open Group
                      <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </div>

                  <p className="text-xs text-[#172033] leading-relaxed">
                    {s.summary}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#E5E7EB] text-xs text-[#64748B]">
                    <span>{s.keyPoints.length} key points</span>
                    <span>{s.decisions.length} decisions</span>
                    <span className="inline-flex items-center gap-1 text-[#16A34A] font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {completedCount}/{s.actionItems.length} action items done
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
