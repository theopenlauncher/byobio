"use client";

import { memo, useState } from "react";
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor,
  useSensor, useSensors, DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates,
  useSortable, verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { AnimatePresence, motion } from "framer-motion";
import { LinkItem, LinkType } from "@/lib/firebase";
import { detectSocialPlatform } from "@/lib/themes";
import EmojiPicker from "@/components/EmojiPicker";

const LINK_TYPE_OPTIONS: { id: LinkType; label: string; icon: string; placeholder: string }[] = [
  { id: "url", label: "Website", icon: "🔗", placeholder: "https://example.com" },
  { id: "email", label: "Email", icon: "📧", placeholder: "you@example.com" },
  { id: "phone", label: "Phone", icon: "📞", placeholder: "+1 234 567 8900" },
  { id: "whatsapp", label: "WhatsApp", icon: "💬", placeholder: "+1 234 567 8900" },
  { id: "divider", label: "Divider", icon: "—", placeholder: "Section label (optional)" },
];

function TypeBadge({ type }: { type?: LinkType }) {
  const opt = LINK_TYPE_OPTIONS.find(o => o.id === (type || "url")) || LINK_TYPE_OPTIONS[0];
  return (
    <span style={{ fontSize: 11, background: "#f4f4f5", border: "1px solid var(--border)", borderRadius: 5, padding: "2px 6px", fontWeight: 500, color: "var(--text-muted)" }}>
      {opt.icon} {opt.label}
    </span>
  );
}

interface LinkRowProps {
  link: LinkItem;
  onUpdate: (l: LinkItem) => void;
  onDelete: () => void;
  onToggle: () => void;
}

function SortableLinkRow({ link, onUpdate, onDelete, onToggle }: LinkRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: link.id });
  const [showSchedule, setShowSchedule] = useState(!!(link.scheduledStart || link.scheduledEnd));
  const [showTypeMenu, setShowTypeMenu] = useState(false);
  const social = detectSocialPlatform(link.url);
  const isDivider = link.type === "divider";

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : link.active ? 1 : 0.55,
    zIndex: isDragging ? 50 : "auto" as const,
  };

  const currentTypeDef = LINK_TYPE_OPTIONS.find(o => o.id === (link.type || "url")) || LINK_TYPE_OPTIONS[0];

  return (
    <div ref={setNodeRef} style={style}>
      <motion.div layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.2 }}
        style={{ background: "#fff", border: `1.5px solid ${isDragging ? "#18181b" : isDivider ? "#d1d5db" : "var(--border)"}`, borderRadius: 12, padding: isDivider ? "10px 14px" : 14, boxShadow: isDragging ? "0 8px 24px rgba(0,0,0,0.12)" : "none" }}
      >
        {/* Divider — simplified view */}
        {isDivider ? (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div {...attributes} {...listeners} style={{ cursor: "grab", padding: "4px 2px", display: "flex", flexDirection: "column", gap: 3, opacity: 0.3, touchAction: "none" }}>
              {[0,1,2].map(i => <div key={i} style={{ width: 14, height: 1.5, background: "#6b6b7b", borderRadius: 1 }} />)}
            </div>
            <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ flex: 1, height: 1, background: "#e4e4e7" }} />
              <input className="input-field" value={link.title} onChange={e => onUpdate({ ...link, title: e.target.value })}
                placeholder="Section label (optional)" style={{ fontSize: 12, width: "auto", flex: 2, textAlign: "center", padding: "4px 8px", border: "1px dashed #d1d5db" }} />
              <div style={{ flex: 1, height: 1, background: "#e4e4e7" }} />
            </div>
            <button onClick={onDelete} className="btn btn-danger" style={{ padding: "4px 7px", borderRadius: 7, fontSize: 11 }}>✕</button>
          </div>
        ) : (
          <>
            {/* Top row */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              {/* Drag handle */}
              <div {...attributes} {...listeners} style={{ cursor: isDragging ? "grabbing" : "grab", padding: "4px 2px", display: "flex", flexDirection: "column", gap: 3, flexShrink: 0, opacity: 0.3, touchAction: "none" }}>
                {[0,1,2].map(i => <div key={i} style={{ width: 16, height: 1.5, background: "#6b6b7b", borderRadius: 1 }} />)}
              </div>

              {/* Emoji picker */}
              <EmojiPicker value={link.icon} onChange={icon => onUpdate({ ...link, icon })} />

              {/* Social/type indicator */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                  <p style={{ fontSize: 13, fontWeight: 500, color: "#0f0f11", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {link.title || "Untitled"}
                  </p>
                  {social && !link.icon && (
                    <span style={{ fontSize: 10, color: social.color, fontWeight: 500, flexShrink: 0 }}>{social.name}</span>
                  )}
                </div>
                <TypeBadge type={link.type} />
              </div>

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
              <input className="input-field" value={link.title}
                onChange={e => onUpdate({ ...link, title: e.target.value })}
                placeholder="Link title" style={{ fontSize: 13 }} />

              <div style={{ display: "flex", gap: 6 }}>
                {/* Type selector */}
                <div style={{ position: "relative" }}>
                  <button onClick={() => setShowTypeMenu(o => !o)}
                    style={{ height: 40, padding: "0 10px", background: "#f4f4f5", border: "1.5px solid var(--border)", borderRadius: 10, cursor: "pointer", fontSize: 13, fontFamily: "inherit", display: "flex", alignItems: "center", gap: 5, flexShrink: 0, whiteSpace: "nowrap", color: "var(--text-muted)", transition: "all 0.15s" }}>
                    {currentTypeDef.icon}
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 4l3 3 3-3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /></svg>
                  </button>
                  {showTypeMenu && (
                    <div style={{ position: "absolute", top: "calc(100% + 4px)", left: 0, background: "white", border: "1.5px solid var(--border)", borderRadius: 12, boxShadow: "0 8px 24px rgba(0,0,0,0.1)", zIndex: 50, minWidth: 140, overflow: "hidden" }}>
                      {LINK_TYPE_OPTIONS.map(opt => (
                        <button key={opt.id}
                          onClick={() => { onUpdate({ ...link, type: opt.id }); setShowTypeMenu(false); }}
                          style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "9px 12px", background: (link.type || "url") === opt.id ? "#f4f4f5" : "white", border: "none", cursor: "pointer", fontFamily: "inherit", fontSize: 13, color: "#0f0f11", fontWeight: (link.type || "url") === opt.id ? 600 : 400, transition: "background 0.1s" }}
                          onMouseOver={e => (e.currentTarget.style.background = "#f4f4f5")}
                          onMouseOut={e => { if ((link.type || "url") !== opt.id) e.currentTarget.style.background = "white"; }}
                        >
                          <span>{opt.icon}</span> {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <input className="input-field" type={link.type === "email" ? "email" : link.type === "phone" || link.type === "whatsapp" ? "tel" : "url"}
                  value={link.url} onChange={e => onUpdate({ ...link, url: e.target.value })}
                  placeholder={currentTypeDef.placeholder} style={{ fontSize: 13, flex: 1 }} />
              </div>
            </div>

            {/* Schedule */}
            <div style={{ marginTop: 8 }}>
              <button onClick={() => setShowSchedule(s => !s)}
                style={{ background: "none", border: "none", cursor: "pointer", fontSize: 11, color: "var(--text-muted)", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 4, padding: 0 }}>
                <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                  <circle cx="5.5" cy="5.5" r="4.5" stroke="currentColor" strokeWidth="1.1" />
                  <path d="M5.5 3v3l2 1.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
                </svg>
                {(link.scheduledStart || link.scheduledEnd) ? "✓ Scheduled" : "Schedule visibility"}
              </button>
              <AnimatePresence>
                {showSchedule && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18 }} style={{ overflow: "hidden" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 8 }}>
                      <div>
                        <p style={{ fontSize: 10, color: "var(--text-muted)", marginBottom: 4, fontWeight: 600 }}>Show from</p>
                        <input type="datetime-local" className="input-field" value={link.scheduledStart || ""}
                          onChange={e => onUpdate({ ...link, scheduledStart: e.target.value || null })}
                          style={{ fontSize: 12 }} />
                      </div>
                      <div>
                        <p style={{ fontSize: 10, color: "var(--text-muted)", marginBottom: 4, fontWeight: 600 }}>Hide after</p>
                        <input type="datetime-local" className="input-field" value={link.scheduledEnd || ""}
                          onChange={e => onUpdate({ ...link, scheduledEnd: e.target.value || null })}
                          style={{ fontSize: 12 }} />
                      </div>
                    </div>
                    <p style={{ fontSize: 10, color: "var(--text-subtle)", marginTop: 5 }}>Times are in your local timezone.</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}

interface Props {
  links: LinkItem[];
  onReorder: (links: LinkItem[]) => void;
  onUpdate: (id: string, link: LinkItem) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
}

export const SortableLinkList = memo(function SortableLinkList({ links, onReorder, onUpdate, onDelete, onToggle }: Props) {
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
    return <p style={{ fontSize: 13, color: "var(--text-subtle)", textAlign: "center", padding: "24px 0" }}>No links yet. Add your first one above.</p>;
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={links.map(l => l.id)} strategy={verticalListSortingStrategy}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <AnimatePresence>
            {links.map(link => (
              <SortableLinkRow key={link.id} link={link}
                onUpdate={l => onUpdate(link.id, l)}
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
