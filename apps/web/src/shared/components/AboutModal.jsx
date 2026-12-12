import React from 'react';
import { Code2, ExternalLink, GraduationCap, MapPin, ShieldCheck, X } from 'lucide-react';
import { DEVELOPER_INFO } from '../constants/developerInfo.js';

export default function AboutModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 w-full max-w-lg rounded-2xl glass-panel border border-white/[0.1] shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-100">About TrackOps &amp; Developer</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.06]"
            aria-label="Close about modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Developer Card */}
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500/30 to-cyan-500/30 border border-indigo-400/30 flex items-center justify-center text-lg font-bold text-indigo-200 shrink-0">
              AS
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">{DEVELOPER_INFO.name}</h3>
              <p className="text-sm text-indigo-300 font-medium">{DEVELOPER_INFO.education}</p>
              <div className="mt-2 space-y-1 text-xs text-slate-300">
                <p className="flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{DEVELOPER_INFO.college}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{DEVELOPER_INFO.location}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Focus Areas */}
          <div className="rounded-xl p-4 bg-[#0B0F19]/65 border border-white/[0.07]">
            <p className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
              Core Engineering &amp; Security Focus
            </p>
            <div className="flex flex-wrap gap-2">
              {DEVELOPER_INFO.focusAreas.map((area) => (
                <span
                  key={area}
                  className="text-xs font-mono px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/25 text-indigo-200"
                >
                  {area}
                </span>
              ))}
            </div>
          </div>

          {/* Tech Stack Summary */}
          <div className="rounded-xl p-4 bg-[#0B0F19]/65 border border-white/[0.07] space-y-1.5">
            <p className="text-xs font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5 text-cyan-400" />
              Architecture Stack
            </p>
            <p className="text-xs text-slate-300 leading-relaxed">
              Built with React (Vite), Tailwind CSS, <code className="font-mono text-indigo-300">@hello-pangea/dnd</code>,
              Node.js, Express.js, MongoDB (Mongoose), JWT Auth, Rate Limiting, Zod Validation, and protected Multer PDF storage.
            </p>
          </div>

          <div className="flex items-center justify-between pt-1">
            <a
              href={DEVELOPER_INFO.portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-mono text-indigo-400 hover:text-indigo-300 transition"
            >
              <span>{DEVELOPER_INFO.portfolioDisplay}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-white/[0.08] hover:bg-white/[0.12] text-slate-100 transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
