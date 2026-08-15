'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';
import { RELATIONSHIP_OPTIONS, PLATFORM_OPTIONS } from '@/lib/types';
import { birthdaySchema, BirthdayFormData } from '@/lib/validation/schemas';
import { z } from 'zod';

export default function NewBirthdayPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  
  const [formData, setFormData] = useState<Partial<BirthdayFormData>>({
    full_name: '',
    birth_date: '',
    birth_year_known: true,
    relationship: 'friend',
    email: '',
    phone: '',
    preferred_platform: 'manual',
    reminder_mode: 'reminder_only',
    reminder_days_before: 0,
    reminder_time: '09:00',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    auto_send_enabled: false,
    custom_message: '',
    notes: '',
    is_active: true,
  });

  const [consentChecked, setConsentChecked] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else if (type === 'number') {
      setFormData(prev => ({ ...prev, [name]: parseInt(value) || 0 }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    
    // Clear error for this field
    if (fieldErrors[name]) {
      setFieldErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    if (formData.auto_send_enabled && !consentChecked) {
      setError('You must confirm authorization to use auto-send.');
      return;
    }

    try {
      // Format date if needed, ensure valid for schema
      const dataToValidate = { ...formData };
      
      const validatedData = birthdaySchema.parse(dataToValidate);
      
      setLoading(true);
      const res = await fetch('/api/birthdays', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validatedData),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to save birthday');
      }

      router.push('/birthdays');
      router.refresh();
      
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        const errors: Record<string, string> = {};
        err.issues.forEach((e: z.ZodIssue) => {
          if (e.path[0]) errors[e.path[0].toString()] = e.message;
        });
        setFieldErrors(errors);
        setError('Please check the form for errors.');
      } else {
        setError(err.message || 'An unexpected error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="flex items-center gap-4">
        <Link href="/birthdays" className="p-2 bg-white rounded-full shadow-sm hover:bg-gray-50 text-gray-500">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">Add New Birthday</h1>
      </div>

      {error && (
        <div className="p-4 bg-danger/10 text-danger rounded-xl flex items-center gap-2">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Basic Info */}
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 space-y-6">
          <h2 className="text-xl font-semibold text-gray-800 border-b border-gray-100 pb-2">Basic Info</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Full Name *</label>
              <input 
                type="text" 
                name="full_name" 
                value={formData.full_name} 
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 ${fieldErrors.full_name ? 'border-danger' : 'border-gray-300'}`}
                placeholder="e.g. Jane Doe"
              />
              {fieldErrors.full_name && <p className="text-xs text-danger">{fieldErrors.full_name}</p>}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Birthday *</label>
              <input 
                type="date" 
                name="birth_date" 
                value={formData.birth_date} 
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 ${fieldErrors.birth_date ? 'border-danger' : 'border-gray-300'}`}
              />
              {fieldErrors.birth_date && <p className="text-xs text-danger">{fieldErrors.birth_date}</p>}
            </div>

            <div className="flex items-center space-x-3 bg-gray-50 p-4 rounded-xl">
              <input 
                type="checkbox" 
                id="birth_year_known"
                name="birth_year_known" 
                checked={formData.birth_year_known} 
                onChange={handleChange}
                className="w-5 h-5 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
              />
              <label htmlFor="birth_year_known" className="text-sm font-medium text-gray-700">I know the exact birth year</label>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Relationship</label>
              <select 
                name="relationship" 
                value={formData.relationship ?? ''} 
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
              >
                {RELATIONSHIP_OPTIONS?.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 space-y-6">
          <h2 className="text-xl font-semibold text-gray-800 border-b border-gray-100 pb-2">Contact Details</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <input 
                type="email" 
                name="email" 
                value={formData.email ?? ''} 
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 ${fieldErrors.email ? 'border-danger' : 'border-gray-300'}`}
                placeholder="jane@example.com"
              />
              {fieldErrors.email && <p className="text-xs text-danger">{fieldErrors.email}</p>}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Phone</label>
              <input 
                type="tel" 
                name="phone" 
                value={formData.phone ?? ''} 
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="+1234567890"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Preferred Platform</label>
              <select 
                name="preferred_platform" 
                value={formData.preferred_platform} 
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
              >
                {PLATFORM_OPTIONS?.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Settings */}
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 space-y-6">
          <h2 className="text-xl font-semibold text-gray-800 border-b border-gray-100 pb-2">Reminder Settings</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Mode</label>
              <select 
                name="reminder_mode" 
                value={formData.reminder_mode} 
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
              >
                <option value="reminder_only">Reminder Only</option>
                <option value="auto_send">Auto Send</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Days Before ({formData.reminder_days_before})</label>
              <input 
                type="range" 
                name="reminder_days_before" 
                min="0" max="30" 
                value={formData.reminder_days_before} 
                onChange={handleChange}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600 mt-3"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Reminder Time</label>
              <input 
                type="time" 
                name="reminder_time" 
                value={formData.reminder_time} 
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Timezone</label>
              <select 
                name="timezone" 
                value={formData.timezone} 
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
              >
                <option value="UTC">UTC</option>
                <option value="America/New_York">Eastern Time (US)</option>
                <option value="America/Chicago">Central Time (US)</option>
                <option value="America/Denver">Mountain Time (US)</option>
                <option value="America/Los_Angeles">Pacific Time (US)</option>
                <option value="Europe/London">London</option>
                <option value="Asia/Tokyo">Tokyo</option>
                <option value="Asia/Kolkata">India (IST)</option>
              </select>
            </div>
            
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-3 bg-primary-50 p-4 rounded-xl border border-primary-100">
                <input 
                  type="checkbox" 
                  id="auto_send_enabled"
                  name="auto_send_enabled" 
                  checked={formData.auto_send_enabled} 
                  onChange={handleChange}
                  className="w-5 h-5 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                />
                <div>
                  <label htmlFor="auto_send_enabled" className="text-sm font-bold text-primary-900 block">Enable Auto-Send</label>
                  <span className="text-xs text-primary-700">Automatically send wishes on their birthday based on the chosen platform.</span>
                </div>
              </div>
              
              {formData.auto_send_enabled && (
                <div className="mt-4 p-4 bg-warning/10 border border-warning/20 rounded-xl flex items-start gap-3">
                  <input 
                    type="checkbox" 
                    id="consent"
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-1 w-4 h-4 text-warning rounded border-warning focus:ring-warning"
                  />
                  <label htmlFor="consent" className="text-sm text-warning-900 font-medium">
                    I confirm that I am authorized to contact this recipient through the selected platform and understand that provider rules may apply.
                  </label>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Message and Notes */}
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 space-y-6">
          <h2 className="text-xl font-semibold text-gray-800 border-b border-gray-100 pb-2">Message & Notes</h2>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Custom Birthday Message</label>
              <textarea 
                name="custom_message" 
                value={formData.custom_message ?? ''} 
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                placeholder="Happy Birthday! Wishing you all the best..."
              ></textarea>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Private Notes</label>
              <textarea 
                name="notes" 
                value={formData.notes ?? ''} 
                onChange={handleChange}
                rows={2}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                placeholder="Gift ideas, favorite colors..."
              ></textarea>
            </div>
            
            <div className="flex items-center space-x-3 py-2">
              <input 
                type="checkbox" 
                id="is_active"
                name="is_active" 
                checked={formData.is_active} 
                onChange={handleChange}
                className="w-5 h-5 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
              />
              <label htmlFor="is_active" className="text-sm font-medium text-gray-700">Active Profile</label>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-4 pb-12">
          <Link href="/birthdays" className="px-6 py-3 text-gray-600 font-medium hover:bg-gray-100 rounded-xl transition-colors">
            Cancel
          </Link>
          <button 
            type="submit" 
            disabled={loading}
            className="flex items-center gap-2 px-8 py-3 bg-primary-600 text-white font-bold rounded-xl hover:bg-primary-700 transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? 'Saving...' : <><Save size={20} /> Save Birthday</>}
          </button>
        </div>
      </form>
    </div>
  );
}
