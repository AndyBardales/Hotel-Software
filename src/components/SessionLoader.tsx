"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { useNav } from "@/lib/hotel/store";

export function SessionLoader({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const setUser = useNav((s) => s.setUser);
  const view = useNav((s) => s.view);

  React.useEffect(() => {
    if (status === "authenticated" && session?.user) {
      const u = session.user as any;
      setUser({
        id: u.id as string,
        name: u.name as string,
        email: u.email as string,
        rolNombre: u.rolNombre as any,
        empresaId: u.empresaId as string | null,
        sucursalId: u.sucursalId as string | null,
      });
      if (view === "auth" || view === "public") {
        useNav.getState().goApp("dashboard");
      }
    } else if (status === "unauthenticated" && view === "app") {
      useNav.getState().setView("auth");
      useNav.getState().goAuth("login");
    }
  }, [status, session, setUser, view]);

  return <>{children}</>;
}
