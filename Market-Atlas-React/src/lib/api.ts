const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!response.ok) {
      const result = await response.json().catch(() => ({}));

      throw new Error(result.error || `Request failed: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
}

export const reportAPI = {
  getAll: () => request<unknown[]>("/reports"),

  create: (data: unknown) =>
    request<unknown>("/reports", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string, data: unknown) =>
    request<unknown>(`/reports/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    request<{ success: boolean }>(`/reports/${id}`, {
      method: "DELETE",
    }),
};

export const templateAPI = {
  getAll: () => request<unknown[]>("/templates"),

  create: (data: unknown) =>
    request<unknown>("/templates", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string, data: unknown) =>
    request<unknown>(`/templates/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    request<{ success: boolean }>(`/templates/${id}`, {
      method: "DELETE",
    }),
};
