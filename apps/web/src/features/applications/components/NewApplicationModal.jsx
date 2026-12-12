import React, { useEffect, useState } from 'react';
import { Loader2, Plus, X } from 'lucide-react';
import api from '../../../shared/api/client.js';
import { useToast } from '../../../shared/context/ToastContext.jsx';
import { ALL_STATUSES, PRIORITIES, WORK_MODES } from '../constants.js';

export default function NewApplicationModal({
  isOpen,
  initialStatus = 'Applied',
  onClose,
  onCreated,
}) {
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    company: '',
    role: '',
    status: initialStatus,
    workMode: 'Remote',
    location: '',
    salaryRange: '',
    jobUrl: '',
    priority: 'Medium',
    tagsInput: '',
    deadlineInput: '',
    notes: '',
  });

  useEffect(() => {
    if (isOpen) {
      setForm({
        company: '',
        role: '',
        status: initialStatus || 'Applied',
        workMode: 'Remote',
        location: '',
        salaryRange: '',
        jobUrl: '',
        priority: 'Medium',
        tagsInput: '',
        deadlineInput: '',
        notes: '',
      });
    }
  }, [isOpen, initialStatus]);

  if (!isOpen) return null;

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.company.trim() || !form.role.trim()) {
      showToast('Company and role are required.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        company: form.company.trim(),
        role: form.role.trim(),
        status: form.status,
        workMode: form.workMode,
        location: form.location.trim(),
        salaryRange: form.salaryRange.trim(),
        jobUrl: form.jobUrl.trim(),
        priority: form.priority,
        tags: form.tagsInput
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        deadline: form.deadlineInput ? new Date(form.deadlineInput).toISOString() : null,
        notes: form.notes,
      };

      const { data } = await api.post('/applications', payload);
      onCreated(data.application);
      showToast(`Added ${data.application.company} to ${data.application.status}`, 'success');
      onClose();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not create application.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 w-full max-w-xl rounded-2xl glass-panel border border-white/[0.1] shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-100">Add Job Application</h2>
            <p className="text-xs text-slate-400">Track a new SWE, Full-Stack, or Security role</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.06]"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Company *
              </label>
              <input
                type="text"
                required
                value={form.company}
                onChange={(e) => handleChange('company', e.target.value)}
                placeholder="e.g. CrowdStrike, Razorpay"
                className="w-full px-3 py-2 rounded-xl text-sm bg-[#0B0F19]/80 border border-white/[0.08] text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Role Title *
              </label>
              <input
                type="text"
                required
                value={form.role}
                onChange={(e) => handleChange('role', e.target.value)}
                placeholder="e.g. SOC Analyst Intern"
                className="w-full px-3 py-2 rounded-xl text-sm bg-[#0B0F19]/80 border border-white/[0.08] text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Column</label>
              <select
                value={form.status}
                onChange={(e) => handleChange('status', e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-sm bg-[#0B0F19]/80 border border-white/[0.08] text-slate-100 focus:outline-none focus:border-indigo-500/60"
              >
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => handleChange('priority', e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-sm bg-[#0B0F19]/80 border border-white/[0.08] text-slate-100 focus:outline-none focus:border-indigo-500/60"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Work Mode</label>
              <select
                value={form.workMode}
                onChange={(e) => handleChange('workMode', e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-sm bg-[#0B0F19]/80 border border-white/[0.08] text-slate-100 focus:outline-none focus:border-indigo-500/60"
              >
                {WORK_MODES.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => handleChange('location', e.target.value)}
                placeholder="Bengaluru / Remote"
                className="w-full px-3 py-2 rounded-xl text-sm bg-[#0B0F19]/80 border border-white/[0.08] text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Salary / Stipend
              </label>
              <input
                type="text"
                value={form.salaryRange}
                onChange={(e) => handleChange('salaryRange', e.target.value)}
                placeholder="₹45,000 / mo"
                className="w-full px-3 py-2 rounded-xl text-sm bg-[#0B0F19]/80 border border-white/[0.08] text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Deadline / Interview Date
              </label>
              <input
                type="datetime-local"
                value={form.deadlineInput}
                onChange={(e) => handleChange('deadlineInput', e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-sm font-mono bg-[#0B0F19]/80 border border-white/[0.08] text-slate-100 focus:outline-none focus:border-indigo-500/60"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Job URL</label>
            <input
              type="url"
              value={form.jobUrl}
              onChange={(e) => handleChange('jobUrl', e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 rounded-xl text-sm font-mono bg-[#0B0F19]/80 border border-white/[0.08] text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              value={form.tagsInput}
              onChange={(e) => handleChange('tagsInput', e.target.value)}
              placeholder="React, Node.js, SOC, AppSec"
              className="w-full px-3 py-2 rounded-xl text-sm font-mono bg-[#0B0F19]/80 border border-white/[0.08] text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Initial Notes (Markdown supported)
            </label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              placeholder="Recruiter contact, referral info, key job requirements..."
              className="w-full px-3 py-2 rounded-xl text-sm font-mono bg-[#0B0F19]/80 border border-white/[0.08] text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm text-slate-300 hover:bg-white/[0.06]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-950/50 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              Create Application
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
