'use client';

import { useState, useEffect } from 'react';
import { Mail, MessageCircle, Bell, CheckCircle, XCircle, ArrowLeft, ExternalLink, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function IntegrationsPage() {
  const [status, setStatus] = useState({
    email: 'not_configured',
    browser: 'not_supported',
    whatsapp: 'not_configured'
  });
  const [loading, setLoading] = useState(true);
  const [requestingPermission, setRequestingPermission] = useState(false);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch('/api/integrations');
        if (res.ok) {
          const data = await res.json();
          setStatus(prev => ({ ...prev, ...data }));
        }
        
        // Check browser notification status locally
        if ('Notification' in window) {
          setStatus(prev => ({ 
            ...prev, 
            browser: Notification.permission === 'granted' ? 'enabled' : 
                     Notification.permission === 'denied' ? 'disabled' : 'not_configured' 
          }));
        }
      } catch (error) {
        console.error('Failed to fetch integrations', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStatus();
  }, []);

  const requestBrowserPermission = async () => {
    if (!('Notification' in window)) return;
    setRequestingPermission(true);
    try {
      const permission = await Notification.requestPermission();
      setStatus(prev => ({ 
        ...prev, 
        browser: permission === 'granted' ? 'enabled' : 'disabled' 
      }));
    } finally {
      setRequestingPermission(false);
    }
  };

  const StatusBadge = ({ state }: { state: string }) => {
    if (state === 'connected' || state === 'enabled') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-success-100 text-success-800 dark:bg-success-900/30 dark:text-success-400">
          <CheckCircle className="w-3 h-3 mr-1" /> Active
        </span>
      );
    }
    if (state === 'disabled' || state === 'denied') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-danger-100 text-danger-800 dark:bg-danger-900/30 dark:text-danger-400">
          <XCircle className="w-3 h-3 mr-1" /> Disabled
        </span>
      );
    }
    if (state === 'requires_approval') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-warning-100 text-warning-800 dark:bg-warning-900/30 dark:text-warning-400">
          <AlertCircle className="w-3 h-3 mr-1" /> Action Required
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300">
        Not Configured
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full space-y-6 max-w-4xl mx-auto w-full pb-10">
      <div className="flex items-center mb-2">
        <Link href="/settings" className="p-2 mr-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Integrations</h1>
      </div>

      <p className="text-slate-600 dark:text-slate-400 mb-6">
        Connect WishMate to external services to automatically send birthday wishes and receive reminders.
      </p>

      <div className="grid grid-cols-1 gap-6">
        {/* Email Integration */}
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 flex flex-col md:flex-row md:items-start gap-6">
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl flex-shrink-0 flex items-center justify-center">
            <Mail className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
              <h2 className="text-lg font-semibold">Email Delivery (Resend)</h2>
              <StatusBadge state={status.email} />
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
              Send automatic birthday emails directly to your contacts. Requires setting up an API key from Resend.
            </p>
            {status.email !== 'connected' ? (
              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg text-sm border border-slate-100 dark:border-slate-800">
                <p className="font-medium mb-1">Setup Instructions:</p>
                <ol className="list-decimal list-inside space-y-1 text-slate-600 dark:text-slate-400">
                  <li>Create an account at <a href="https://resend.com" target="_blank" rel="noreferrer" className="text-primary-600 hover:underline inline-flex items-center">resend.com <ExternalLink className="w-3 h-3 ml-1"/></a></li>
                  <li>Generate an API key</li>
                  <li>Add it to your environment variables as <code className="bg-slate-200 dark:bg-slate-700 px-1 rounded">RESEND_API_KEY</code></li>
                </ol>
              </div>
            ) : (
              <button className="text-sm font-medium text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                Configure Settings
              </button>
            )}
          </div>
        </div>

        {/* WhatsApp Integration */}
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 flex flex-col md:flex-row md:items-start gap-6">
          <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-xl flex-shrink-0 flex items-center justify-center">
            <MessageCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <div className="flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
              <h2 className="text-lg font-semibold">WhatsApp Cloud API</h2>
              <StatusBadge state={status.whatsapp} />
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
              Send personalized birthday wishes directly via WhatsApp. Note: Meta requires pre-approved message templates for business initiated conversations.
            </p>
            {status.whatsapp !== 'connected' ? (
              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg text-sm border border-slate-100 dark:border-slate-800">
                <p className="font-medium mb-1 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1 text-warning-500" />
                  Important Requirements
                </p>
                <p className="text-slate-600 dark:text-slate-400 mb-2">
                  To send automated messages, you need a verified Meta Business account and approved WhatsApp templates matching your WishMate templates.
                </p>
                <a href="#" className="text-primary-600 hover:underline text-sm inline-flex items-center">
                  View full setup guide <ExternalLink className="w-3 h-3 ml-1" />
                </a>
              </div>
            ) : (
              <div className="flex gap-3">
                <button className="text-sm font-medium text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                  Sync Templates
                </button>
                <button className="text-sm font-medium text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                  Settings
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Browser Notifications */}
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 flex flex-col md:flex-row md:items-start gap-6">
          <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-xl flex-shrink-0 flex items-center justify-center">
            <Bell className="w-8 h-8 text-primary-600 dark:text-primary-400" />
          </div>
          <div className="flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
              <h2 className="text-lg font-semibold">Browser Push Notifications</h2>
              <StatusBadge state={status.browser} />
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
              Receive instant alerts in your browser when a birthday is approaching or when automated messages are sent.
            </p>
            
            {status.browser === 'not_supported' ? (
              <p className="text-sm text-danger-600 dark:text-danger-400">Your browser does not support push notifications.</p>
            ) : status.browser === 'not_configured' ? (
              <button 
                onClick={requestBrowserPermission}
                disabled={requestingPermission}
                className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-70"
              >
                {requestingPermission ? 'Requesting...' : 'Enable Notifications'}
              </button>
            ) : status.browser === 'denied' ? (
              <p className="text-sm text-warning-600 dark:text-warning-500">
                Notifications are blocked. Please enable them in your browser settings to use this feature.
              </p>
            ) : (
              <button 
                className="text-sm font-medium text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                onClick={() => alert('To disable, please change the permission in your browser settings.')}
              >
                Manage in Browser
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
