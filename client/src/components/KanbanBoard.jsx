import React from 'react';
import { DragDropContext } from '@hello-pangea/dnd';
import { MAIN_COLUMNS, REJECTED_COLUMN } from '../utils/constants.js';
import KanbanColumn from './KanbanColumn.jsx';

export default function KanbanBoard({
  applications,
  showRejected,
  onMoveApplication,
  onSelectApplication,
  onQuickAddInColumn,
}) {
  const columns = showRejected ? [...MAIN_COLUMNS, REJECTED_COLUMN] : MAIN_COLUMNS;

  const grouped = {};
  for (const col of [...MAIN_COLUMNS, REJECTED_COLUMN]) {
    grouped[col.id] = [];
  }
  for (const app of applications) {
    if (grouped[app.status]) {
      grouped[app.status].push(app);
    }
  }
  for (const key of Object.keys(grouped)) {
    grouped[key].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
  }

  function handleDragEnd(result) {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }
    onMoveApplication({
      applicationId: draggableId,
      sourceStatus: source.droppableId,
      sourceIndex: source.index,
      destStatus: destination.droppableId,
      destIndex: destination.index,
    });
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div
        className={`grid gap-4 items-start ${
          showRejected
            ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-5'
            : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-4'
        }`}
      >
        {columns.map((col) => (
          <KanbanColumn
            key={col.id}
            column={col}
            applications={grouped[col.id] || []}
            onSelectApplication={onSelectApplication}
            onQuickAddInColumn={onQuickAddInColumn}
          />
        ))}
      </div>
    </DragDropContext>
  );
}
