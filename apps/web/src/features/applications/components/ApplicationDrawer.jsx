import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  AlertCircle,
  CalendarClock,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import api, { fetchResumeBlob } from '../../../shared/api/client.js';
import { useToast } from '../../../shared/context/ToastContext.jsx';
import { ALL_STATUSES, PRIORITIES, WORK_MODES } from '../constants.js';
import {
  formatDeadlineShort,
  formatRelativeDeadline,
  getDeadlineStatus,
  toDateTimeLocalValue,
} from '../utils/dateUtils.js';

const MAX_PDF_BYTES = 5 * 1024 * 1024;

export default function ApplicationDrawer({
  application,
  onClose,
  onUpdated,
  onDeleted,
}) {
  const { showToast } = useToast();
  const [form, setForm] = useState(null);
  const [notesTab, setNotesTab] = useState('preview');
  const [saving, setSaving] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState(null);

  useEffect(() => {
    if (!application) {
      setForm(null);
      return;
    }
    setForm({
      company: application.company || '',
      role: application.role || '',
      status: application.status || 'Applied',
      workMode: application.workMode || 'Remote',
      location: application.location || '',
      salaryRange: application.salaryRange || '',
      jobUrl: application.jobUrl || '',
      priority: application.priority || 'Medium',
      tagsInput: (application.tags || []).join(', '),
      deadlineInput: toDateTimeLocalValue(application.deadline),
      notes: application.notes || '',
    });
    setNotesTab(application.notes ? 'preview' : 'edit');
    setConfirmDelete(false);
    setPdfPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, [application]);

  useEffect(() => {
    return () => {
      if (pdfPreviewUrl) URL.revokeObjectURL(pdfPreviewUrl);
    };
  }, [pdfPreviewUrl]);

  if (!application || !form) return null;

  const deadlineState = getDeadlineStatus(
    form.deadlineInput ? new Date(form.deadlineInput).toISOString() : null,
    form.status
  );

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function insertInterviewTemplate() {
    const template = `\n\n### Interview Round\n- **Round:** Technical / Security Screen\n- **Interviewer / Recruiter:** \n- **Referral Link:** \n- **Prep Topics:** `;
    setForm((prev) => ({ ...prev, notes: `${prev.notes || ''}${template}`.trimStart() }));
    setNotesTab('edit');
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.company.trim() || !form.role.trim()) {
      showToast('Company and role are required.', 'error');
      return;
    }

    setSaving(true);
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

      const { data } = await api.put(`/applications/${application._id}`, payload);
      onUpdated(data.application);
      showToast('Application details saved.', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save changes.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleResumeUpload(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      showToast('Only PDF files (.pdf) are allowed.', 'error');
      return;
    }

    if (file.size > MAX_PDF_BYTES) {
      showToast('Resume file size must be 5MB or less.', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);

    setUploadingPdf(true);
    try {
      const { data } = await api.post(`/applications/${application._id}/resume`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onUpdated(data.application);
      if (pdfPreviewUrl) {
        URL.revokeObjectURL(pdfPreviewUrl);
        setPdfPreviewUrl(null);
      }
      showToast(`Uploaded ${file.name}`, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to upload PDF resume.', 'error');
    } finally {
      setUploadingPdf(false);
    }
  }

  async function handleViewResume() {
    try {
      const blob = await fetchResumeBlob(application._id, { download: false });
      const url = URL.createObjectURL(blob);
      if (pdfPreviewUrl) URL.revokeObjectURL(pdfPreviewUrl);
      setPdfPreviewUrl(url);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch {
      showToast('Unable to preview resume PDF.', 'error');
    }
  }

  async function handleDownloadResume() {
    try {
      const blob = await fetchResumeBlob(application._id, { download: true });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = application.resume?.fileName || 'resume.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      showToast('Unable to download resume PDF.', 'error');
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await api.delete(`/applications/${application._id}`);
      onDeleted(application._id);
      showToast('Application deleted.', 'info');
      onClose();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete application.', 'error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-2xl h-full glass-panel border-l border-white/[0.1] flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-white/[0.08] flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-mono uppercase tracking-wider text-indigo-400">
                {application.company}
              </span>
              {deadlineState === 'overdue' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40">
                  <AlertCircle className="w-3 h-3" />
                  {formatRelativeDeadline(form.deadlineInput)}
                </span>
              )}
              {deadlineState === 'soon48h' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  <CalendarClock className="w-3 h-3" />
                  {formatRelativeDeadline(form.deadlineInput)}
                </span>
              )}
            </div>
            <h2 className="text-lg font-semibold text-slate-50 truncate mt-0.5">
              {application.role}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.06] transition"
            aria-label="Close drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Core Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Company</label>
              <input
                type="text"
                required
                value={form.company}
                onChange={(e) => handleChange('company', e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-sm bg-[#0B0F19]/80 border border-white/[0.08] text-slate-100 focus:outline-none focus:border-indigo-500/60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Role Title</label>
              <input
                type="text"
                required
                value={form.role}
                onChange={(e) => handleChange('role', e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-sm bg-[#0B0F19]/80 border border-white/[0.08] text-slate-100 focus:outline-none focus:border-indigo-500/60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Pipeline Stage</label>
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
                placeholder="e.g. Bengaluru, India"
                className="w-full px-3 py-2 rounded-xl text-sm bg-[#0B0F19]/80 border border-white/[0.08] text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Compensation / Stipend
              </label>
              <input
                type="text"
                value={form.salaryRange}
                onChange={(e) => handleChange('salaryRange', e.target.value)}
                placeholder="e.g. ₹45,000 / mo"
                className="w-full px-3 py-2 rounded-xl text-sm bg-[#0B0F19]/80 border border-white/[0.08] text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Follow-up / Interview Deadline
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="datetime-local"
                  value={form.deadlineInput}
                  onChange={(e) => handleChange('deadlineInput', e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl text-sm font-mono bg-[#0B0F19]/80 border border-white/[0.08] text-slate-100 focus:outline-none focus:border-indigo-500/60"
                />
                {form.deadlineInput && (
                  <button
                    type="button"
                    onClick={() => handleChange('deadlineInput', '')}
                    className="px-2.5 py-2 rounded-xl text-xs text-slate-400 hover:text-white bg-white/[0.04] border border-white/[0.08]"
                    title="Clear deadline"
                  >
                    Clear
                  </button>
                )}
              </div>
              {form.deadlineInput && (
                <p className="text-[11px] font-mono text-slate-400 mt-1">
                  {formatDeadlineShort(new Date(form.deadlineInput))}
                </p>
              )}
            </div>
          </div>

          {/* Job Posting URL */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Job Posting URL</label>
            <div className="flex items-center gap-2">
              <input
                type="url"
                value={form.jobUrl}
                onChange={(e) => handleChange('jobUrl', e.target.value)}
                placeholder="https://company.com/careers/role"
                className="flex-1 px-3 py-2 rounded-xl text-sm font-mono bg-[#0B0F19]/80 border border-white/[0.08] text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60"
              />
              {form.jobUrl && (
                <a
                  href={form.jobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium glass-card hover:bg-white/[0.08] text-indigo-300"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open
                </a>
              )}
            </div>
          </div>

          {/* Tech Stack Tags */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Tech Stack / Domain Tags (comma-separated)
            </label>
            <input
              type="text"
              value={form.tagsInput}
              onChange={(e) => handleChange('tagsInput', e.target.value)}
              placeholder="React, Node.js, SOC, SIEM, AppSec"
              className="w-full px-3 py-2 rounded-xl text-sm font-mono bg-[#0B0F19]/80 border border-white/[0.08] text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60"
            />
          </div>

          {/* Tailored PDF Resume Attachment Section */}
          <div className="rounded-2xl p-4 bg-[#0B0F19]/65 border border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-400" />
                  Tailored PDF Resume
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Max 5MB • Strictly validated <code className="font-mono">application/pdf</code>
                </p>
              </div>

              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/35 text-indigo-200 text-xs font-medium cursor-pointer transition">
                {uploadingPdf ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <UploadCloud className="w-3.5 h-3.5" />
                )}
                <span>{application.resume?.fileUrl ? 'Replace PDF' : 'Upload PDF'}</span>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleResumeUpload}
                  disabled={uploadingPdf}
                  className="hidden"
                />
              </label>
            </div>

            {application.resume?.fileUrl ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 bg-white/[0.03] border border-white/[0.07]">
                <div className="min-w-0">
                  <p className="text-xs font-mono text-emerald-300 truncate">
                    {application.resume.fileName}
                  </p>
                  <p className="text-[11px] text-slate-500 font-mono">
                    Uploaded {formatDeadlineShort(application.resume.uploadedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleViewResume}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 border border-white/[0.08] transition"
                  >
                    <Eye className="w-3.5 h-3.5 text-indigo-400" />
                    View
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadResume}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 border border-white/[0.08] transition"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                    Download
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">
                No PDF resume attached to this role yet.
              </p>
            )}
          </div>

          {/* Rich Markdown Notes & Interview Rounds */}
          <div className="rounded-2xl p-4 bg-[#0B0F19]/65 border border-white/[0.08] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-slate-100">
                  Notes, Recruiter Contacts &amp; Interview Prep
                </h3>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={insertInterviewTemplate}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] bg-white/[0.05] hover:bg-white/[0.09] text-slate-300 border border-white/[0.08]"
                >
                  <Plus className="w-3 h-3" />
                  Round Template
                </button>
                <div className="inline-flex rounded-lg bg-[#111827] p-0.5 border border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => setNotesTab('preview')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs transition ${
                      notesTab === 'preview'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Eye className="w-3 h-3" />
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => setNotesTab('edit')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs transition ${
                      notesTab === 'edit'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Pencil className="w-3 h-3" />
                    Edit
                  </button>
                </div>
              </div>
            </div>

            {notesTab === 'edit' ? (
              <textarea
                rows={8}
                value={form.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
                placeholder="Write Markdown notes: recruiter email, referral links, technical interview topics..."
                className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono bg-[#111827]/70 border border-white/[0.08] text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60"
              />
            ) : (
              <div className="min-h-[140px] rounded-xl px-4 py-3 bg-[#111827]/45 border border-white/[0.06] markdown-notes">
                {form.notes ? (
                  <ReactMarkdown>{form.notes}</ReactMarkdown>
                ) : (
                  <p className="text-xs text-slate-500 italic">
                    No notes recorded yet. Switch to Edit to add Markdown notes.
                  </p>
                )}
              </div>
            )}
          </div>
        </form>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3 shrink-0 bg-[#0B0F19]/60">
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm text-rose-300 hover:bg-rose-500/15 border border-rose-500/25 transition"
            >
              <Trash2 className="w-4 h-4" />
              Delete Card
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-rose-600 hover:bg-rose-500 text-white transition"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Confirm Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-2.5 py-2 rounded-xl text-xs text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
            </div>
          )}

          <div className="flex items-center gap-2.5 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm text-slate-300 hover:bg-white/[0.06] transition"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-950/50 transition disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Save Changes
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
