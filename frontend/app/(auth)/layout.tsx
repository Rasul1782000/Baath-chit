"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { token, loadUser } = useAuthStore();

  useEffect(() => {
    if (token) {
      router.push("/channels");
      return;
    }
    loadUser();
  }, [token, router, loadUser]);

  return <>{children}</>;
}
