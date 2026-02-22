import React from "react";
import StatsCard from "../components/StatsCard";

export default function DashboardPage({ stats, loading }) {
    return (
        <div className="container">
            <div className="page-header">
                <div className="page-header-row">
                    <div>
                        <h1 className="page-title">Dashboard</h1>
                        <p className="page-sub">Overview of your support operations</p>
                    </div>
                </div>
            </div>
            <StatsCard stats={stats} loading={loading} />
        </div>
    );
}
