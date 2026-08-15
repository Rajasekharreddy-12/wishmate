'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Search, Plus, MoreVertical, Edit, Trash2, Eye, 
  ChevronDown, Filter, AlertCircle 
} from 'lucide-react';
import { Birthday, RELATIONSHIP_OPTIONS, MONTH_NAMES } from '@/lib/types';
import { getRelativeBirthdayText, getUpcomingAge, formatBirthdayDisplay, getDaysUntilBirthday } from '@/lib/birthdays/calculations';

export default function BirthdaysPage() {
  const [birthdays, setBirthdays] = useState<Birthday[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters and Sort
  const [search, setSearch] = useState('');
  const [relationshipFilter, setRelationshipFilter] = useState('');
  const [monthFilter, setMonthFilter] = useState('');
  const [reminderFilter, setReminderFilter] = useState('');
  const [sortBy, setSortBy] = useState<'next_birthday' | 'name'>('next_birthday');
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  // Delete State
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const fetchBirthdays = async () => {
    try {
      setLoading(true);
      setError(null);
      // We pass params, though API might ignore them if not implemented
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (relationshipFilter) params.append('relationship', relationshipFilter);
      if (monthFilter) params.append('month', monthFilter);
      if (reminderFilter) params.append('reminder_mode', reminderFilter);
      if (sortBy) params.append('sort', sortBy);
      
      const res = await fetch(`/api/birthdays?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch birthdays');
      const data = await res.json();
      // Assume data is an array or { data: [] }
      setBirthdays(Array.isArray(data) ? data : data.data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBirthdays();
  }, [search, relationshipFilter, monthFilter, reminderFilter, sortBy]);

  const handleDeleteClick = (id: string) => {
    setDeletingId(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!deletingId) return;
    try {
      const res = await fetch(`/api/birthdays/${deletingId}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete birthday');
      setBirthdays(prev => prev.filter(b => b.id !== deletingId));
      setShowDeleteModal(false);
      setDeletingId(null);
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Client-side pagination
  const totalPages = Math.ceil(birthdays.length / itemsPerPage);
  const paginatedData = birthdays.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold text-gray-900">Birthdays</h1>
        <Link 
          href="/birthdays/new" 
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors shadow-sm"
        >
          <Plus size={20} />
          Add Birthday
        </Link>
      </div>

      {/* Filters and Search */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Search by name..."
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <div className="flex flex-wrap gap-2">
            <select 
              value={relationshipFilter} 
              onChange={e => setRelationshipFilter(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Relationships</option>
              {RELATIONSHIP_OPTIONS?.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            
            <select 
              value={monthFilter} 
              onChange={e => setMonthFilter(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Months</option>
              {MONTH_NAMES?.map((month, idx) => (
                <option key={idx} value={String(idx + 1)}>{month}</option>
              ))}
            </select>

            <select 
              value={reminderFilter} 
              onChange={e => setReminderFilter(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Modes</option>
              <option value="reminder_only">Reminder Only</option>
              <option value="auto_send">Auto Send</option>
            </select>

            <select 
              value={sortBy} 
              onChange={e => setSortBy(e.target.value as any)}
              className="px-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 font-medium"
            >
              <option value="next_birthday">Sort: Next Birthday</option>
              <option value="name">Sort: Name (A-Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Content */}
      {error && (
        <div className="p-4 bg-danger/10 text-danger rounded-xl flex items-center gap-2">
          <AlertCircle size={20} /> {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1,2,3,4,5].map(i => (
            <div key={i} className="h-20 bg-gray-200 rounded-2xl"></div>
          ))}
        </div>
      ) : birthdays.length === 0 ? (
        <div className="bg-white border border-gray-100 p-12 rounded-2xl shadow-sm text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-50 mb-4">
            <Search className="text-gray-400" size={32} />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No birthdays found</h3>
          <p className="text-gray-500 mb-6">Try adjusting your filters or add a new birthday.</p>
          <Link 
            href="/birthdays/new" 
            className="inline-flex items-center gap-2 px-6 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors shadow-sm"
          >
            <Plus size={20} />
            Add Birthday
          </Link>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-4 font-medium text-sm text-gray-500">Name</th>
                  <th className="px-6 py-4 font-medium text-sm text-gray-500">Birthday</th>
                  <th className="px-6 py-4 font-medium text-sm text-gray-500">Days Until</th>
                  <th className="px-6 py-4 font-medium text-sm text-gray-500">Age</th>
                  <th className="px-6 py-4 font-medium text-sm text-gray-500">Relationship</th>
                  <th className="px-6 py-4 font-medium text-sm text-gray-500">Platform</th>
                  <th className="px-6 py-4 font-medium text-sm text-gray-500">Status</th>
                  <th className="px-6 py-4 font-medium text-sm text-gray-500 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginatedData.map(b => (
                  <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">{b.full_name}</td>
                    <td className="px-6 py-4 text-gray-600">{formatBirthdayDisplay(b.birth_date, b.birth_year_known)}</td>
                    <td className="px-6 py-4 text-primary-600 font-medium">{getRelativeBirthdayText(getDaysUntilBirthday(b.birth_date))}</td>
                    <td className="px-6 py-4 text-gray-600">{b.birth_year_known ? (getUpcomingAge(b.birth_date, b.birth_year_known) ?? '-') : '-'}</td>
                    <td className="px-6 py-4">
                      <span className="inline-block px-2 py-1 bg-gray-100 rounded-md text-xs font-medium text-gray-600">
                        {b.relationship}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-600 capitalize">{b.preferred_platform}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-block w-2.5 h-2.5 rounded-full ${b.is_active ? 'bg-success' : 'bg-gray-300'}`} title={b.is_active ? 'Active' : 'Inactive'}></span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/birthdays/${b.id}`} className="p-2 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-primary-50 transition-colors">
                          <Eye size={18} />
                        </Link>
                        <Link href={`/birthdays/${b.id}/edit`} className="p-2 text-gray-400 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors">
                          <Edit size={18} />
                        </Link>
                        <button onClick={() => handleDeleteClick(b.id)} className="p-2 text-gray-400 hover:text-danger rounded-lg hover:bg-danger/10 transition-colors">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-4">
            {paginatedData.map(b => (
              <div key={b.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 relative">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-bold text-gray-900">{b.full_name}</h3>
                  <div className="flex gap-1">
                    <Link href={`/birthdays/${b.id}/edit`} className="p-1.5 text-gray-400 hover:text-gray-900 rounded-md">
                      <Edit size={16} />
                    </Link>
                    <button onClick={() => handleDeleteClick(b.id)} className="p-1.5 text-gray-400 hover:text-danger rounded-md">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                
                <div className="text-sm text-gray-600 mb-3">{formatBirthdayDisplay(b.birth_date, b.birth_year_known)}</div>
                
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="px-2 py-1 bg-primary-50 text-primary-700 rounded-md text-xs font-medium">
                    {getRelativeBirthdayText(getDaysUntilBirthday(b.birth_date))}
                  </span>
                  <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-md text-xs font-medium">
                    {b.relationship}
                  </span>
                  {b.birth_year_known && (
                    <span className="px-2 py-1 bg-accent-50 text-accent-700 rounded-md text-xs font-medium">
                      Age {getUpcomingAge(b.birth_date, b.birth_year_known)}
                    </span>
                  )}
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-gray-50">
                  <span className="text-xs text-gray-500 capitalize">{b.preferred_platform}</span>
                  <Link href={`/birthdays/${b.id}`} className="text-primary-600 text-sm font-medium">
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8">
              <button 
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                className="px-4 py-2 border border-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Previous
              </button>
              <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
              <button 
                disabled={page === totalPages}
                onClick={() => setPage(p => p + 1)}
                className="px-4 py-2 border border-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Birthday?</h3>
            <p className="text-gray-500 mb-6">Are you sure you want to remove this birthday? This action cannot be undone.</p>
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => { setShowDeleteModal(false); setDeletingId(null); }}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors font-medium"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete}
                className="px-4 py-2 bg-danger text-white rounded-xl hover:bg-red-600 transition-colors font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
