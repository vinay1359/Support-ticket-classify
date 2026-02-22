import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
    return (
        <footer className="footer">
            <div className="container footer-inner">
                <div className="footer-left">
                    <span className="footer-brand">SupportDesk</span>
                    <span className="footer-copy">
                        &copy; {new Date().getFullYear()} &middot; AI-powered ticket management
                    </span>
                </div>
                <div className="footer-links">
                    <Link to="/" className="footer-link">Home</Link>
                    <Link to="/tickets" className="footer-link">Tickets</Link>
                    <Link to="/dashboard" className="footer-link">Dashboard</Link>
                </div>
            </div>
        </footer>
    );
}
