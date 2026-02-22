import React, { useEffect } from "react";
import { CheckCircle2, X } from "lucide-react";

export default function Toast({ message, type = "success", onDismiss }) {
    useEffect(() => {
        const t = setTimeout(onDismiss, 3500);
        return () => clearTimeout(t);
    }, [onDismiss]);

    return (
        <div className={`toast ${type === "success" ? "toast-ok" : "toast-err"}`} role="alert">
            {type === "success" ? <CheckCircle2 size={15} /> : <X size={15} />}
            <span className="toast-msg">{message}</span>
            <button className="toast-dismiss" onClick={onDismiss} aria-label="Dismiss">
                <X size={12} />
            </button>
        </div>
    );
}
