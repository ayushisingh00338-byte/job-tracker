import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { Plus } from 'lucide-react';
import JobCard from './JobCard.jsx';

export default function KanbanColumn({
  column,
  applications,
  onSelectApplication,
  onQuickAddInColumn,
}) {
  return (
    <div
      className={`flex flex-col rounded-2xl bg-[#111827]/45 border border-white/[0.07] border-t-2 ${column.accent} min-h-[420px] max-h-[calc(100vh-290px)]`}
    >
      {/* Column Header */}
      <div className="px-4 py-3 flex items-center justify-between border-b border-white/[0.06] shrink-0">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${column.dot}`} />
          <h2 className="text-sm font-semibold text-slate-100 tracking-tight">
            {column.title}
          </h2>
          <span
            className={`text-[11px] font-mono px-2 py-0.5 rounded-full border ${column.badge}`}
          >
            {applications.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onQuickAddInColumn(column.id)}
          className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/[0.06] transition"
          title={`Add card to ${column.title}`}
          aria-label={`Add application to ${column.title}`}
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Droppable Card Stack */}
      <Droppable droppableId={column.id}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 overflow-y-auto p-3 flex flex-col gap-2.5 transition-colors rounded-b-2xl ${
              snapshot.isDraggingOver ? 'bg-indigo-500/[0.07]' : ''
            }`}
          >
            {applications.length === 0 ? (
              <div className="flex-1 min-h-[140px] rounded-xl border border-dashed border-white/[0.08] flex flex-col items-center justify-center text-center p-4">
                <p className="text-xs text-slate-500">Drop a card here</p>
                <button
                  type="button"
                  onClick={() => onQuickAddInColumn(column.id)}
                  className="mt-2 text-xs text-indigo-400 hover:text-indigo-300 font-medium"
                >
                  + Add to {column.title}
                </button>
              </div>
            ) : (
              applications.map((app, index) => (
                <JobCard
                  key={app._id}
                  application={app}
                  index={index}
                  onClick={onSelectApplication}
                />
              ))
            )}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
}
