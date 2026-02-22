import React, { useState, useCallback, useEffect } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import { api } from "./api";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Toast from "./components/Toast";
import HomePage from "./pages/HomePage";
import TicketsPage from "./pages/TicketsPage";
import DashboardPage from "./pages/DashboardPage";
import NewTicketPage from "./pages/NewTicketPage";

export default function App() {
    const navigate = useNavigate();
    const [toast, setToast] = useState(null);
    const [tickets, setTickets] = useState([]);
    const [tLoad, setTLoad] = useState(true);
    const [tErr, setTErr] = useState(null);
    const [stats, setStats] = useState(null);
    const [sLoad, setSLoad] = useState(true);
    const [filters, setFilters] = useState({ category: "", priority: "", status: "", search: "" });

    const fetchTickets = useCallback(async (f) => {
        setTLoad(true); setTErr(null);
        try { setTickets(await api.listTickets(f)); }
        catch { setTErr("Failed to load tickets."); }
        finally { setTLoad(false); }
    }, []);

    const fetchStats = useCallback(async () => {
        setSLoad(true);
        try { setStats(await api.getStats()); }
        catch { setStats(null); }
        finally { setSLoad(false); }
    }, []);

    useEffect(() => { fetchTickets(filters); }, [filters, fetchTickets]);
    useEffect(() => { fetchStats(); }, [fetchStats]);

    const onCreated = useCallback(() => {
        fetchTickets(filters); fetchStats();
        setToast({ message: "Ticket submitted successfully", type: "success" });
    }, [filters, fetchTickets, fetchStats]);

    const onUpdated = useCallback(() => {
        fetchTickets(filters);
        fetchStats();
    }, [filters, fetchTickets, fetchStats]);

    const goNew = useCallback(() => navigate("/new"), [navigate]);

    return (
        <>
            <Header onNewTicket={goNew} />
            <main style={{ minHeight: "calc(100vh - 180px)" }}>
                <Routes>
                    <Route path="/" element={<HomePage onNewTicket={goNew} />} />
                    <Route path="/tickets" element={<TicketsPage tickets={tickets} loading={tLoad} error={tErr} filters={filters} onFiltersChange={setFilters} onTicketUpdated={onUpdated} />} />
                    <Route path="/dashboard" element={<DashboardPage stats={stats} loading={sLoad} />} />
                    <Route path="/new" element={<NewTicketPage onCreated={onCreated} />} />
                </Routes>
            </main>
            <Footer />
            {toast && <Toast message={toast.message} type={toast.type} onDismiss={() => setToast(null)} />}
        </>
    );
}
