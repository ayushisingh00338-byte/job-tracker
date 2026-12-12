import React from 'react';
import { AlertTriangle, BellRing, ChevronRight } from 'lucide-react';
import { formatRelativeDeadline, getDeadlineStatus } from '../utils/dateUtils.js';

export default function DeadlineBanner({ applications, onSelectApplication }) {
  const urgentApps = applications
    .filter((app) => {
      const state = getDeadlineStatus(app.deadline, app.status);
      return state === 'overdue' || state === 'soon48h';
    })
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

  if (urgentApps.length === 0) return null;

  const overdueCount = urgentApps.filter(
    (app) => getDeadlineStatus(app.deadline, app.status) === 'overdue'
  ).length;
  const soon48hCount = urgentApps.length - overdueCount;

  const hasOverdue = overdueCount > 0;

  return (
    <div
      className={`rounded-2xl px-4 py-3 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
        hasOverdue
          ? 'bg-rose-500/10 border-rose-500/30 text-rose-100'
          : 'bg-amber-500/10 border-amber-500/30 text-amber-100'
      }`}
    >
      <div className="flex items-start sm:items-center gap-3">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
            hasOverdue ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'
          }`}
        >
          {hasOverdue ? <AlertTriangle className="w-5 h-5" /> : <BellRing className="w-5 h-5" />}
        </div>
        <div>
          <p className="text-sm font-medium">
            {soon48hCount > 0 && (
              <span>
                {soon48hCount} upcoming deadline{soon48hCount > 1 ? 's' : ''} within 48h
              </span>
            )}
            {soon48hCount > 0 && overdueCount > 0 && <span className="mx-1.5 text-slate-400">•</span>}
            {overdueCount > 0 && (
              <span className="text-rose-300 font-semibold">
                {overdueCount} overdue follow-up{overdueCount > 1 ? 's' : ''}
              </span>
            )}
          </p>
          <p className="text-xs text-slate-300/80 mt-0.5">
            Click a chip to review interview notes or reschedule deadline.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {urgentApps.slice(0, 3).map((app) => {
          const isOverdue = getDeadlineStatus(app.deadline, app.status) === 'overdue';
          return (
            <button
              key={app._id}
              type="button"
              onClick={() => onSelectApplication(app)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition ${
                isOverdue
                  ? 'bg-rose-500/15 border-rose-500/40 text-rose-200 hover:bg-rose-500/25'
                  : 'bg-amber-500/15 border-amber-500/40 text-amber-200 hover:bg-amber-500/25'
              }`}
            >
              <span className="truncate max-w-[110px]">{app.company}</span>
              <span className="font-mono text-[11px] opacity-90">
                ({formatRelativeDeadline(app.deadline)})
              </span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
