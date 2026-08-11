const API_BASE = process.env.NEXT_PUBLIC_API_URL || "";

interface ApiOptions {
  method?: string;
  body?: any;
  token?: string;
}

export async function apiFetch<T>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<T> {
  const { method = "GET", body, token } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data: any;
  const contentType = res.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    data = await res.json();
  } else {
    data = { message: await res.text() };
  }

  if (!res.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data as T;
}

export interface User {
  id: string;
  username: string;
  email: string;
  avatar_url: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Channel {
  id: string;
  name: string;
  description: string | null;
  created_by: string;
  created_at: string;
}

export interface Message {
  id: string;
  channel_id: string;
  content: string;
  username: string;
  avatar_url: string | null;
  created_at: string;
}

// Authentication endpoints (public)
export const authApi = {
  register: (data: { username: string; email: string; password: string }) =>
    apiFetch<AuthResponse>("/api/auth/register", { method: "POST", body: data }),

  login: (data: { email: string; password: string }) =>
    apiFetch<AuthResponse>("/api/auth/login", { method: "POST", body: data }),

  forgotPassword: (data: { email: string }) =>
    apiFetch<{ message: string; reset_token?: string }>(
      "/api/auth/forgot-password",
      { method: "POST", body: data }
    ),

  resetPassword: (data: { token: string; new_password: string }) =>
    apiFetch<{ message: string }>("/api/auth/reset-password", {
      method: "POST",
      body: data,
    }),

  getMe: (token: string) => apiFetch<User>("/api/users/me", { token }),
};

// Chat endpoints (protected)
export const chatApi = {
  getChannels: (token: string) =>
    apiFetch<Channel[]>("/api/chats", { token }),

  createChannel: (token: string, data: { name: string; description?: string }) =>
    apiFetch<Channel>("/api/chats", { method: "POST", body: data, token }),

  getMessages: (token: string, channelId: string) =>
    apiFetch<Message[]>(`/api/messages/${channelId}`, { token }),

  sendMessage: (token: string, channelId: string, content: string) =>
    apiFetch<Message>(`/api/messages/${channelId}`, {
      method: "POST",
      body: { channel_id: channelId, content },
      token,
    }),
};
