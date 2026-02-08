'use client';

import { useState, useEffect } from 'react';
import { ScheduledTask } from '@/types';

interface CalendarViewProps {
  scheduledTasks: ScheduledTask[];
}

const CalendarView: React.FC<CalendarViewProps> = ({ scheduledTasks }) => {
  const [currentWeek, setCurrentWeek] = useState<Date>(new Date());
  const [weekTasks, setWeekTasks] = useState<{ [key: string]: ScheduledTask[] }>({});

  const getWeekDays = (date: Date) => {
    const week = [];
    const startOfWeek = new Date(date);
    startOfWeek.setDate(date.getDate() - date.getDay()); // Start from Sunday

    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      week.push(day);
    }
    return week;
  };

  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const formatDayHeader = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    }).format(date);
  };

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(date);
  };

  const getTaskTypeColor = (type: ScheduledTask['type']) => {
    switch (type) {
      case 'cron': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'reminder': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'recurring': return 'bg-green-100 text-green-800 border-green-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusIcon = (status: ScheduledTask['status']) => {
    switch (status) {
      case 'pending': return '⏳';
      case 'running': return '⚡';
      case 'completed': return '✅';
      case 'failed': return '❌';
      default: return '⏳';
    }
  };

  useEffect(() => {
    const weekDays = getWeekDays(currentWeek);
    const tasksByDay: { [key: string]: ScheduledTask[] } = {};

    weekDays.forEach(day => {
      const dayKey = formatDate(day);
      tasksByDay[dayKey] = scheduledTasks.filter(task => {
        const taskDate = formatDate(new Date(task.scheduledAt));
        return taskDate === dayKey;
      }).sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
    });

    setWeekTasks(tasksByDay);
  }, [currentWeek, scheduledTasks]);

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newWeek = new Date(currentWeek);
    newWeek.setDate(currentWeek.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentWeek(newWeek);
  };

  const weekDays = getWeekDays(currentWeek);

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Weekly Schedule</h2>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigateWeek('prev')}
            className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded text-sm transition-colors"
          >
            ← Prev
          </button>
          <span className="text-sm font-medium text-gray-700">
            {formatDayHeader(weekDays[0])} - {formatDayHeader(weekDays[6])}
          </span>
          <button
            onClick={() => navigateWeek('next')}
            className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded text-sm transition-colors"
          >
            Next →
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {weekDays.map((day, index) => {
          const dayKey = formatDate(day);
          const dayTasks = weekTasks[dayKey] || [];
          const isToday = formatDate(new Date()) === dayKey;

          return (
            <div key={index} className={`border rounded-lg p-3 min-h-32 ${isToday ? 'bg-blue-50 border-blue-300' : 'border-gray-200'}`}>
              <div className={`text-sm font-medium mb-2 ${isToday ? 'text-blue-800' : 'text-gray-700'}`}>
                {formatDayHeader(day)}
              </div>
              
              <div className="space-y-2">
                {dayTasks.length === 0 ? (
                  <div className="text-xs text-gray-400">No tasks</div>
                ) : (
                  dayTasks.map((task) => (
                    <div
                      key={task.id}
                      className={`p-2 rounded border text-xs ${getTaskTypeColor(task.type)}`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium truncate">{task.title}</span>
                        <span className="text-xs">{getStatusIcon(task.status)}</span>
                      </div>
                      <div className="text-xs opacity-80">
                        {formatTime(new Date(task.scheduledAt))}
                      </div>
                      {task.cronExpression && (
                        <div className="text-xs opacity-60 mt-1">
                          {task.cronExpression}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex justify-center">
        <div className="flex items-center space-x-4 text-xs text-gray-600">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-blue-100 border border-blue-300 rounded"></div>
            <span>Cron Jobs</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-yellow-100 border border-yellow-300 rounded"></div>
            <span>Reminders</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-green-100 border border-green-300 rounded"></div>
            <span>Recurring</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarView;