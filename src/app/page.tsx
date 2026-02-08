'use client';

import { useState, useEffect } from 'react';
import ActivityFeed from '@/components/ActivityFeed';
import CalendarView from '@/components/CalendarView';
import GlobalSearch from '@/components/GlobalSearch';
import { Activity, ScheduledTask } from '@/types';

// Sample data for testing
const sampleActivities: Activity[] = [
  {
    id: '1',
    timestamp: new Date('2026-02-08T06:30:00Z'),
    type: 'task',
    title: 'Created Vestige Industry Pulse Report',
    description: 'Generated comprehensive industry report covering panic buttons, body cameras, and fleet telematics',
    status: 'completed',
    metadata: { reportLength: '4074 bytes', topics: 6 }
  },
  {
    id: '2',
    timestamp: new Date('2026-02-08T06:32:00Z'),
    type: 'action',
    title: 'Set up Weekly Pulse Report Automation',
    description: 'Configured cron job for weekly industry pulse reports every Monday at 9 AM PST',
    status: 'completed',
    metadata: { cronExpression: '0 9 * * 1', timezone: 'America/Los_Angeles' }
  },
  {
    id: '3',
    timestamp: new Date('2026-02-08T08:22:00Z'),
    type: 'file_operation',
    title: 'Mission Control Dashboard Project Created',
    description: 'Initialized NextJS 14 project with TypeScript and Tailwind CSS',
    status: 'completed',
    metadata: { framework: 'NextJS 14', dependencies: 357 }
  },
  {
    id: '4',
    timestamp: new Date('2026-02-08T08:25:00Z'),
    type: 'communication',
    title: 'Status Update Sent',
    description: 'Sent Telegram message about Mission Control Dashboard progress',
    status: 'completed',
    metadata: { channel: 'telegram', messageId: '558' }
  },
  {
    id: '5',
    timestamp: new Date('2026-02-08T07:15:00Z'),
    type: 'system',
    title: 'Morning Summary Generated',
    description: 'Created daily summary in memory/2026-02-07.md file',
    status: 'completed',
    metadata: { fileSize: '518 bytes' }
  }
];

const sampleScheduledTasks: ScheduledTask[] = [
  {
    id: '1',
    title: 'Weekly Vestige Industry Pulse Report',
    description: 'Generate and send weekly industry trends report for Vestige',
    scheduledAt: new Date('2026-02-10T17:00:00Z'), // Monday 9 AM PST
    type: 'cron',
    status: 'pending',
    cronExpression: '0 9 * * 1'
  },
  {
    id: '2',
    title: 'Heartbeat Check',
    description: 'Regular system heartbeat and task monitoring',
    scheduledAt: new Date('2026-02-08T16:47:00Z'),
    type: 'recurring',
    status: 'pending',
    cronExpression: '*/30 * * * *'
  },
  {
    id: '3',
    title: 'Mac Studio Refurb Monitor',
    description: 'Check Apple refurbished Mac Studio availability',
    scheduledAt: new Date('2026-02-08T18:19:00Z'),
    type: 'cron',
    status: 'pending',
    cronExpression: '*/2 * * * *'
  },
  {
    id: '4',
    title: 'N8N Article Testing Reminder',
    description: 'Follow up on N8N workflow system for automated article writing',
    scheduledAt: new Date('2026-02-08T18:00:00Z'),
    type: 'reminder',
    status: 'pending'
  }
];

const sampleWorkspaceFiles = [
  '/Users/sunnyjohnson/.openclaw/workspace/TOOLS.md',
  '/Users/sunnyjohnson/.openclaw/workspace/SOUL.md',
  '/Users/sunnyjohnson/.openclaw/workspace/USER.md',
  '/Users/sunnyjohnson/.openclaw/workspace/HEARTBEAT.md',
  '/Users/sunnyjohnson/.openclaw/workspace/vestige-industry-pulse-report.md',
  '/Users/sunnyjohnson/.openclaw/workspace/mission-control-dashboard/src/components/ActivityFeed.tsx'
];

const sampleMemoryFiles = [
  '/Users/sunnyjohnson/.openclaw/workspace/MEMORY.md',
  '/Users/sunnyjohnson/.openclaw/workspace/memory/2026-02-07.md',
  '/Users/sunnyjohnson/.openclaw/workspace/memory/2026-02-06.md'
];

export default function Dashboard() {
  const [activities, setActivities] = useState<Activity[]>(sampleActivities);
  const [scheduledTasks, setScheduledTasks] = useState<ScheduledTask[]>(sampleScheduledTasks);
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(new Intl.DateTimeFormat('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        timeZoneName: 'short'
      }).format(new Date()));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  // Function to log new activities (for future use)
  const logActivity = (activity: Omit<Activity, 'id' | 'timestamp'>) => {
    const newActivity: Activity = {
      ...activity,
      id: Date.now().toString(),
      timestamp: new Date()
    };
    setActivities(prev => [newActivity, ...prev]);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Mission Control Dashboard</h1>
              <p className="text-sm text-gray-600 mt-1">AI Assistant Activity & Task Management</p>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium text-gray-900">Sunny AI Assistant</div>
              <div className="text-xs text-gray-600">{currentTime}</div>
              <div className="text-xs text-green-600 flex items-center justify-end mt-1">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
                Online & Active
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="text-2xl font-bold text-blue-600">{activities.length}</div>
              <div className="ml-3">
                <div className="text-sm font-medium text-gray-900">Total Activities</div>
                <div className="text-xs text-gray-600">All time</div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="text-2xl font-bold text-green-600">
                {activities.filter(a => a.status === 'completed').length}
              </div>
              <div className="ml-3">
                <div className="text-sm font-medium text-gray-900">Completed</div>
                <div className="text-xs text-gray-600">Tasks & actions</div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="text-2xl font-bold text-orange-600">{scheduledTasks.length}</div>
              <div className="ml-3">
                <div className="text-sm font-medium text-gray-900">Scheduled Tasks</div>
                <div className="text-xs text-gray-600">Upcoming</div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="text-2xl font-bold text-purple-600">
                {activities.filter(a => a.timestamp > new Date(Date.now() - 24 * 60 * 60 * 1000)).length}
              </div>
              <div className="ml-3">
                <div className="text-sm font-medium text-gray-900">Last 24h</div>
                <div className="text-xs text-gray-600">Recent activity</div>
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Activity Feed */}
          <div className="xl:col-span-1">
            <ActivityFeed activities={activities} />
          </div>

          {/* Global Search */}
          <div className="xl:col-span-1">
            <GlobalSearch 
              activities={activities}
              scheduledTasks={scheduledTasks}
              workspaceFiles={sampleWorkspaceFiles}
              memoryFiles={sampleMemoryFiles}
            />
          </div>

          {/* Calendar View - Full Width */}
          <div className="xl:col-span-2">
            <CalendarView scheduledTasks={scheduledTasks} />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-sm text-gray-500">
            Mission Control Dashboard v1.0 • Built with NextJS 14 & TypeScript
          </div>
        </div>
      </footer>
    </div>
  );
}