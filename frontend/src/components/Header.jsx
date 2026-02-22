import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Headphones, Plus, Sun, Moon } from "lucide-react";

const NAV = [
    { label: "Home", to: "/" },
    { label: "Tickets", to: "/tickets" },
    { label: "Dashboard", to: "/dashboard" },
];

export default function Header({ onNewTicket }) {
    const { pathname } = useLocation();
    const [dark, setDark] = useState(
        () => document.documentElement.getAttribute("data-theme") === "dark"
    );

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
        localStorage.setItem("theme", dark ? "dark" : "light");
    }, [dark]);

    return (
        <header className="header">
            <div className="container header-inner">
                <div className="header-left">
                    <Link to="/" className="header-logo">
                        <span className="header-logo-mark">
                            <Headphones size={14} strokeWidth={2.5} />
                        </span>
                        <span className="header-logo-text">SupportDesk</span>
                    </Link>
                    <nav className="header-nav">
                        {NAV.map((n) => (
                            <Link
                                key={n.to}
                                to={n.to}
                                className={`header-nav-link${pathname === n.to ? " active" : ""}`}
                            >
                                {n.label}
                            </Link>
                        ))}
                    </nav>
                </div>
                <div className="header-right">
                    <button
                        className="header-theme-btn"
                        onClick={() => setDark((d) => !d)}
                        aria-label="Toggle theme"
                        title={dark ? "Switch to light" : "Switch to dark"}
                    >
                        {dark ? <Sun size={16} /> : <Moon size={16} />}
                    </button>
                    <Link to="/new" className="header-new-btn">
                        <Plus size={14} strokeWidth={2.5} /> New Ticket
                    </Link>
                </div>
            </div>
        </header>
    );
}
