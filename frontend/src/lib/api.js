const API_BASE = process.env.NEXT_PUBLIC_API_URL;

export const apiFetch = (path, options = {}) => {
    return fetch(`${API_BASE}${path}`, {
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {}),
        },
        ...options,
    });
};
