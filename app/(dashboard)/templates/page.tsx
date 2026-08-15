'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, MessageSquare, Check, X, AlertCircle } from 'lucide-react';
import type { MessageTemplate } from '@/lib/types';
import { RELATIONSHIP_OPTIONS } from '@/lib/types';
import { renderTemplate } from '@/lib/templates/render';
import { templateSchema } from '@/lib/validation/schemas';
import { z } from 'zod';

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<MessageTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<MessageTemplate | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    content: '',
    relationship: '',
    is_default: false
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/templates');
      if (res.ok) {
        const data = await res.json();
        setTemplates(data.templates || []);
      }
    } catch (error) {
      console.error('Failed to fetch templates', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenForm = (template: MessageTemplate | null = null) => {
    setErrors({});
    if (template) {
      setEditingTemplate(template);
      setFormData({
        name: template.name,
        content: template.content,
        relationship: template.relationship || '',
        is_default: template.is_default
      });
    } else {
      setEditingTemplate(null);
      setFormData({
        name: '',
        content: '',
        relationship: '',
        is_default: false
      });
    }
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingTemplate(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const validated = templateSchema.parse(formData);
      setErrors({});
      
      const url = editingTemplate ? `/api/templates/${editingTemplate.id}` : '/api/templates';
      const method = editingTemplate ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validated)
      });
      
      if (res.ok) {
        handleCloseForm();
        fetchTemplates();
      } else {
        const errData = await res.json();
        setErrors({ submit: errData.error || 'Failed to save template' });
      }
    } catch (err) {
      if (err instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        err.issues.forEach((e: z.ZodIssue) => {
          if (e.path[0]) newErrors[e.path[0] as string] = e.message;
        });
        setErrors(newErrors);
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this template?')) return;
    try {
      const res = await fetch(`/api/templates/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setTemplates(templates.filter(t => t.id !== id));
      }
    } catch (error) {
      console.error('Failed to delete', error);
    }
  };

  // Sample data for preview
  const sampleData = { name: 'Alex', age: '30', relationship: 'Friend' };
  const previewContent = formData.content ? renderTemplate(formData.content, sampleData) : 'Preview will appear here...';

  return (
    <div className="flex flex-col h-full space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center">
          <MessageSquare className="w-6 h-6 mr-2 text-primary-600" />
          Message Templates
        </h1>
        <button 
          onClick={() => handleOpenForm()}
          className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg flex items-center text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Template
        </button>
      </div>

      {isFormOpen && (
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-md border border-slate-200 dark:border-slate-800 p-6 mb-6">
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-4 mb-4">
            <h2 className="text-lg font-semibold">{editingTemplate ? 'Edit Template' : 'Create New Template'}</h2>
            <button onClick={handleCloseForm} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            {errors.submit && (
              <div className="bg-danger-50 text-danger-600 p-3 rounded-md text-sm flex items-start">
                <AlertCircle className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                {errors.submit}
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium mb-1">Template Name</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2"
                  placeholder="e.g. Formal Colleague"
                />
                {errors.name && <p className="text-danger-500 text-xs mt-1">{errors.name}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Target Relationship (Optional)</label>
                <select 
                  value={formData.relationship}
                  onChange={e => setFormData({...formData, relationship: e.target.value})}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2"
                >
                  <option value="">Any Relationship</option>
                  {RELATIONSHIP_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-end mb-1">
                <label className="block text-sm font-medium">Message Content</label>
                <span className="text-xs text-slate-500">Available tags: {'{{name}}'}, {'{{age}}'}, {'{{relationship}}'}</span>
              </div>
              <textarea 
                value={formData.content}
                onChange={e => setFormData({...formData, content: e.target.value})}
                rows={4}
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2"
                placeholder="Happy {{age}}th birthday, {{name}}! Wishing you all the best."
              ></textarea>
              {errors.content && <p className="text-danger-500 text-xs mt-1">{errors.content}</p>}
            </div>

            <div className="flex items-center mt-4">
              <input 
                type="checkbox" 
                id="is_default"
                checked={formData.is_default}
                onChange={e => setFormData({...formData, is_default: e.target.checked})}
                className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-600"
              />
              <label htmlFor="is_default" className="ml-2 block text-sm text-slate-700 dark:text-slate-300">
                Set as default template for this relationship category
              </label>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg border border-slate-200 dark:border-slate-700 mt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Live Preview (For Alex, 30, Friend)</h3>
              <p className="text-sm italic text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{previewContent}</p>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button type="button" onClick={handleCloseForm} className="px-4 py-2 border rounded-md text-sm font-medium">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-md text-sm font-medium hover:bg-primary-700 flex items-center">
                <Check className="w-4 h-4 mr-2" /> Save Template
              </button>
            </div>
          </form>
        </div>
      )}

      {loading && !isFormOpen ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      ) : templates.length === 0 && !isFormOpen ? (
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-10 text-center flex flex-col items-center">
          <MessageSquare className="w-16 h-16 text-slate-200 dark:text-slate-700 mb-4" />
          <h3 className="text-lg font-medium text-slate-800 dark:text-slate-200 mb-2">No templates yet</h3>
          <p className="text-slate-500 max-w-md mb-6">Create predefined messages to quickly send wishes on birthdays. You can customize them for different relationships.</p>
          <button onClick={() => handleOpenForm()} className="bg-primary-100 text-primary-700 hover:bg-primary-200 dark:bg-primary-900/30 dark:text-primary-400 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            Create your first template
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {templates.map(template => (
            <div key={template.id} className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden hover:border-primary-300 transition-colors">
              <div className="p-5 flex-1">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-semibold text-lg line-clamp-1" title={template.name}>{template.name}</h3>
                  <div className="flex space-x-1 flex-shrink-0 ml-2">
                    {template.is_default && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-accent-100 text-accent-800 dark:bg-accent-900/30 dark:text-accent-300">
                        Default
                      </span>
                    )}
                  </div>
                </div>
                
                {template.relationship && (
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 mb-3 capitalize">
                    {template.relationship}
                  </span>
                )}
                
                <div className="text-sm text-slate-600 dark:text-slate-400 italic bg-slate-50 dark:bg-slate-800/50 p-3 rounded-md line-clamp-4 mt-2">
                  "{template.content}"
                </div>
              </div>
              
              <div className="bg-slate-50 dark:bg-slate-800/80 px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex justify-end space-x-2">
                <button 
                  onClick={() => handleOpenForm(template)} 
                  className="p-1.5 text-slate-500 hover:text-primary-600 hover:bg-primary-50 rounded dark:hover:bg-primary-900/20 transition-colors"
                  title="Edit Template"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => handleDelete(template.id)} 
                  className="p-1.5 text-slate-500 hover:text-danger-600 hover:bg-danger-50 rounded dark:hover:bg-danger-900/20 transition-colors"
                  title="Delete Template"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
