"use client";

import { useAuthStore, useChatStore } from "@/lib/store";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { LogOut, Phone, Users, Settings } from "lucide-react";

export default function Sidebar() {
  const { user, logout } = useAuthStore();
  const { onlineUsers } = useChatStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const initials = user?.username
    ? user.username.slice(0, 2).toUpperCase()
    : "??";

  return (
    <div className="w-16 bg-[#0a0a0a] flex flex-col items-center py-3 gap-2 border-r border-white/5">
      {/* Logo / Home */}
      <button
        onClick={() => router.push("/channels")}
        className="w-10 h-10 rounded-xl hover:scale-105 transition-all duration-200 flex items-center justify-center overflow-hidden"
      >
        <Image src="/logo.png" alt="BaathKaro" width={40} height={40} className="rounded-xl" />
      </button>

      <div className="w-8 h-px bg-white/10 rounded-full my-1" />

      {/* Action Icons */}
      <button className="w-10 h-10 bg-white/5 hover:bg-white/10 rounded-xl transition-all duration-200 flex items-center justify-center text-white/60 hover:text-white">
        <Phone className="w-4 h-4" />
      </button>

      <button className="w-10 h-10 bg-white/5 hover:bg-white/10 rounded-xl transition-all duration-200 flex items-center justify-center text-white/60 hover:text-white">
        <Users className="w-4 h-4" />
      </button>

      {/* Spacer */}
      <div className="flex-1" />

      {/* User Avatar */}
      <div className="relative group">
        <button className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold text-xs">
          {initials}
        </button>
        {/* Tooltip */}
        <div className="absolute left-14 top-0 bg-[#1a1a1a] rounded-lg p-3 shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 w-48 border border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold text-xs">
              {initials}
            </div>
            <div>
              <div className="font-medium text-white text-xs">
                {user?.username}
              </div>
              <div className="text-[10px] text-white/40">{user?.email}</div>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-white/10 space-y-1">
            <button className="w-full text-left text-xs text-white/60 hover:text-white px-2 py-1 rounded transition-colors">
              <Settings className="w-3 h-3 inline mr-1" /> Settings
            </button>
            <button
              onClick={handleLogout}
              className="w-full text-left text-xs text-red-400 hover:bg-red-500/10 px-2 py-1 rounded transition-colors"
            >
              <LogOut className="w-3 h-3 inline mr-1" /> Log Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
