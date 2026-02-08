'use client';

import { useState, useEffect, useCallback } from 'react';
import { SearchResult, Activity, ScheduledTask } from '@/types';

interface GlobalSearchProps {
  activities: Activity[];
  scheduledTasks: ScheduledTask[];
  workspaceFiles?: string[];
  memoryFiles?: string[];
}

const GlobalSearch: React.FC<GlobalSearchProps> = ({ 
  activities, 
  scheduledTasks, 
  workspaceFiles = [], 
  memoryFiles = [] 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedType, setSelectedType] = useState<'all' | 'activity' | 'memory' | 'file' | 'task'>('all');

  const searchInText = (text: string, term: string): number => {
    const lowerText = text.toLowerCase();
    const lowerTerm = term.toLowerCase();
    
    if (lowerText.includes(lowerTerm)) {
      const index = lowerText.indexOf(lowerTerm);
      // Simple relevance scoring based on position and exact matches
      let score = 1;
      if (index === 0) score += 0.5; // Bonus for starting with search term
      if (lowerText === lowerTerm) score += 1; // Bonus for exact match
      if (lowerText.split(' ').includes(lowerTerm)) score += 0.3; // Bonus for whole word match
      return score;
    }
    return 0;
  };

  const performSearch = useCallback(async (term: string) => {
    if (!term.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    const results: SearchResult[] = [];

    // Search in activities
    if (selectedType === 'all' || selectedType === 'activity') {
      activities.forEach(activity => {
        const titleScore = searchInText(activity.title, term);
        const descScore = searchInText(activity.description, term);
        const relevance = Math.max(titleScore, descScore * 0.8);
        
        if (relevance > 0) {
          results.push({
            id: `activity-${activity.id}`,
            type: 'activity',
            title: activity.title,
            content: activity.description,
            timestamp: activity.timestamp,
            relevance
          });
        }
      });
    }

    // Search in scheduled tasks
    if (selectedType === 'all' || selectedType === 'task') {
      scheduledTasks.forEach(task => {
        const titleScore = searchInText(task.title, term);
        const descScore = searchInText(task.description, term);
        const relevance = Math.max(titleScore, descScore * 0.8);
        
        if (relevance > 0) {
          results.push({
            id: `task-${task.id}`,
            type: 'task',
            title: task.title,
            content: task.description,
            timestamp: task.scheduledAt,
            relevance
          });
        }
      });
    }

    // Search in workspace files (mock implementation)
    if (selectedType === 'all' || selectedType === 'file') {
      workspaceFiles.forEach((file, index) => {
        const relevance = searchInText(file, term);
        if (relevance > 0) {
          results.push({
            id: `file-${index}`,
            type: 'file',
            title: file.split('/').pop() || file,
            content: file,
            path: file,
            relevance
          });
        }
      });
    }

    // Search in memory files (mock implementation)
    if (selectedType === 'all' || selectedType === 'memory') {
      memoryFiles.forEach((file, index) => {
        const relevance = searchInText(file, term);
        if (relevance > 0) {
          results.push({
            id: `memory-${index}`,
            type: 'memory',
            title: file.split('/').pop() || file,
            content: file,
            path: file,
            relevance
          });
        }
      });
    }

    // Sort by relevance
    results.sort((a, b) => b.relevance - a.relevance);
    
    setSearchResults(results);
    setIsSearching(false);
  }, [activities, scheduledTasks, workspaceFiles, memoryFiles, selectedType]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      performSearch(searchTerm);
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchTerm, performSearch]);

  const getResultIcon = (type: SearchResult['type']) => {
    switch (type) {
      case 'activity': return '⚡';
      case 'memory': return '🧠';
      case 'file': return '📁';
      case 'task': return '📋';
      default: return '🔍';
    }
  };

  const getResultTypeColor = (type: SearchResult['type']) => {
    switch (type) {
      case 'activity': return 'bg-blue-100 text-blue-800';
      case 'memory': return 'bg-purple-100 text-purple-800';
      case 'file': return 'bg-green-100 text-green-800';
      case 'task': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTimestamp = (timestamp?: Date) => {
    if (!timestamp) return '';
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(timestamp));
  };

  const highlightSearchTerm = (text: string, term: string) => {
    if (!term.trim()) return text;
    
    const regex = new RegExp(`(${term})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) => 
      regex.test(part) ? 
        <mark key={index} className="bg-yellow-200 px-1 rounded">{part}</mark> : 
        part
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Global Search</h2>
        
        <div className="flex space-x-4 mb-4">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search activities, tasks, memories, files..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Types</option>
            <option value="activity">Activities</option>
            <option value="task">Tasks</option>
            <option value="memory">Memory</option>
            <option value="file">Files</option>
          </select>
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {isSearching ? (
          <div className="text-center py-8 text-gray-500">
            <div className="animate-pulse">Searching...</div>
          </div>
        ) : searchTerm && searchResults.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No results found for "{searchTerm}"</p>
          </div>
        ) : searchResults.length === 0 && !searchTerm ? (
          <div className="text-center py-8 text-gray-500">
            <p>Start typing to search through your workspace</p>
          </div>
        ) : (
          <div className="space-y-3">
            {searchResults.map((result) => (
              <div key={result.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer">
                <div className="flex items-start space-x-3">
                  <div className="text-xl">{getResultIcon(result.type)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-medium text-gray-900 truncate">
                        {highlightSearchTerm(result.title, searchTerm)}
                      </h3>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getResultTypeColor(result.type)}`}>
                          {result.type}
                        </span>
                        {result.timestamp && (
                          <span className="text-xs text-gray-500">
                            {formatTimestamp(result.timestamp)}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {highlightSearchTerm(result.content, searchTerm)}
                    </p>
                    {result.path && (
                      <p className="text-xs text-gray-400 mt-1">{result.path}</p>
                    )}
                    <div className="text-xs text-gray-400 mt-1">
                      Relevance: {(result.relevance * 100).toFixed(0)}%
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {searchResults.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            Found {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} for "{searchTerm}"
          </p>
        </div>
      )}
    </div>
  );
};

export default GlobalSearch;