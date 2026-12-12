import React from 'react';
import { ExternalLink, Info } from 'lucide-react';
import { DEVELOPER_INFO } from '../constants/developerInfo.js';

export default function Footer({ onOpenAbout }) {
  return (
    <footer className="mt-auto border-t border-white/[0.07] bg-[#0B0F19]/80">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1">
          <span className="text-slate-200 font-medium">{DEVELOPER_INFO.name}</span>
          <span className="text-slate-600">•</span>
          <span>{DEVELOPER_INFO.college}</span>
          <span className="text-slate-600">•</span>
          <span>{DEVELOPER_INFO.location}</span>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onOpenAbout}
            className="inline-flex items-center gap-1 text-slate-300 hover:text-indigo-300 transition"
          >
            <Info className="w-3.5 h-3.5" />
            <span>About</span>
          </button>
          <a
            href={DEVELOPER_INFO.portfolioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-indigo-400 hover:text-indigo-300 transition"
          >
            <span>{DEVELOPER_INFO.portfolioDisplay}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </footer>
  );
}
