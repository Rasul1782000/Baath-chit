import { create } from "zustand";
import { User, Channel, Message, authApi, chatApi } from "./api";

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  loadUser: () => Promise<void>;
  setError: (error: string | null) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: typeof window !== "undefined" ? localStorage.getItem("token") : null,
  isLoading: true,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await authApi.login({ email, password });
      localStorage.setItem("token", res.token);
      set({ user: res.user, token: res.token, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || "Login failed", isLoading: false });
      throw err;
    }
  },

  register: async (username, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await authApi.register({ username, email, password });
      localStorage.setItem("token", res.token);
      set({ user: res.user, token: res.token, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || "Registration failed", isLoading: false });
      throw err;
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    set({ user: null, token: null, isLoading: false });
  },

  loadUser: async () => {
    const token = get().token;
    if (!token) {
      set({ isLoading: false });
      return;
    }
    try {
      const user = await authApi.getMe(token);
      set({ user, isLoading: false });
    } catch {
      localStorage.removeItem("token");
      set({ user: null, token: null, isLoading: false });
    }
  },

  setError: (error) => set({ error }),
}));

interface ChatState {
  channels: Channel[];
  activeChannel: Channel | null;
  messages: Message[];
  onlineUsers: string[];
  ws: WebSocket | null;
  typingUsers: string[];
  wsConnected: boolean;
  isLoadingChannels: boolean;
  loadChannels: () => Promise<void>;
  setActiveChannel: (channel: Channel) => void;
  loadMessages: (channelId: string) => Promise<void>;
  sendMessage: (channelId: string, content: string) => void;
  connectWebSocket: () => void;
  disconnectWebSocket: () => void;
  addMessage: (message: Message) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  channels: [],
  activeChannel: null,
  messages: [],
  onlineUsers: [],
  ws: null,
  typingUsers: [],
  wsConnected: false,
  isLoadingChannels: false,

  loadChannels: async () => {
    const token = useAuthStore.getState().token;
    if (!token) return;
    set({ isLoadingChannels: true });
    try {
      const channels = await chatApi.getChannels(token);
      set({ channels, isLoadingChannels: false });
    } catch (err) {
      console.error("Failed to load channels", err);
      set({ isLoadingChannels: false });
    }
  },

  setActiveChannel: (channel) => {
    set({ activeChannel: channel, messages: [] });
    get().loadMessages(channel.id);
  },

  loadMessages: async (channelId) => {
    const token = useAuthStore.getState().token;
    if (!token) return;
    try {
      const messages = await chatApi.getMessages(token, channelId);
      set({ messages });
    } catch (err) {
      console.error("Failed to load messages", err);
    }
  },

  sendMessage: (channelId, content) => {
    const ws = get().ws;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;

    ws.send(
      JSON.stringify({
        type: "message",
        channel_id: channelId,
        content,
      })
    );
  },

  connectWebSocket: () => {
    const token = useAuthStore.getState().token;
    if (!token) return;

    const state = get();
    if (state.ws && state.ws.readyState === WebSocket.OPEN) return;

    const wsUrl =
      (process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:3001") + "/ws";

    try {
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        ws.send(JSON.stringify({ token }));
        set({ ws, wsConnected: true });
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const state = get();

          switch (data.type) {
            case "message":
              if (state.activeChannel?.id === data.data.channel_id) {
                set({ messages: [...state.messages, data.data] });
              }
              break;
            case "typing":
              if (
                data.data.channel_id === state.activeChannel?.id &&
                !state.typingUsers.includes(data.data.username)
              ) {
                set({
                  typingUsers: [...state.typingUsers, data.data.username],
                });
                setTimeout(() => {
                  set({
                    typingUsers: get().typingUsers.filter(
                      (u) => u !== data.data.username
                    ),
                  });
                }, 3000);
              }
              break;
            case "user_joined":
              if (!state.onlineUsers.includes(data.data.user_id)) {
                set({ onlineUsers: [...state.onlineUsers, data.data.user_id] });
              }
              break;
            case "user_left":
              set({
                onlineUsers: state.onlineUsers.filter(
                  (u) => u !== data.data.user_id
                ),
              });
              break;
          }
        } catch (e) {
          console.error("Failed to parse WS message", e);
        }
      };

      ws.onclose = () => {
        set({ ws: null, wsConnected: false });
      };

      ws.onerror = () => {
        set({ ws: null, wsConnected: false });
      };
    } catch (err) {
      console.error("WebSocket connection error", err);
    }
  },

  disconnectWebSocket: () => {
    const ws = get().ws;
    if (ws) {
      ws.close();
      set({ ws: null, wsConnected: false });
    }
  },

  addMessage: (message) => {
    set({ messages: [...get().messages, message] });
  },
}));
