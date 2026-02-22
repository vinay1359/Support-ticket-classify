import React from "react";
import { Search } from "lucide-react";

const STATUS = [{ l: "All", v: "" }, { l: "Open", v: "open" }, { l: "In Progress", v: "in_progress" }, { l: "Resolved", v: "resolved" }];
const CATS = [{ l: "All", v: "" }, { l: "Billing", v: "billing" }, { l: "Technical", v: "technical" }, { l: "Account", v: "account" }, { l: "General", v: "general" }];
const PRIS = [{ l: "All", v: "" }, { l: "Critical", v: "critical" }, { l: "High", v: "high" }, { l: "Medium", v: "medium" }, { l: "Low", v: "low" }];

export default function FilterBar({ filters, onChange }) {
    const set = (k, v) => onChange({ ...filters, [k]: v });

    return (
        <div className="filters">
            <div className="filter-grp">
                <span className="filter-label">Status</span>
                {STATUS.map((o) => (
                    <button key={o.v} className={`filter-pill${filters.status === o.v ? " active" : ""}`} onClick={() => set("status", o.v)}>{o.l}</button>
                ))}
            </div>
            <div className="filter-sep" />
            <div className="filter-grp">
                <span className="filter-label">Category</span>
                {CATS.map((o) => (
                    <button key={o.v} className={`filter-pill${filters.category === o.v ? " active" : ""}`} onClick={() => set("category", o.v)}>{o.l}</button>
                ))}
            </div>
            <div className="filter-sep" />
            <div className="filter-grp">
                <span className="filter-label">Priority</span>
                {PRIS.map((o) => (
                    <button key={o.v} className={`filter-pill${filters.priority === o.v ? " active" : ""}`} onClick={() => set("priority", o.v)}>{o.l}</button>
                ))}
            </div>
            <div className="filter-search">
                <Search size={14} className="filter-search-icon" />
                <input placeholder="Search…" value={filters.search || ""} onChange={(e) => set("search", e.target.value)} />
            </div>
        </div>
    );
}
