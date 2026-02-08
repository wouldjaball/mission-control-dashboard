// Activity Logger Service for Mission Control Dashboard
// This service will eventually integrate with OpenClaw to log real activities

import { Activity, ScheduledTask } from '@/types';

export class ActivityLogger {
  private static instance: ActivityLogger;
  private activities: Activity[] = [];
  private scheduledTasks: ScheduledTask[] = [];

  private constructor() {}

  public static getInstance(): ActivityLogger {
    if (!ActivityLogger.instance) {
      ActivityLogger.instance = new ActivityLogger();
    }
    return ActivityLogger.instance;
  }

  // Log a new activity
  public logActivity(
    type: Activity['type'],
    title: string,
    description: string,
    status: Activity['status'] = 'completed',
    metadata?: Record<string, any>
  ): Activity {
    const activity: Activity = {
      id: `activity-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      type,
      title,
      description,
      status,
      metadata
    };

    this.activities.unshift(activity); // Add to beginning for latest first
    this.persistActivities();
    return activity;
  }

  // Update activity status
  public updateActivityStatus(id: string, status: Activity['status']): boolean {
    const index = this.activities.findIndex(a => a.id === id);
    if (index !== -1) {
      this.activities[index].status = status;
      this.persistActivities();
      return true;
    }
    return false;
  }

  // Get all activities
  public getActivities(): Activity[] {
    return [...this.activities];
  }

  // Get activities by type
  public getActivitiesByType(type: Activity['type']): Activity[] {
    return this.activities.filter(a => a.type === type);
  }

  // Get recent activities (last N)
  public getRecentActivities(count: number = 10): Activity[] {
    return this.activities.slice(0, count);
  }

  // Add scheduled task
  public addScheduledTask(
    title: string,
    description: string,
    scheduledAt: Date,
    type: ScheduledTask['type'] = 'cron',
    cronExpression?: string
  ): ScheduledTask {
    const task: ScheduledTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title,
      description,
      scheduledAt,
      type,
      status: 'pending',
      cronExpression
    };

    this.scheduledTasks.push(task);
    this.persistTasks();
    return task;
  }

  // Update task status
  public updateTaskStatus(id: string, status: ScheduledTask['status']): boolean {
    const index = this.scheduledTasks.findIndex(t => t.id === id);
    if (index !== -1) {
      this.scheduledTasks[index].status = status;
      this.persistTasks();
      return true;
    }
    return false;
  }

  // Get scheduled tasks
  public getScheduledTasks(): ScheduledTask[] {
    return [...this.scheduledTasks];
  }

  // Get upcoming tasks
  public getUpcomingTasks(days: number = 7): ScheduledTask[] {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);
    
    return this.scheduledTasks
      .filter(task => 
        task.scheduledAt > new Date() && 
        task.scheduledAt <= futureDate &&
        task.status === 'pending'
      )
      .sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime());
  }

  // Persistence methods (localStorage for now, will integrate with Convex later)
  private persistActivities(): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('mcd-activities', JSON.stringify(this.activities));
    }
  }

  private persistTasks(): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('mcd-tasks', JSON.stringify(this.scheduledTasks));
    }
  }

  // Load from localStorage
  public loadPersistedData(): void {
    if (typeof window !== 'undefined') {
      try {
        const activitiesData = localStorage.getItem('mcd-activities');
        if (activitiesData) {
          this.activities = JSON.parse(activitiesData).map((a: any) => ({
            ...a,
            timestamp: new Date(a.timestamp)
          }));
        }

        const tasksData = localStorage.getItem('mcd-tasks');
        if (tasksData) {
          this.scheduledTasks = JSON.parse(tasksData).map((t: any) => ({
            ...t,
            scheduledAt: new Date(t.scheduledAt)
          }));
        }
      } catch (error) {
        console.error('Error loading persisted data:', error);
      }
    }
  }

  // Search functionality
  public searchActivities(query: string): Activity[] {
    const lowerQuery = query.toLowerCase();
    return this.activities.filter(activity => 
      activity.title.toLowerCase().includes(lowerQuery) ||
      activity.description.toLowerCase().includes(lowerQuery)
    );
  }

  public searchTasks(query: string): ScheduledTask[] {
    const lowerQuery = query.toLowerCase();
    return this.scheduledTasks.filter(task => 
      task.title.toLowerCase().includes(lowerQuery) ||
      task.description.toLowerCase().includes(lowerQuery)
    );
  }

  // Analytics methods
  public getActivityStats() {
    const total = this.activities.length;
    const completed = this.activities.filter(a => a.status === 'completed').length;
    const failed = this.activities.filter(a => a.status === 'failed').length;
    const inProgress = this.activities.filter(a => a.status === 'in_progress').length;
    
    const byType = this.activities.reduce((acc, activity) => {
      acc[activity.type] = (acc[activity.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const last24h = this.activities.filter(a => 
      a.timestamp > new Date(Date.now() - 24 * 60 * 60 * 1000)
    ).length;

    return {
      total,
      completed,
      failed,
      inProgress,
      byType,
      last24h
    };
  }
}

// Convenience functions for easy import
export const activityLogger = ActivityLogger.getInstance();

// Helper functions to log common OpenClaw activities
export const logOpenClawActivity = {
  fileOperation: (operation: string, filename: string, status: Activity['status'] = 'completed') =>
    activityLogger.logActivity(
      'file_operation',
      `${operation}: ${filename}`,
      `Performed ${operation.toLowerCase()} on ${filename}`,
      status,
      { operation, filename }
    ),

  communication: (platform: string, action: string, details?: string) =>
    activityLogger.logActivity(
      'communication',
      `${platform}: ${action}`,
      details || `${action} on ${platform}`,
      'completed',
      { platform, action }
    ),

  taskExecution: (taskName: string, description: string, status: Activity['status'] = 'completed') =>
    activityLogger.logActivity(
      'task',
      taskName,
      description,
      status,
      { executedAt: new Date() }
    ),

  systemAction: (action: string, details: string, metadata?: Record<string, any>) =>
    activityLogger.logActivity(
      'system',
      action,
      details,
      'completed',
      metadata
    )
};