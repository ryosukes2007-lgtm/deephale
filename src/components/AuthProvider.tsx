"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";

type AuthState = { ready: boolean; userId: string | null };

const AuthContext = createContext<AuthState>({ ready: false, userId: null });

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<AuthState>({ ready: false, userId: null });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const profileRes = await fetch("/api/profile");
        if (profileRes.ok) {
          const data = await profileRes.json();
          if (!cancelled) {
            setState({ ready: true, userId: data.id });
            router.refresh();
          }
          return;
        }
        const initRes = await fetch("/api/auth/init", { method: "POST" });
        if (initRes.ok) {
          const data = await initRes.json();
          if (!cancelled) {
            setState({ ready: true, userId: data.userId });
            router.refresh();
          }
        }
      } catch {
        if (!cancelled) setState({ ready: true, userId: null });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  if (!state.ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-navy text-cyan/60">
        <p className="text-sm tracking-wide">読み込み中…</p>
      </div>
    );
  }

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}
