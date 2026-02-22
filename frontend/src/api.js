async function request(path, options = {}) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const error = new Error(body.detail || "Request failed");
    error.status = response.status;
    error.body = body;
    throw error;
  }

  return response.json();
}

export const api = {
  listTickets(params = {}) {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== "" && v !== null && v !== undefined))
    ).toString();
    return request(`/api/tickets/${qs ? `?${qs}` : ""}`);
  },

  createTicket(data) {
    return request("/api/tickets/", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  patchTicket(id, data) {
    return request(`/api/tickets/${id}/`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  getStats() {
    return request("/api/tickets/stats/");
  },

  classifyTicket(description) {
    return request("/api/tickets/classify/", {
      method: "POST",
      body: JSON.stringify({ description }),
    });
  },
};
