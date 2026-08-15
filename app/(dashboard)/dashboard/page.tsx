'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Cake, Calendar, Users, Zap, Bell, CheckCircle, XCircle, AlertCircle, Clock, Plus, ChevronRight } from 'lucide-react';
import { DashboardStats, Birthday, ActivityItem } from '@/lib/types';
import { getRelativeBirthdayText, getUpcomingAge, formatBirthdayDisplay, isBirthdayToday, getDaysUntilBirthday } from '@/lib/birthdays/calculations';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/dashboard');
      if (!res.ok) throw new Error('Failed to fetch dashboard data');
      const json = await res.json();
      setData(json.data || json);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-gray-200 rounded-md w-1/4"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-32 bg-gray-200 rounded-2xl"></div>
          ))}
        </div>
        <div className="h-64 bg-gray-200 rounded-2xl"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-danger/10 text-danger rounded-2xl flex flex-col items-center justify-center space-y-4">
        <AlertCircle size={48} />
        <h2 className="text-xl font-semibold">Error Loading Dashboard</h2>
        <p>{error}</p>
        <button onClick={fetchDashboard} className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
          Try Again
        </button>
      </div>
    );
  }

  if (!data) return null;

  const todayBirthdays = data.todayBirthdays || [];
  const upcomingBirthdays = data.upcomingBirthdays || [];
  const recentActivity = data.recentActivity || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold text-gray-900">Welcome back!</h1>
        <Link 
          href="/birthdays/new" 
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors shadow-sm"
        >
          <Plus size={20} />
          Add Birthday
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-primary-50 p-6 rounded-2xl shadow-sm border border-primary-100 flex items-center gap-4">
          <div className="p-3 bg-primary-100 text-primary-600 rounded-xl">
            <Cake size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-primary-800">Today's Birthdays</p>
            <p className="text-2xl font-bold text-primary-900">{data.todayCount}</p>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-accent-50 text-accent-600 rounded-xl">
            <Calendar size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Next 30 Days</p>
            <p className="text-2xl font-bold text-gray-900">{data.next30DaysCount}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-warm-100 text-warm-700 rounded-xl">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Total Contacts</p>
            <p className="text-2xl font-bold text-gray-900">{data.totalBirthdays}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-success/10 text-success rounded-xl">
            <Zap size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Auto-Wishes</p>
            <p className="text-2xl font-bold text-gray-900">{data.autoWishesEnabled}</p>
          </div>
        </div>
      </div>

      {/* Today's Birthdays */}
      <div>
        <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center gap-2">
          <Cake size={20} className="text-primary-500" /> Today's Birthdays
        </h2>
        {todayBirthdays.length === 0 ? (
          <div className="bg-white border border-gray-100 p-8 rounded-2xl shadow-sm text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-50 mb-4">
              <Calendar className="text-gray-400" size={32} />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">No birthdays today!</h3>
            <p className="text-gray-500">Time to relax. Check your upcoming birthdays.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {todayBirthdays.map((b: Birthday) => (
              <div key={b.id} className="bg-gradient-to-br from-primary-50 to-white border border-primary-100 p-6 rounded-2xl shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{b.full_name}</h3>
                    <span className="inline-block px-2 py-1 bg-white rounded-md text-xs font-medium text-gray-600 border border-gray-200 mt-1">
                      {b.relationship}
                    </span>
                  </div>
                  {b.birth_year_known && (
                    <div className="text-center bg-primary-100 px-3 py-1 rounded-lg">
                      <span className="block text-sm font-bold text-primary-700">Turning</span>
                      <span className="block text-xl font-black text-primary-900">{getUpcomingAge(b.birth_date, b.birth_year_known)}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-primary-100">
                  <div className="text-sm text-gray-600">via {b.preferred_platform}</div>
                  <Link href={`/birthdays/${b.id}`} className="text-primary-600 hover:text-primary-800 text-sm font-medium flex items-center">
                    View <ChevronRight size={16} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upcoming Birthdays */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-semibold text-gray-800">Upcoming Birthdays</h2>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {upcomingBirthdays.length === 0 ? (
              <div className="p-8 text-center text-gray-500">No upcoming birthdays found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      <th className="px-6 py-4 font-medium text-sm text-gray-500">Name</th>
                      <th className="px-6 py-4 font-medium text-sm text-gray-500">Date</th>
                      <th className="px-6 py-4 font-medium text-sm text-gray-500">When</th>
                      <th className="px-6 py-4 font-medium text-sm text-gray-500">Age</th>
                      <th className="px-6 py-4 font-medium text-sm text-gray-500">Reminder</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {upcomingBirthdays.slice(0, 8).map((b: Birthday) => (
                      <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <Link href={`/birthdays/${b.id}`} className="font-medium text-gray-900 hover:text-primary-600">
                            {b.full_name}
                          </Link>
                        </td>
                        <td className="px-6 py-4 text-gray-600">{formatBirthdayDisplay(b.birth_date, b.birth_year_known)}</td>
                        <td className="px-6 py-4">
                          <span className="inline-block px-3 py-1 bg-accent-50 text-accent-700 rounded-full text-xs font-medium">
                            {getRelativeBirthdayText(getDaysUntilBirthday(b.birth_date))}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-600">
                          {b.birth_year_known ? (getUpcomingAge(b.birth_date, b.birth_year_known) ?? '-') : '-'}
                        </td>
                        <td className="px-6 py-4">
                          {b.reminder_mode === 'auto_send' ? (
                            <span className="inline-flex items-center text-xs text-success bg-success/10 px-2 py-1 rounded-md">
                              <Zap size={14} className="mr-1" /> Auto
                            </span>
                          ) : (
                            <span className="inline-flex items-center text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-md">
                              <Bell size={14} className="mr-1" /> Alert
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-800">Recent Activity</h2>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            {recentActivity.length === 0 ? (
              <p className="text-center text-gray-500 py-4">No recent activity.</p>
            ) : (
              <div className="space-y-6">
                {recentActivity.map((activity: ActivityItem) => (
                  <div key={activity.id} className="flex gap-4">
                    <div className="mt-1">
                      {activity.status === 'sent' && <CheckCircle className="text-success" size={20} />}
                      {activity.status === 'failed' && <XCircle className="text-danger" size={20} />}
                      {activity.status === 'skipped' && <AlertCircle className="text-warning" size={20} />}
                      {activity.status === 'pending' && <Clock className="text-gray-400" size={20} />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {(activity.job_type || activity.type) === 'auto_send' ? 'Message ' : 'Reminder '}
                        <span className="lowercase">{activity.status}</span>
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        To {activity.person_name || activity.contact_name || activity.birthday_name || 'Contact'} via {activity.provider}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(activity.timestamp || activity.created_at || Date.now()).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
