// Types for Mission Control Dashboard

export interface Activity {
  id: string;
  timestamp: Date;
  type: 'task' | 'action' | 'file_operation' | 'communication' | 'system';
  title: string;
  description: string;
  status: 'completed' | 'in_progress' | 'failed';
  metadata?: Record<string, any>;
}

export interface ScheduledTask {
  id: string;
  title: string;
  description: string;
  scheduledAt: Date;
  type: 'cron' | 'reminder' | 'recurring';
  status: 'pending' | 'running' | 'completed' | 'failed';
  cronExpression?: string;
}

export interface SearchResult {
  id: string;
  type: 'activity' | 'memory' | 'file' | 'task';
  title: string;
  content: string;
  path?: string;
  timestamp?: Date;
  relevance: number;
}

export interface DashboardData {
  activities: Activity[];
  scheduledTasks: ScheduledTask[];
  searchResults: SearchResult[];
}