export interface ActionItem {
  id: string;
  title: string;
  assignedTo?: string;
  completed: boolean;
  createdAt: string;
}

export interface AISummary {
  id: string;
  groupId: string;
  groupName: string;
  messageRange: string;
  messageCount: number;
  summary: string;
  keyPoints: string[];
  decisions: string[];
  actionItems: ActionItem[];
  generatedAt: string;
}
