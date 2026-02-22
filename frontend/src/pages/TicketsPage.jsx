import React from "react";
import FilterBar from "../components/FilterBar";
import TicketCard from "../components/TicketCard";

export default function TicketsPage({ tickets, loading, error, filters, onFiltersChange, onTicketUpdated }) {
    return (
        <div className="container">
            <div className="page-header">
                <div className="page-header-row">
                    <div>
                        <h1 className="page-title">Tickets</h1>
                        <p className="page-sub">Browse, filter, and manage all support tickets</p>
                    </div>
                    <span className="page-count">{tickets.length} tickets</span>
                </div>
            </div>

            <FilterBar filters={filters} onChange={onFiltersChange} />

            {loading && (
                <div className="tickets-list">
                    {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton" style={{ animationDelay: `${i * 0.1}s` }} />)}
                </div>
            )}

            {!loading && error && (
                <div className="empty">
                    <h3>Something went wrong</h3>
                    <p>{error}</p>
                </div>
            )}

            {!loading && !error && tickets.length === 0 && (
                <div className="empty">
                    <h3>No tickets found</h3>
                    <p>Try adjusting your filters or submit a new ticket.</p>
                </div>
            )}

            {!loading && !error && tickets.length > 0 && (
                <div className="tickets-list">
                    {tickets.map((t, i) => (
                        <div key={t.id} className="fade-up" style={{ animationDelay: `${i * 0.03}s` }}>
                            <TicketCard ticket={t} onUpdated={onTicketUpdated} />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
