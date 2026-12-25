import type { AISummary } from '@/types';

export const mockSummaries: AISummary[] = [
  {
    id: 'summary-study-group',
    groupId: 'conv-study-group',
    groupName: 'Study Group',
    messageRange: 'Last 100 messages',
    messageCount: 100,
    summary:
      "Here's a quick summary of the last 100 messages in this group.",
    keyPoints: [
      'Notes for Week 3 have been updated.',
      'Practice questions are added.',
      'A group call is planned for tomorrow at 6 PM.',
    ],
    decisions: [
      'The group agreed to have a call at 6 PM tomorrow.',
    ],
    actionItems: [
      {
        id: 'ai-1',
        title: 'Go through the shared notes',
        assignedTo: 'Everyone',
        completed: true,
        createdAt: '2026-12-04T10:24:00Z',
      },
      {
        id: 'ai-2',
        title: 'Solve practice questions',
        assignedTo: 'Arjun Mehta',
        completed: false,
        createdAt: '2026-12-04T10:24:00Z',
      },
      {
        id: 'ai-3',
        title: 'Join the call at 6 PM',
        assignedTo: 'Everyone',
        completed: false,
        createdAt: '2026-12-04T10:24:00Z',
      },
    ],
    generatedAt: '10:24 AM',
  },
  {
    id: 'summary-design-team',
    groupId: 'conv-design-team',
    groupName: 'Design Team',
    messageRange: 'Last 50 messages',
    messageCount: 50,
    summary:
      "Here's a quick summary of the last 50 messages in Design Team.",
    keyPoints: [
      'Figma component audit for Q4 was shared.',
      'Usability testing on AI Summary achieved 92% task completion.',
      'Design tokens specification PDF was uploaded.',
    ],
    decisions: [
      'Adopt the new #16A34A green accent palette across all messaging surfaces.',
    ],
    actionItems: [
      {
        id: 'ai-dt-1',
        title: 'Review Design_Tokens_Spec.pdf',
        assignedTo: 'Sarah Johnson',
        completed: true,
        createdAt: '2026-12-03T16:45:00Z',
      },
      {
        id: 'ai-dt-2',
        title: 'Finalize mobile AI Summary drawer spacing',
        assignedTo: 'Alex Carter',
        completed: false,
        createdAt: '2026-12-03T16:45:00Z',
      },
    ],
    generatedAt: 'Yesterday, 4:45 PM',
  },
  {
    id: 'summary-react-devs',
    groupId: 'conv-react-devs',
    groupName: 'React Devs',
    messageRange: 'Last 40 messages',
    messageCount: 40,
    summary:
      "Here's a quick summary of the last 40 messages in React Devs.",
    keyPoints: [
      'Team upgraded to Next.js 16 with Turbopack.',
      'Build times improved significantly.',
      'Strict TypeScript checks will run in CI.',
    ],
    decisions: [
      'Enforce `tsc --noEmit` and ESLint before merging PRs.',
    ],
    actionItems: [
      {
        id: 'ai-rd-1',
        title: 'Push latest App Router changes',
        assignedTo: 'Arjun Mehta',
        completed: false,
        createdAt: '2026-12-01T14:15:00Z',
      },
    ],
    generatedAt: 'Mon, 2:15 PM',
  },
];
