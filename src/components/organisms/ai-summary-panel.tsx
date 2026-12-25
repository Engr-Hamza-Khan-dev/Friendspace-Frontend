'use client';

import { useState } from 'react';
import {
  Sparkles,
  X,
  ArrowLeft,
  FileText,
  Lightbulb,
  CheckSquare,
  RefreshCw,
  Share2,
  CheckCircle2,
  Flag,
  Clock,
  MessageSquareText,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import type { AISummary } from '@/types';

interface AISummaryPanelProps {
  summary?: AISummary;
  groupName: string;
  isLoading?: boolean;
  onClose: () => void;
  onToggleActionItem: (summaryId: string, actionItemId: string) => void;
  onRegenerate: () => Promise<unknown> | void;
  onShareSummary: (summary: AISummary) => void;
}

type SummaryTab = 'summary' | 'key-points' | 'action-items';

export function AISummaryPanel({
  summary,
  groupName,
  isLoading = false,
  onClose,
  onToggleActionItem,
  onRegenerate,
  onShareSummary,
}: AISummaryPanelProps) {
  const [activeTab, setActiveTab] = useState<SummaryTab>('summary');
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [confirmShareOpen, setConfirmShareOpen] = useState(false);

  const handleRegenerate = async () => {
    setIsRegenerating(true);
    try {
      await onRegenerate();
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleConfirmShare = () => {
    if (summary) {
      onShareSummary(summary);
    }
    setConfirmShareOpen(false);
  };

  const showLoading = isLoading || isRegenerating;

  return (
    <div className="h-full flex flex-col bg-white border-l border-[#E5E7EB]">
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-[#E5E7EB] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="md:hidden p-1.5 -ml-1.5 rounded-lg text-[#64748B] hover:text-[#172033] hover:bg-[#F8FAFC]"
            aria-label="Back to chat"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="w-8 h-8 rounded-lg bg-[#DCFCE7] flex items-center justify-center text-[#16A34A]">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#172033]">AI Summary</h2>
            <p className="text-[11px] text-[#64748B] truncate max-w-[180px]">
              {groupName}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172033] hover:bg-[#F8FAFC] transition-colors"
          aria-label="Close AI Summary"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Tabs */}
      <div className="px-4 pt-2 border-b border-[#E5E7EB] flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={() => setActiveTab('summary')}
          className={cn(
            'flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors',
            activeTab === 'summary'
              ? 'border-[#16A34A] text-[#16A34A]'
              : 'border-transparent text-[#64748B] hover:text-[#172033]'
          )}
        >
          <FileText className="w-3.5 h-3.5" />
          Summary
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('key-points')}
          className={cn(
            'flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors',
            activeTab === 'key-points'
              ? 'border-[#16A34A] text-[#16A34A]'
              : 'border-transparent text-[#64748B] hover:text-[#172033]'
          )}
        >
          <Lightbulb className="w-3.5 h-3.5" />
          Key Points
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('action-items')}
          className={cn(
            'flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors',
            activeTab === 'action-items'
              ? 'border-[#16A34A] text-[#16A34A]'
              : 'border-transparent text-[#64748B] hover:text-[#172033]'
          )}
        >
          <CheckSquare className="w-3.5 h-3.5" />
          Action Items
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#F8FAFC]/50">
        {showLoading ? (
          <div className="space-y-3 py-4">
            <div className="flex items-center gap-2 text-xs font-medium text-[#16A34A] justify-center">
              <RefreshCw className="w-4 h-4 animate-spin" />
              Analyzing group conversation...
            </div>
            <div className="h-32 rounded-xl bg-white border border-[#E5E7EB] animate-pulse" />
            <div className="h-28 rounded-xl bg-white border border-[#E5E7EB] animate-pulse" />
            <div className="h-24 rounded-xl bg-white border border-[#E5E7EB] animate-pulse" />
          </div>
        ) : !summary ? (
          <div className="text-center py-12 px-4">
            <Sparkles className="w-8 h-8 text-[#16A34A] mx-auto mb-2 opacity-80" />
            <p className="text-sm font-semibold text-[#172033]">
              No summary generated yet
            </p>
            <p className="text-xs text-[#64748B] mt-1 mb-4">
              Generate an AI summary of recent messages, decisions, and action items.
            </p>
            <Button
              onClick={handleRegenerate}
              className="bg-[#16A34A] hover:bg-[#15803D] text-white"
              size="sm"
            >
              Generate Summary
            </Button>
          </div>
        ) : (
          <>
            {activeTab === 'summary' && (
              <>
                {/* Chat Summary Overview Card */}
                <div className="rounded-xl p-4 bg-gradient-to-b from-[#DCFCE7]/60 to-[#DCFCE7]/25 border border-[#bbf7d0]/70 text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-white/90 border border-[#bbf7d0] flex items-center justify-center mx-auto text-[#16A34A] shadow-2xs">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#172033]">
                    Chat Summary
                  </h3>
                  <p className="text-xs text-[#64748B] leading-relaxed">
                    {summary.summary}
                  </p>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 border border-[#E5E7EB] text-[11px] font-medium text-[#64748B]">
                    <RefreshCw className="w-3 h-3 text-[#16A34A]" />
                    Generated just now
                  </div>
                </div>

                {/* Key Points Card */}
                <div className="rounded-xl p-3.5 bg-white border border-[#E5E7EB] space-y-2.5">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-[#DCFCE7] flex items-center justify-center text-[#16A34A]">
                      <MessageSquareText className="w-3.5 h-3.5" />
                    </div>
                    <h4 className="text-xs font-bold text-[#172033]">
                      Key Points
                    </h4>
                  </div>
                  <ul className="space-y-1.5">
                    {summary.keyPoints.map((point, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs text-[#172033] leading-relaxed"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] mt-1.5 shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Decisions Card */}
                {summary.decisions.length > 0 && (
                  <div className="rounded-xl p-3.5 bg-[#EFF6FF] border border-[#BFDBFE]/70 space-y-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                      <h4 className="text-xs font-bold text-[#172033]">
                        Decisions
                      </h4>
                    </div>
                    {summary.decisions.map((decision, idx) => (
                      <p
                        key={idx}
                        className="text-xs text-[#172033] leading-relaxed"
                      >
                        {decision}
                      </p>
                    ))}
                  </div>
                )}

                {/* Action Items Card */}
                <div className="rounded-xl p-3.5 bg-[#FFFBEB] border border-[#FDE68A]/80 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <Flag className="w-4 h-4 text-[#F59E0B]" />
                    <h4 className="text-xs font-bold text-[#172033]">
                      Action Items
                    </h4>
                  </div>
                  <div className="space-y-2">
                    {summary.actionItems.map((item) => (
                      <label
                        key={item.id}
                        className="flex items-start gap-2.5 cursor-pointer group"
                      >
                        <Checkbox
                          checked={item.completed}
                          onCheckedChange={() =>
                            onToggleActionItem(summary.id, item.id)
                          }
                          className="mt-0.5 data-[state=checked]:bg-[#16A34A] data-[state=checked]:border-[#16A34A]"
                        />
                        <span
                          className={cn(
                            'text-xs leading-relaxed transition-colors',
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
              </>
            )}

            {activeTab === 'key-points' && (
              <div className="space-y-3">
                <div className="rounded-xl p-4 bg-white border border-[#E5E7EB] space-y-3">
                  <h4 className="text-xs font-bold text-[#172033] uppercase tracking-wider">
                    Key Discussion Points
                  </h4>
                  <ul className="space-y-2.5">
                    {summary.keyPoints.map((point, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs text-[#172033] leading-relaxed"
                      >
                        <span className="w-2 h-2 rounded-full bg-[#16A34A] mt-1.5 shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {summary.decisions.length > 0 && (
                  <div className="rounded-xl p-4 bg-[#EFF6FF] border border-[#BFDBFE]/70 space-y-2">
                    <h4 className="text-xs font-bold text-[#172033] uppercase tracking-wider">
                      Confirmed Decisions
                    </h4>
                    {summary.decisions.map((d, idx) => (
                      <p key={idx} className="text-xs text-[#172033] leading-relaxed">
                        {d}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'action-items' && (
              <div className="rounded-xl p-4 bg-white border border-[#E5E7EB] space-y-3">
                <h4 className="text-xs font-bold text-[#172033] uppercase tracking-wider">
                  Tasks & Action Items
                </h4>
                <div className="space-y-2.5">
                  {summary.actionItems.map((item) => (
                    <label
                      key={item.id}
                      className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E5E7EB] cursor-pointer hover:border-[#16A34A]/40 transition-colors"
                    >
                      <Checkbox
                        checked={item.completed}
                        onCheckedChange={() =>
                          onToggleActionItem(summary.id, item.id)
                        }
                        className="mt-0.5 data-[state=checked]:bg-[#16A34A] data-[state=checked]:border-[#16A34A]"
                      />
                      <div className="flex-1 min-w-0">
                        <p
                          className={cn(
                            'text-xs font-medium',
                            item.completed
                              ? 'line-through text-[#64748B]'
                              : 'text-[#172033]'
                          )}
                        >
                          {item.title}
                        </p>
                        {item.assignedTo && (
                          <p className="text-[11px] text-[#64748B] mt-0.5">
                            Assigned to: {item.assignedTo}
                          </p>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <div className="p-3.5 border-t border-[#E5E7EB] bg-white space-y-2.5 shrink-0">
        {summary && (
          <div className="flex items-center justify-between text-[11px] text-[#64748B]">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Last updated: {summary.generatedAt}
            </span>
            <span>{summary.messageRange}</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRegenerate}
            disabled={showLoading}
            className="flex-1 border-[#E5E7EB] text-[#172033] hover:bg-[#F8FAFC]"
          >
            <RefreshCw
              className={cn('w-3.5 h-3.5 mr-1.5', showLoading && 'animate-spin')}
            />
            Regenerate
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => setConfirmShareOpen(true)}
            disabled={!summary || showLoading}
            className="flex-1 bg-[#16A34A] hover:bg-[#15803D] text-white"
          >
            <Share2 className="w-3.5 h-3.5 mr-1.5" />
            Share Summary
          </Button>
        </div>
      </div>

      {/* Share Confirmation Dialog */}
      <Dialog open={confirmShareOpen} onOpenChange={setConfirmShareOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Share AI Summary to {groupName}?</DialogTitle>
            <DialogDescription>
              This will post a summary card with key points and action items
              into the group conversation so all members can view it.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmShareOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleConfirmShare}
              className="bg-[#16A34A] hover:bg-[#15803D] text-white"
            >
              Share to Group
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
