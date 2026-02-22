import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, ChevronDown, CheckCircle2, AlertCircle, Sparkles, Wand2 } from "lucide-react";
import { api } from "../api";

const CATS = ["billing", "technical", "account", "general"];
const PRIS = ["low", "medium", "high", "critical"];
const CC = { billing: "#9333ea", technical: "#2563eb", account: "#16a34a", general: "#71717a" };
const PC = { critical: "#dc2626", high: "#ea580c", medium: "#2563eb", low: "#71717a" };

function Select({ options, value, onChange, colors, placeholder, aiMatch }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    React.useEffect(() => {
        const fn = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener("mousedown", fn);
        return () => document.removeEventListener("mousedown", fn);
    }, []);

    const c = value ? colors[value] : undefined;
    return (
        <div className="sel-wrap" ref={ref}>
            <button type="button" className={`sel-trigger${value ? " chosen" : ""}`} style={c ? { borderColor: c + "55", color: c } : {}} onClick={() => setOpen((o) => !o)}>
                {aiMatch && <Sparkles size={10} />}
                <span style={{ textTransform: "capitalize" }}>{value || placeholder}</span>
                <ChevronDown size={11} style={{ marginLeft: "auto", opacity: 0.5, transform: open ? "rotate(180deg)" : "none", transition: "transform 0.15s" }} />
            </button>
            {open && (
                <div className="sel-menu" role="listbox">
                    {options.map((o) => (
                        <button key={o} type="button" className={`sel-opt${value === o ? " on" : ""}`} onClick={() => { onChange(o); setOpen(false); }}>
                            <span className="sel-dot" style={{ backgroundColor: colors[o] }} />
                            <span style={{ textTransform: "capitalize", flex: 1 }}>{o}</span>
                            {value === o && <CheckCircle2 size={12} style={{ color: colors[o] }} />}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function NewTicketPage({ onCreated }) {
    const navigate = useNavigate();
    const [title, setTitle] = useState("");
    const [desc, setDesc] = useState("");
    const [cat, setCat] = useState("");
    const [pri, setPri] = useState("");
    const [aiCat, setAiCat] = useState(null);
    const [aiPri, setAiPri] = useState(null);
    const [aiLoad, setAiLoad] = useState(false);
    const [aiDone, setAiDone] = useState(false);
    const [aiErr, setAiErr] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [err, setErr] = useState("");

    // User explicitly clicks to get AI suggestion
    const handleAiSuggest = async () => {
        if (desc.trim().length < 15) return;
        setAiLoad(true);
        setAiDone(false);
        setAiErr(false);
        try {
            const r = await api.classifyTicket(desc);
            const sc = r.suggested_category, sp = r.suggested_priority;
            if (!sc && !sp) {
                setAiErr(true);
            } else {
                if (sc) { setAiCat(sc); setCat(sc); }
                if (sp) { setAiPri(sp); setPri(sp); }
                setAiDone(true);
            }
        } catch {
            setAiErr(true);
        } finally {
            setAiLoad(false);
        }
    };

    const submit = async (e) => {
        e.preventDefault();
        if (!title.trim()) { setErr("Enter a title."); return; }
        if (!desc.trim()) { setErr("Describe the issue."); return; }
        if (!cat) { setErr("Select a category."); return; }
        if (!pri) { setErr("Select a priority."); return; }
        setSubmitting(true); setErr("");
        try {
            await api.createTicket({ title: title.trim(), description: desc.trim(), category: cat, priority: pri });
            if (onCreated) onCreated();
            navigate("/tickets");
        } catch (ex) { setErr(ex.message || "Failed. Try again."); } finally { setSubmitting(false); }
    };

    const canAi = desc.trim().length >= 15 && !aiLoad;

    return (
        <div className="new-ticket-page fade-up" style={{ paddingTop: 32, paddingBottom: 60 }}>
            <div className="nt-top">
                <span className="nt-badge"><Sparkles size={11} /> AI-Powered</span>
                <button className="nt-back" onClick={() => navigate(-1)}>
                    <ArrowLeft size={14} /> Back
                </button>
            </div>

            <h1 className="nt-h">New Ticket</h1>
            <p className="nt-p">Describe your issue below. Use the AI button to auto-fill category and priority, or select them manually.</p>

            <form className="nt-form" onSubmit={submit} noValidate>
                {/* Title */}
                <div>
                    <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--text-3)", marginBottom: 6 }}>Title</label>
                    <input className="m-input" placeholder="Brief summary of the issue…" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
                </div>

                {/* Description */}
                <div>
                    <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--text-3)", marginBottom: 6 }}>Description</label>
                    <textarea
                        className="m-textarea"
                        placeholder="Describe your issue in detail…"
                        value={desc}
                        onChange={(e) => { setDesc(e.target.value); setAiDone(false); setAiCat(null); setAiPri(null); setAiErr(false); }}
                        rows={6}
                    />
                </div>

                {/* AI Suggest Button */}
                <div className="ai-suggest-row">
                    <button
                        type="button"
                        className={`ai-suggest-btn${aiDone ? " done" : ""}${aiLoad ? " loading" : ""}`}
                        onClick={handleAiSuggest}
                        disabled={!canAi}
                        title={desc.trim().length < 15 ? "Enter at least 15 characters in description" : "Get AI suggestion for category & priority"}
                    >
                        {aiLoad ? (
                            <><Loader2 size={14} className="spin" /> Analyzing…</>
                        ) : aiDone ? (
                            <><CheckCircle2 size={14} /> AI Applied</>
                        ) : (
                            <><Wand2 size={14} /> Get AI Suggestion</>
                        )}
                    </button>

                    {aiErr && <span className="ai-suggest-err"><AlertCircle size={12} /> AI unavailable — select manually below</span>}
                    {aiDone && <span className="ai-suggest-ok"><CheckCircle2 size={12} /> Filled! You can still change below.</span>}

                    <span className="ai-suggest-hint">
                        {desc.trim().length < 15 ? "Type at least 15 characters to enable AI" : "Or select category & priority manually below"}
                    </span>
                </div>

                {/* Category & Priority selectors — always visible */}
                <div className="classify show">
                    <div className="classify-head">Category & Priority</div>
                    <div className="classify-grid">
                        <div className="classify-field">
                            <label>Category</label>
                            {aiCat && aiDone && (
                                <div className="ai-chip" style={{ background: CC[aiCat] + "14", color: CC[aiCat] }}>
                                    <Sparkles size={9} /> AI: <strong style={{ textTransform: "capitalize" }}>{aiCat}</strong>
                                </div>
                            )}
                            <Select options={CATS} value={cat} onChange={setCat} colors={CC} placeholder="Select category…" aiMatch={cat === aiCat && !!aiCat} />
                        </div>
                        <div className="classify-field">
                            <label>Priority</label>
                            {aiPri && aiDone && (
                                <div className="ai-chip" style={{ background: PC[aiPri] + "14", color: PC[aiPri] }}>
                                    <Sparkles size={9} /> AI: <strong style={{ textTransform: "capitalize" }}>{aiPri}</strong>
                                </div>
                            )}
                            <Select options={PRIS} value={pri} onChange={setPri} colors={PC} placeholder="Select priority…" aiMatch={pri === aiPri && !!aiPri} />
                        </div>
                    </div>
                </div>

                {err && <div className="modal-err"><AlertCircle size={13} />{err}</div>}

                <button type="submit" className="modal-submit" disabled={submitting || !title.trim() || !desc.trim()}>
                    {submitting ? <><Loader2 size={15} className="spin" /> Submitting…</> : "Submit Ticket"}
                </button>
            </form>
        </div>
    );
}
