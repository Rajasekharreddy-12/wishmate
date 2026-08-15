'use client';

import { useState, useEffect } from 'react';
import { Activity, Bell, Mail, Smartphone, AlertCircle, CheckCircle, Clock, Search, Filter } from 'lucide-react';
import type { ActivityItem } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';

export default function ActivityPage() {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchActivities = async (pageNum: number, statusFilter: string, reset: boolean = false) => {
    try {
      const statusParam = statusFilter !== 'all' ? `&status=${statusFilter}` : '';
      const res = await fetch(`/api/activity?page=${pageNum}&limit=20${statusParam}`);
      if (res.ok) {
        const data = await res.json();
        if (reset) {
          setActivities(data.items || []);
        } else {
          setActivities(prev => [...prev, ...(data.items || [])]);
        }
        setHasMore(data.hasMore);
      }
    } catch (error) {
      console.error('Failed to fetch activity', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchActivities(1, filter, true);
    setPage(1);
  }, [filter]);

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchActivities(nextPage, filter, false);
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'sent': return <CheckCircle className="w-5 h-5 text-success-500" />;
      case 'failed': return <AlertCircle className="w-5 h-5 text-danger-500" />;
      case 'pending': return <Clock className="w-5 h-5 text-slate-400" />;
      case 'skipped': return <AlertCircle className="w-5 h-5 text-warning-500" />;
      default: return <Activity className="w-5 h-5 text-primary-500" />;
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch(status) {
      case 'sent': return 'bg-success-100 text-success-800 dark:bg-success-900/30 dark:text-success-400';
      case 'failed': return 'bg-danger-100 text-danger-800 dark:bg-danger-900/30 dark:text-danger-400';
      case 'pending': return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300';
      case 'skipped': return 'bg-warning-100 text-warning-800 dark:bg-warning-900/30 dark:text-warning-400';
      default: return 'bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-400';
    }
  };

  const getProviderIcon = (provider: string) => {
    if (provider.toLowerCase().includes('email')) return <Mail className="w-4 h-4 mr-1" />;
    if (provider.toLowerCase().includes('whatsapp') || provider.toLowerCase().includes('sms')) return <Smartphone className="w-4 h-4 mr-1" />;
    return <Bell className="w-4 h-4 mr-1" />;
  };

  return (
    <div className="flex flex-col h-full space-y-6 max-w-5xl mx-auto w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center">
          <Activity className="w-6 h-6 mr-2 text-primary-600" />
          Activity Log
        </h1>
        
        <div className="flex items-center space-x-2 bg-white dark:bg-slate-900 rounded-lg p-1 shadow-sm border border-slate-200 dark:border-slate-800">
          <Filter className="w-4 h-4 text-slate-400 ml-2" />
          <select 
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-transparent border-none text-sm focus:ring-0 py-1.5 pl-2 pr-8 text-slate-700 dark:text-slate-300"
          >
            <option value="all">All Activity</option>
            <option value="sent">Sent Successfully</option>
            <option value="failed">Failed</option>
            <option value="pending">Pending</option>
            <option value="skipped">Skipped</option>
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        {loading && page === 1 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="p-4 flex items-center space-x-4 animate-pulse">
                <div className="w-10 h-10 bg-slate-200 dark:bg-slate-800 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/4"></div>
                  <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
                </div>
                <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-16"></div>
              </div>
            ))}
          </div>
        ) : activities.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <Activity className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-800 dark:text-slate-200 mb-1">No activity found</h3>
            <p className="text-slate-500">
              {filter === 'all' 
                ? "You don't have any logged activities yet." 
                : `No activities found with status: ${filter}`}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {activities.map((item) => (
              <div key={item.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <div className="flex-shrink-0 mt-1 sm:mt-0">
                  {getStatusIcon(item.status)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline gap-2 mb-1">
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {(item.job_type || item.type) === 'reminder' ? 'Reminder for' : 'Auto-message to'} {item.person_name || item.birthday_name || item.contact_name || 'Contact'}
                    </span>
                    <span className="text-xs text-slate-500 flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      {(item.timestamp || item.created_at) ? formatDistanceToNow(new Date((item.timestamp || item.created_at)!), { addSuffix: true }) : 'Recently'}
                    </span>
                  </div>
                  
                  <div className="flex items-center text-sm text-slate-600 dark:text-slate-400 mt-1">
                    <span className="flex items-center mr-3 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-xs">
                      {getProviderIcon(item.provider)}
                      {item.provider}
                    </span>
                    {item.status === 'failed' && item.error_message && (
                      <span className="text-danger-600 dark:text-danger-400 truncate max-w-md">
                        {item.error_message}
                      </span>
                    )}
                    {(item.retry_count ?? 0) > 0 && (
                      <span className="text-warning-600 dark:text-warning-400 text-xs ml-2">
                        (Retried {item.retry_count}x)
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex-shrink-0 self-start sm:self-auto">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusBadgeClass(item.status)}`}>
                    {item.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {hasMore && activities.length > 0 && (
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 text-center">
            <button 
              onClick={loadMore}
              disabled={loading}
              className="text-sm font-medium text-primary-600 hover:text-primary-700 disabled:opacity-50"
            >
              {loading ? 'Loading...' : 'Load More Activity'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
