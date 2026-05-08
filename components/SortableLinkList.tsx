"use client";

import { memo, useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { AnimatePresence, motion } from "framer-motion";
import { LinkItem } from "@/lib/firebase";
import { detectSocialPlatform } from "@/lib/themes";

interface LinkRowProps {
  link: LinkItem;
  onUpdate: (l: LinkItem) => void;
  onDelete: () => void;
  onToggle: () => void;
}

function SortableLinkRow({ link, onUpdate, onDelete, onToggle }: LinkRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: link.id });
  const [showSchedule, setShowSchedule] = useState(!!(link.scheduledStart || link.scheduledEnd));
  const social = detectSocialPlatform(link.url);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : link.active ? 1 : 0.55,
    zIndex: isDragging ? 50 : "auto",
  };

  return (
    <div ref={setNodeRef} style={style}>
      <motion.div
        layout
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97 }}
        transition={{ duration: 0.2 }}
        style={{ background: "#fff", border: `1.5px solid ${isDragging ? "#18181b" : "var(--border)"}`, borderRadius: 12, padding: 14, boxShadow: isDragging ? "0 8px 24px rgba(0,0,0,0.12)" : "none" }}
      >
        {/* Top row */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
          {/* Drag handle */}
          <div
            {...attributes}
            {...listeners}
            style={{ cursor: isDragging ? "grabbing" : "grab", padding: "4px 2px", display: "flex", flexDirection: "column", gap: 3, flexShrink: 0, opacity: 0.35, touchAction: "none" }}
            title="Drag to reorder"
          >
            {[0, 1, 2].map(i => (
              <div key={i} style={{ width: 16, height: 1.5, background: "#6b6b7b", borderRadius: 1 }} />
            ))}
          </div>

          {/* Icon */}
          {social ? (
            <div style={{ width: 28, height: 28, borderRadius: 8, background: social.color + "15", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill={social.color}><path d={social.icon} /></svg>
            </div>
          ) : (
            <div style={{ width: 28, height: 28, borderRadius: 8, background: "#f4f4f5", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M5 2.5h-2a1 1 0 00-1 1v6a1 1 0 001 1h6a1 1 0 001-1v-2M7 1.5h3.5v3.5M10.5 1.5L5 7" stroke="#6b6b7b" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          )}

          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: 13, fontWeight: 500, color: "#0f0f11", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{link.title || "Untitled"}</p>
            {social && <p style={{ fontSize: 11, color: social.color, fontWeight: 500 }}>{social.name}</p>}
          </div>

          {/* Schedule indicator */}
          {(link.scheduledStart || link.scheduledEnd) && (
            <div style={{ fontSize: 10, background: "#f0f9ff", color: "#0369a1", border: "1px solid #bae6fd", borderRadius: 5, padding: "2px 6px", fontWeight: 500, flexShrink: 0 }}>
              Scheduled
            </div>
          )}

          {/* Toggle */}
          <button onClick={onToggle} className={`toggle ${link.active ? "on" : "off"}`}><span className="toggle-thumb" /></button>

          {/* Delete */}
          <button onClick={onDelete} className="btn btn-danger" style={{ padding: "5px 8px", borderRadius: 8 }}>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
              <path d="M1.5 3h10M4.5 3V2a1 1 0 012 0v1M5 5.5v4M8 5.5v4M2.5 3l.7 7.5a1 1 0 001 .9h4.6a1 1 0 001-.9l.7-7.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Inputs */}
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <input className="input-field" value={link.title} onChange={(e) => onUpdate({ ...link, title: e.target.value })} placeholder="Link title" style={{ fontSize: 13 }} />
          <input className="input-field" type="url" value={link.url} onChange={(e) => onUpdate({ ...link, url: e.target.value })} placeholder="https://example.com" style={{ fontSize: 13 }} />
        </div>

        {/* Schedule toggle */}
        <div style={{ marginTop: 8 }}>
          <button
            onClick={() => setShowSchedule(s => !s)}
            style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, color: "#6b6b7b", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 4, padding: 0 }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.2" />
              <path d="M6 3.5v3l2 1.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
            {showSchedule ? "Hide schedule" : "Schedule visibility"}
          </button>

          <AnimatePresence>
            {showSchedule && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} style={{ overflow: "hidden" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 8 }}>
                  <div>
                    <p style={{ fontSize: 11, color: "#6b6b7b", marginBottom: 4, fontWeight: 500 }}>Show from</p>
                    <input
                      type="datetime-local"
                      className="input-field"
                      value={link.scheduledStart || ""}
                      onChange={(e) => onUpdate({ ...link, scheduledStart: e.target.value || null })}
                      style={{ fontSize: 12 }}
                    />
                  </div>
                  <div>
                    <p style={{ fontSize: 11, color: "#6b6b7b", marginBottom: 4, fontWeight: 500 }}>Hide after</p>
                    <input
                      type="datetime-local"
                      className="input-field"
                      value={link.scheduledEnd || ""}
                      onChange={(e) => onUpdate({ ...link, scheduledEnd: e.target.value || null })}
                      style={{ fontSize: 12 }}
                    />
                  </div>
                </div>
                <p style={{ fontSize: 11, color: "#a0a0b0", marginTop: 6 }}>Leave blank for no restriction. Times are in your local timezone.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

interface SortableLinkListProps {
  links: LinkItem[];
  onReorder: (links: LinkItem[]) => void;
  onUpdate: (id: string, link: LinkItem) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
}

export const SortableLinkList = memo(function SortableLinkList({
  links, onReorder, onUpdate, onDelete, onToggle,
}: SortableLinkListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = links.findIndex(l => l.id === active.id);
      const newIndex = links.findIndex(l => l.id === over.id);
      onReorder(arrayMove(links, oldIndex, newIndex));
    }
  };

  if (links.length === 0) {
    return <p style={{ fontSize: 13, color: "#a0a0b0", textAlign: "center", padding: "24px 0" }}>No links yet. Add your first one above.</p>;
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={links.map(l => l.id)} strategy={verticalListSortingStrategy}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <AnimatePresence>
            {links.map(link => (
              <SortableLinkRow
                key={link.id}
                link={link}
                onUpdate={(l) => onUpdate(link.id, l)}
                onDelete={() => onDelete(link.id)}
                onToggle={() => onToggle(link.id)}
              />
            ))}
          </AnimatePresence>
        </div>
      </SortableContext>
    </DndContext>
  );
});
