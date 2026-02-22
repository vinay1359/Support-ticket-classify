import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Zap, BarChart3, Shield, Brain, Layers } from "lucide-react";

const FEATURES = [
    { icon: <Brain size={18} />, bg: "var(--accent-ghost)", color: "var(--accent)", title: "AI Classification", desc: "LLM automatically categorizes your ticket and suggests a priority level from the description." },
    { icon: <Zap size={18} />, bg: "rgba(234,88,12,0.08)", color: "#ea580c", title: "Instant Prioritization", desc: "Critical issues surface immediately. AI detects urgency so nothing slips through." },
    { icon: <BarChart3 size={18} />, bg: "rgba(22,163,74,0.08)", color: "#16a34a", title: "Live Dashboard", desc: "Real-time stats on ticket volume, categories, and priorities with animated charts." },
    { icon: <Shield size={18} />, bg: "rgba(220,38,38,0.08)", color: "#dc2626", title: "Smart Routing", desc: "Tickets route to the right team based on category — billing, technical, account." },
    { icon: <Layers size={18} />, bg: "rgba(147,51,234,0.08)", color: "#9333ea", title: "Filter & Search", desc: "Pill-based filters for status, category, and priority. Full-text search across tickets." },
    { icon: <Sparkles size={18} />, bg: "rgba(37,99,235,0.08)", color: "#2563eb", title: "Override Control", desc: "AI suggests, you decide. Accept AI recommendations or override with your own values." },
];

export default function HomePage({ onNewTicket }) {
    return (
        <div className="container">
            {/* Hero */}
            <section className="hero">
                <div className="hero-badge">
                    <span className="hero-badge-dot" />
                    AI-powered ticket management
                </div>
                <h1 className="hero-title">
                    Support tickets,<br /><span className="hero-accent">intelligently sorted.</span>
                </h1>
                <p className="hero-sub">
                    Submit a ticket, let the AI classify category and priority instantly. Review, override, and track resolution — all in one place.
                </p>
                <div className="hero-ctas">
                    <button className="btn-primary" onClick={onNewTicket}>
                        <Sparkles size={14} /> Submit a Ticket
                    </button>
                    <Link to="/tickets" className="btn-outline">
                        Browse Tickets <ArrowRight size={14} />
                    </Link>
                </div>

                {/* Preview card */}
                <div className="hero-preview">
                    <div className="preview-label">Example Ticket</div>
                    <div className="preview-title">Payment not processing on checkout</div>
                    <div className="preview-desc">
                        After entering card details, the page spins for 30 seconds then shows "Transaction failed." Multiple customers affected.
                    </div>
                    <div className="preview-tags">
                        <span className="preview-tag" style={{ background: "rgba(147,51,234,0.1)", color: "#9333ea" }}>billing</span>
                        <span className="preview-tag" style={{ background: "rgba(220,38,38,0.1)", color: "#dc2626" }}>critical</span>
                        <span className="preview-tag" style={{ background: "rgba(99,102,241,0.1)", color: "#6366f1" }}>open</span>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="features">
                <p className="features-label">Features</p>
                <h2 className="features-heading">Everything you need to manage support</h2>
                <div className="features-grid">
                    {FEATURES.map((f, i) => (
                        <div key={i} className="feature-card fade-up" style={{ animationDelay: `${i * 0.05}s` }}>
                            <div className="feature-icon" style={{ background: f.bg, color: f.color }}>{f.icon}</div>
                            <h3 className="feature-title">{f.title}</h3>
                            <p className="feature-desc">{f.desc}</p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
