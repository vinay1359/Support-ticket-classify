import React, { useEffect, useRef } from "react";

const M = [
    { key: "total_tickets", label: "Total Tickets", color: "#6366f1" },
    { key: "open_tickets", label: "Open", color: "#ea580c" },
    { key: "avg_tickets_per_day", label: "Avg / Day", color: "#16a34a" },
    { key: "critical_count", label: "Critical", color: "#dc2626" },
];

const PB = [
    { key: "critical", label: "Critical", color: "#dc2626" },
    { key: "high", label: "High", color: "#ea580c" },
    { key: "medium", label: "Medium", color: "#2563eb" },
    { key: "low", label: "Low", color: "#71717a" },
];

const CB = [
    { key: "technical", label: "Technical", color: "#2563eb" },
    { key: "billing", label: "Billing", color: "#9333ea" },
    { key: "account", label: "Account", color: "#16a34a" },
    { key: "general", label: "General", color: "#71717a" },
];

function Bars({ items, data, total, loading }) {
    const ref = useRef(null);
    useEffect(() => {
        if (!ref.current || loading) return;
        const fills = ref.current.querySelectorAll(".bar-fill");
        fills.forEach((el) => { el.style.width = "0%"; });
        const id = setTimeout(() => { fills.forEach((el) => { el.style.width = el.dataset.w; }); }, 80);
        return () => clearTimeout(id);
    }, [data, loading]);

    return (
        <div className="bar-list" ref={ref}>
            {items.map((it) => {
                const n = data?.[it.key] ?? 0;
                const pct = total > 0 ? Math.round((n / total) * 100) : 0;
                return (
                    <div key={it.key} className="bar-item">
                        <div className="bar-info"><span className="bar-name">{it.label}</span><span className="bar-count">{loading ? "—" : n}</span></div>
                        <div className="bar-track"><div className="bar-fill" data-w={pct + "%"} style={{ backgroundColor: it.color, width: "0%" }} /></div>
                        <span className="bar-pct">{loading ? "" : pct + "%"}</span>
                    </div>
                );
            })}
        </div>
    );
}

export default function StatsCard({ stats, loading }) {
    const total = stats?.total_tickets ?? 0;
    const vals = {
        total_tickets: stats?.total_tickets,
        open_tickets: stats?.open_tickets,
        avg_tickets_per_day: stats?.avg_tickets_per_day,
        critical_count: stats?.priority_breakdown?.critical,
    };

    return (
        <>
            <div className="stats-cards">
                {M.map((m) => {
                    const v = vals[m.key];
                    const d = loading ? "—" : (typeof v === "number" && !Number.isInteger(v) ? v.toFixed(1) : (v ?? 0));
                    return (
                        <div key={m.key} className="stat-card">
                            <div className="stat-card-label">{m.label}</div>
                            <div className="stat-card-value">{d}</div>
                            <div className="stat-card-indicator" style={{ backgroundColor: m.color }} />
                        </div>
                    );
                })}
            </div>
            <div className="charts-row">
                <div className="chart-card">
                    <h3 className="chart-title">Priority Breakdown</h3>
                    <p className="chart-sub">By urgency level</p>
                    <Bars items={PB} data={stats?.priority_breakdown} total={total} loading={loading} />
                </div>
                <div className="chart-card">
                    <h3 className="chart-title">Category Breakdown</h3>
                    <p className="chart-sub">By issue type</p>
                    <Bars items={CB} data={stats?.category_breakdown} total={total} loading={loading} />
                </div>
            </div>
        </>
    );
}
