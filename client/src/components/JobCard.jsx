import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import {
  AlertCircle,
  CalendarClock,
  FileText,
  MapPin,
  StickyNote,
} from 'lucide-react';
import { PRIORITY_STYLES, WORK_MODE_STYLES } from '../utils/constants.js';
import {
  formatDeadlineShort,
  formatRelativeDeadline,
  getDeadlineStatus,
} from '../utils/dateUtils.js';

export default function JobCard({ application, index, onClick }) {
  const deadlineState = getDeadlineStatus(application.deadline, application.status);
  const isOverdue = deadlineState === 'overdue';
  const isSoon48h = deadlineState === 'soon48h';

  const cardHighlight = isOverdue
    ? 'border-rose-500/45 bg-rose-950/20 hover:border-rose-400/70'
    : isSoon48h
      ? 'border-amber-500/40 bg-amber-950/15 hover:border-amber-400/70'
      : 'border-white/[0.08] hover:border-indigo-400/45';

  return (
    <Draggable draggableId={application._id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => onClick(application)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onClick(application);
            }
          }}
          className={`group rounded-2xl p-3.5 glass-card border transition-all cursor-pointer select-none ${cardHighlight} ${
            snapshot.isDragging
              ? 'shadow-2xl shadow-indigo-950/80 ring-2 ring-indigo-500/60 rotate-[1deg] scale-[1.01]'
              : 'hover:-translate-y-0.5'
          }`}
        >
          {/* Header: Company & Priority */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-medium text-indigo-300/90 truncate">
                {application.company}
              </p>
              <h3 className="text-sm font-semibold text-slate-100 leading-snug mt-0.5 line-clamp-2 group-hover:text-white">
                {application.role}
              </h3>
            </div>
            <span
              className={`shrink-0 text-[10px] font-mono font-medium px-2 py-0.5 rounded-full border ${
                PRIORITY_STYLES[application.priority] || PRIORITY_STYLES.Medium
              }`}
            >
              {application.priority}
            </span>
          </div>

          {/* Meta: Work Mode + Location */}
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
            <span
              className={`text-[10px] font-mono px-2 py-0.5 rounded-md border ${
                WORK_MODE_STYLES[application.workMode] || WORK_MODE_STYLES.Remote
              }`}
            >
              {application.workMode}
            </span>
            {application.location && (
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 truncate max-w-[165px]">
                <MapPin className="w-3 h-3 shrink-0 text-slate-500" />
                <span className="truncate">{application.location}</span>
              </span>
            )}
          </div>

          {/* Tech Stack / Domain Tags */}
          {application.tags?.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {application.tags.slice(0, 4).map((tag) => (
                <span
                  key={tag}
                  className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06] text-slate-300"
                >
                  {tag}
                </span>
              ))}
              {application.tags.length > 4 && (
                <span className="text-[10px] font-mono px-1.5 py-0.5 text-slate-500">
                  +{application.tags.length - 4}
                </span>
              )}
            </div>
          )}

          {/* Footer: Deadline & Attachments */}
          <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between gap-2">
            {application.deadline ? (
              <span
                title={formatDeadlineShort(application.deadline)}
                className={`inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-md ${
                  isOverdue
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/35'
                    : isSoon48h
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/35'
                      : 'text-slate-400 bg-white/[0.03]'
                }`}
              >
                {isOverdue ? (
                  <AlertCircle className="w-3 h-3 shrink-0" />
                ) : (
                  <CalendarClock className="w-3 h-3 shrink-0" />
                )}
                <span>{formatRelativeDeadline(application.deadline)}</span>
              </span>
            ) : (
              <span className="text-[11px] font-mono text-slate-500">No deadline</span>
            )}

            <div className="flex items-center gap-2 text-slate-400">
              {application.notes && (
                <span title="Has interview/prep notes">
                  <StickyNote className="w-3.5 h-3.5 text-slate-400" />
                </span>
              )}
              {application.resume?.fileUrl && (
                <span
                  title={`Attached: ${application.resume.fileName}`}
                  className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-1.5 py-0.5 rounded"
                >
                  <FileText className="w-3 h-3" />
                  PDF
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
}
