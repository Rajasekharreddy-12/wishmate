'use client';

import { useState, useEffect } from 'react';
import { Settings, User, Clock, Bell, Download, Trash2, ExternalLink, Shield } from 'lucide-react';
import Link from 'next/link';

export default function SettingsPage() {
  const [profile, setProfile] = useState({
    display_name: '',
    timezone: 'UTC',
    default_reminder_time: '09:00',
    default_reminder_days_before: 1,
    leap_day_preference: 'feb28',
    email_notifications: true,
    browser_notifications: false
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/settings');
        if (res.ok) {
          const data = await res.json();
          if (data.profile) {
            setProfile(data.profile);
          }
        }
      } catch (error) {
        console.error('Failed to fetch settings', error);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setToast(null);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      });
      
      if (res.ok) {
        setToast({ message: 'Settings saved successfully', type: 'success' });
      } else {
        setToast({ message: 'Failed to save settings', type: 'error' });
      }
    } catch (error) {
      setToast({ message: 'An error occurred', type: 'error' });
    } finally {
      setSaving(false);
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handleExport = () => {
    window.location.href = '/api/settings/export';
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmation !== 'DELETE MY ACCOUNT') return;
    setDeleting(true);
    try {
      const res = await fetch('/api/settings/delete-account', { method: 'POST' });
      if (res.ok) {
        window.location.href = '/login';
      } else {
        setToast({ message: 'Failed to delete account', type: 'error' });
        setDeleting(false);
        setShowDeleteModal(false);
      }
    } catch (error) {
      setToast({ message: 'An error occurred', type: 'error' });
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full space-y-8 max-w-4xl mx-auto w-full pb-10">
      <div className="flex items-center">
        <Settings className="w-8 h-8 mr-3 text-primary-600" />
        <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Settings</h1>
      </div>

      {toast && (
        <div className={`p-4 rounded-lg flex items-center transition-all ${toast.type === 'success' ? 'bg-success-50 text-success-800 border border-success-200' : 'bg-danger-50 text-danger-800 border border-danger-200'}`}>
          <div className="flex-1">{toast.message}</div>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8">
        {/* Profile Section */}
        <section className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center">
            <User className="w-5 h-5 mr-2 text-slate-500" />
            <h2 className="text-lg font-semibold">Profile Settings</h2>
          </div>
          <div className="p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium mb-1">Display Name</label>
              <input 
                type="text" 
                value={profile.display_name}
                onChange={e => setProfile({...profile, display_name: e.target.value})}
                className="w-full max-w-md rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2"
              />
            </div>
          </div>
        </section>

        {/* Preferences Section */}
        <section className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center">
            <Clock className="w-5 h-5 mr-2 text-slate-500" />
            <h2 className="text-lg font-semibold">Reminders & Preferences</h2>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">Timezone</label>
              <select 
                value={profile.timezone}
                onChange={e => setProfile({...profile, timezone: e.target.value})}
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2"
              >
                <option value="UTC">UTC</option>
                <option value="America/New_York">Eastern Time (US)</option>
                <option value="America/Chicago">Central Time (US)</option>
                <option value="America/Denver">Mountain Time (US)</option>
                <option value="America/Los_Angeles">Pacific Time (US)</option>
                <option value="Europe/London">London (GMT/BST)</option>
                <option value="Europe/Paris">Central Europe (CET)</option>
                <option value="Asia/Tokyo">Tokyo (JST)</option>
                <option value="Asia/Kolkata">India (IST)</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Default Reminder Time</label>
              <input 
                type="time" 
                value={profile.default_reminder_time}
                onChange={e => setProfile({...profile, default_reminder_time: e.target.value})}
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Default Days Before to Remind</label>
              <input 
                type="number" 
                min="0"
                max="30"
                value={profile.default_reminder_days_before}
                onChange={e => setProfile({...profile, default_reminder_days_before: parseInt(e.target.value)})}
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2"
              />
              <p className="text-xs text-slate-500 mt-1">0 means on the day of the birthday.</p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Leap Year Birthday Preference</label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input 
                    type="radio" 
                    name="leap_day"
                    value="feb28"
                    checked={profile.leap_day_preference === 'feb28'}
                    onChange={e => setProfile({...profile, leap_day_preference: e.target.value})}
                    className="text-primary-600 focus:ring-primary-600"
                  />
                  <span className="ml-2 text-sm">Celebrate on Feb 28th</span>
                </label>
                <label className="flex items-center">
                  <input 
                    type="radio" 
                    name="leap_day"
                    value="mar01"
                    checked={profile.leap_day_preference === 'mar01'}
                    onChange={e => setProfile({...profile, leap_day_preference: e.target.value})}
                    className="text-primary-600 focus:ring-primary-600"
                  />
                  <span className="ml-2 text-sm">Celebrate on Mar 1st</span>
                </label>
              </div>
            </div>
          </div>
        </section>

        {/* Notifications */}
        <section className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center">
            <Bell className="w-5 h-5 mr-2 text-slate-500" />
            <h2 className="text-lg font-semibold">Notifications</h2>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Email Notifications</h3>
                <p className="text-sm text-slate-500">Receive reminders and digests via email.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={profile.email_notifications}
                  onChange={e => setProfile({...profile, email_notifications: e.target.checked})}
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-primary-600"></div>
              </label>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Browser Notifications</h3>
                <p className="text-sm text-slate-500">Receive push notifications in your browser.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer"
                  checked={profile.browser_notifications}
                  onChange={e => setProfile({...profile, browser_notifications: e.target.checked})}
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-primary-600"></div>
              </label>
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button 
            type="submit" 
            disabled={saving}
            className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors disabled:opacity-70"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>

      {/* Integrations Link */}
      <section className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        <Link href="/settings/integrations" className="block p-6 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="bg-accent-100 dark:bg-accent-900/30 p-3 rounded-lg mr-4">
                <ExternalLink className="w-6 h-6 text-accent-600 dark:text-accent-400" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">Integrations</h2>
                <p className="text-sm text-slate-500 mt-1">Configure Email, WhatsApp, and SMS delivery services.</p>
              </div>
            </div>
            <ExternalLink className="w-5 h-5 text-slate-400" />
          </div>
        </Link>
      </section>

      {/* Danger Zone */}
      <section className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-danger-200 dark:border-danger-900/30 overflow-hidden">
        <div className="px-6 py-4 border-b border-danger-100 dark:border-danger-900/20 bg-danger-50/30 dark:bg-danger-900/10 flex items-center">
          <Shield className="w-5 h-5 mr-2 text-danger-500" />
          <h2 className="text-lg font-semibold text-danger-700 dark:text-danger-400">Data & Privacy</h2>
        </div>
        <div className="p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="font-medium">Export Data</h3>
              <p className="text-sm text-slate-500 mt-1">Download all your data as a JSON file.</p>
            </div>
            <button 
              onClick={handleExport}
              className="flex items-center justify-center px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Download className="w-4 h-4 mr-2" /> Export JSON
            </button>
          </div>
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-medium text-danger-600 dark:text-danger-400">Delete Account</h3>
              <p className="text-sm text-slate-500 mt-1">Permanently delete your account and all data.</p>
            </div>
            <button 
              onClick={() => setShowDeleteModal(true)}
              className="flex items-center justify-center px-4 py-2 bg-danger-100 text-danger-700 dark:bg-danger-900/30 dark:text-danger-400 rounded-lg text-sm font-medium hover:bg-danger-200 dark:hover:bg-danger-900/50 transition-colors"
            >
              <Trash2 className="w-4 h-4 mr-2" /> Delete Account
            </button>
          </div>
        </div>
      </section>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Delete Account</h3>
            <p className="text-slate-500 mb-4 text-sm">
              This action is <span className="font-bold text-danger-600">permanent and cannot be undone</span>. All your saved birthdays, templates, and activity history will be deleted immediately.
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">
                Type <span className="font-bold select-all">DELETE MY ACCOUNT</span> to confirm
              </label>
              <input 
                type="text" 
                value={deleteConfirmation}
                onChange={(e) => setDeleteConfirmation(e.target.value)}
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                placeholder="DELETE MY ACCOUNT"
              />
            </div>
            <div className="flex space-x-3 justify-end">
              <button 
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteConfirmation('');
                }}
                className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button 
                onClick={handleDeleteAccount}
                disabled={deleteConfirmation !== 'DELETE MY ACCOUNT' || deleting}
                className="px-4 py-2 bg-danger-600 text-white rounded-lg text-sm font-medium hover:bg-danger-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {deleting ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
