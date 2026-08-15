'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, Edit, Trash2, Calendar, Phone, Mail, 
  Clock, Zap, MessageSquare, AlertCircle, CheckCircle, XCircle 
} from 'lucide-react';
import { Birthday, ActivityItem } from '@/lib/types';
import { getRelativeBirthdayText, getUpcomingAge, formatBirthdayDisplay, getDaysUntilBirthday } from '@/lib/birthdays/calculations';

// Assuming API returns Birthday with an optional recent_activity array
type BirthdayWithActivity = Birthday & { recent_activity?: ActivityItem[] };

export default function BirthdayDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  
  const [birthday, setBirthday] = useState<BirthdayWithActivity | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    
    const fetchBirthday = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/birthdays/${id}`);
        if (res.status === 404) {
          setError('404');
          return;
        }
        if (!res.ok) throw new Error('Failed to fetch birthday details');
        const data = await res.json();
        setBirthday(data.data || data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchBirthday();
  }, [id]);

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      const res = await fetch(`/api/birthdays/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to delete birthday');
      router.push('/birthdays');
      router.refresh();
    } catch (err: any) {
      alert(err.message || 'Failed to delete');
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error === '404' || !birthday) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Birthday Not Found</h2>
        <p className="text-gray-500 mb-6">The birthday record you're looking for doesn't exist or has been deleted.</p>
        <Link href="/birthdays" className="px-4 py-2 bg-primary-600 text-white rounded-xl font-medium">
          Back to Birthdays
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/birthdays" className="p-2 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{birthday.full_name}</h1>
              {birthday.relationship && (
                <span className="px-2.5 py-0.5 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold uppercase tracking-wide">
                  {birthday.relationship}
                </span>
              )}
              <span className={`w-2.5 h-2.5 rounded-full ${birthday.is_active ? 'bg-success' : 'bg-gray-300'}`} title={birthday.is_active ? 'Active' : 'Inactive'}></span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link href={`/birthdays/${id}/edit`} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors shadow-sm">
            <Edit size={16} /> Edit
          </Link>
          <button onClick={() => setShowDeleteModal(true)} className="flex items-center gap-2 px-4 py-2 bg-danger/10 text-danger rounded-xl font-medium hover:bg-danger/20 transition-colors">
            <Trash2 size={16} /> Delete
          </button>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Key Info */}
          <div className="bg-gradient-to-br from-primary-50 to-white p-6 rounded-2xl shadow-sm border border-primary-100 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center shrink-0">
                <Calendar size={32} />
              </div>
              <div>
                <p className="text-sm font-semibold text-primary-800 tracking-wide uppercase">Birthday</p>
                <p className="text-2xl font-bold text-gray-900">{formatBirthdayDisplay(birthday.birth_date, birthday.birth_year_known)}</p>
                <p className="text-primary-600 font-medium">{getRelativeBirthdayText(getDaysUntilBirthday(birthday.birth_date))}</p>
              </div>
            </div>
            
            {birthday.birth_year_known && (
              <div className="text-center px-8 py-4 bg-white rounded-xl shadow-sm border border-primary-50">
                <span className="block text-sm font-bold text-gray-500 uppercase tracking-wider">Turning</span>
                <span className="block text-4xl font-black text-primary-600">{getUpcomingAge(birthday.birth_date, birthday.birth_year_known)}</span>
              </div>
            )}
          </div>

          {/* Contact & Message */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <Phone size={18} className="text-gray-400" /> Contact Info
              </h3>
              <div className="space-y-3">
                {birthday.email ? (
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="text-gray-900 font-medium">{birthday.email}</p>
                  </div>
                ) : null}
                {birthday.phone ? (
                  <div>
                    <p className="text-sm text-gray-500">Phone</p>
                    <p className="text-gray-900 font-medium">{birthday.phone}</p>
                  </div>
                ) : null}
                <div>
                  <p className="text-sm text-gray-500">Preferred Platform</p>
                  <p className="text-gray-900 font-medium capitalize">{birthday.preferred_platform}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <MessageSquare size={18} className="text-gray-400" /> Message
              </h3>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="text-gray-700 whitespace-pre-wrap italic">
                  "{birthday.custom_message || 'Happy Birthday! Wishing you all the best on your special day.'}"
                </p>
              </div>
            </div>
          </div>

          {/* Notes */}
          {birthday.notes && (
            <div className="bg-warm-50 p-6 rounded-2xl shadow-sm border border-warm-100">
              <h3 className="text-lg font-semibold text-warm-900 mb-2">Private Notes</h3>
              <p className="text-warm-800 whitespace-pre-wrap">{birthday.notes}</p>
            </div>
          )}
        </div>

        {/* Sidebar Column */}
        <div className="space-y-6">
          
          {/* Reminder Settings */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-5">
            <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">Settings</h3>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-gray-700 font-medium">
                <Clock size={18} className="text-primary-500" /> Reminder
              </div>
              <span className="px-2.5 py-1 bg-gray-100 rounded-md text-xs font-bold text-gray-700">
                {birthday.reminder_days_before} days before
              </span>
            </div>
            
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Time</span>
              <span className="font-medium text-gray-900">{birthday.reminder_time}</span>
            </div>
            
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Timezone</span>
              <span className="font-medium text-gray-900">{birthday.timezone}</span>
            </div>

            <div className={`mt-4 p-4 rounded-xl flex flex-col gap-2 ${birthday.auto_send_enabled ? 'bg-success/10 border border-success/20' : 'bg-gray-50 border border-gray-200'}`}>
              <div className="flex items-center gap-2">
                <Zap size={18} className={birthday.auto_send_enabled ? 'text-success' : 'text-gray-400'} />
                <span className={`font-bold ${birthday.auto_send_enabled ? 'text-success' : 'text-gray-600'}`}>
                  Auto-Send {birthday.auto_send_enabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>
              <p className="text-xs text-gray-500">
                {birthday.auto_send_enabled 
                  ? 'Messages will be sent automatically on their birthday.'
                  : 'You will only receive a reminder to send a wish manually.'}
              </p>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2 mb-4">Delivery History</h3>
            
            {!birthday.recent_activity || birthday.recent_activity.length === 0 ? (
              <p className="text-sm text-gray-500 italic text-center py-4">No recent activity.</p>
            ) : (
              <div className="space-y-4">
                {birthday.recent_activity.map(activity => (
                  <div key={activity.id} className="flex gap-3">
                    <div className="mt-0.5">
                      {activity.status === 'sent' && <CheckCircle className="text-success" size={16} />}
                      {activity.status === 'failed' && <XCircle className="text-danger" size={16} />}
                      {activity.status === 'skipped' && <AlertCircle className="text-warning" size={16} />}
                      {activity.status === 'pending' && <Clock className="text-gray-400" size={16} />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {(activity.job_type || activity.type) === 'auto_send' ? 'Message ' : 'Reminder '}
                        <span className="lowercase">{activity.status}</span>
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(activity.timestamp || activity.created_at || Date.now()).toLocaleDateString()} via {activity.provider}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Birthday?</h3>
            <p className="text-gray-500 mb-6">Are you sure you want to remove <strong>{birthday.full_name}</strong>? This action cannot be undone.</p>
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setShowDeleteModal(false)}
                disabled={isDeleting}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors font-medium disabled:opacity-50"
              >
                Cancel
              </button>
              <button 
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-4 py-2 bg-danger text-white rounded-xl hover:bg-red-600 transition-colors font-medium disabled:opacity-70 flex items-center gap-2"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
