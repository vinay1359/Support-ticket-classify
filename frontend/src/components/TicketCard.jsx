import React, { useState, useCallback } from "react";
import { ChevronDown, ChevronUp, Clock, Loader2 } from "lucide-react";
import { api } from "../api";

const PRI = { critical: "#dc2626", high: "#ea580c", medium: "#2563eb", low: "#71717a" };
const CAT = { billing: { bg: "rgba(147,51,234,0.1)", fg: "#9333ea" }, technical: { bg: "rgba(37,99,235,0.1)", fg: "#2563eb" }, account: { bg: "rgba(22,163,74,0.1)", fg: "#16a34a" }, general: { bg: "rgba(113,113,122,0.1)", fg: "#71717a" } };
const ST = {
    open: { bg: "rgba(99,102,241,0.1)", fg: "#6366f1", l: "Open" },
    in_progress: { bg: "rgba(234,88,12,0.1)", fg: "#ea580c", l: "In Progress" },
    resolved: { bg: "rgba(22,163,74,0.1)", fg: "#16a34a", l: "Resolved" },
    closed: { bg: "rgba(113,113,122,0.1)", fg: "#71717a", l: "Closed" },
};
const STS = ["open", "in_progress", "resolved", "closed"];

function formatTime(d) {
    const date = new Date(d);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();

    if (isToday) {
        return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    }

    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) {
        return "Yesterday, " + date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    }

    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function fullDate(d) {
    return new Date(d).toLocaleString("en-US", {
        weekday: "short", month: "short", day: "numeric", year: "numeric",
        hour: "numeric", minute: "2-digit",
    });
}

export default function TicketCard({ ticket, onUpdated }) {
    const [exp, setExp] = useState(false);
    const [status, setStatus] = useState(ticket.status);
    const [saving, setSaving] = useState(false);

    const pc = PRI[ticket.priority] || "#71717a";
    const cc = CAT[ticket.category] || CAT.general;
    const sc = ST[status] || ST.open;

    const change = useCallback(async (ns) => {
        if (ns === status || saving) return;
        setSaving(true);
        try {
            const r = await api.patchTicket(ticket.id, { status: ns });
            setStatus(r.status || ns);
            if (onUpdated) onUpdated({ ...ticket, status: r.status || ns });
        } catch { } finally { setSaving(false); }
    }, [status, saving, ticket, onUpdated]);

    return (
        <article className={`ticket-card${exp ? " open" : ""}`}>
            <div className="ticket-bar" style={{ background: pc }} />
            <div className="ticket-body">
                <div className="ticket-top">
                    <div className="ticket-info">
                        <h3 className="ticket-title">{ticket.title}</h3>
                        {!exp && <p className="ticket-desc-trunc">{ticket.description}</p>}
                    </div>
                    <div className="ticket-right">
                        <span className="ticket-status-badge" style={{ background: sc.bg, color: sc.fg }}>{sc.l}</span>
                        <button className="ticket-toggle" onClick={() => setExp((e) => !e)} aria-label={exp ? "Collapse" : "Expand"}>
                            {exp ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                    </div>
                </div>
                <div className="ticket-meta">
                    <span className="ticket-pill" style={{ background: cc.bg, color: cc.fg }}>{ticket.category}</span>
                    <span className="ticket-pill" style={{ background: pc + "18", color: pc }}>{ticket.priority}</span>
                    <span className="ticket-time" title={fullDate(ticket.created_at)}>
                        <Clock size={11} />{formatTime(ticket.created_at)}
                    </span>
                </div>
                {exp && (
                    <div className="ticket-expand">
                        <div className="ticket-full-desc">{ticket.description}</div>
                        <div className="ticket-status-bar">
                            <span className="ticket-status-lbl">Status</span>
                            {STS.map((s) => {
                                const sm = ST[s]; const on = status === s;
                                return (
                                    <button key={s} className="status-opt" disabled={saving}
                                        style={on ? { background: sm.fg, color: "#fff", borderColor: sm.fg } : { background: "transparent", color: sm.fg, borderColor: sm.fg + "44" }}
                                        onClick={() => change(s)}
                                    >
                                        {saving && on && <Loader2 size={11} className="spin" />}{sm.l}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </article>
    );
}
