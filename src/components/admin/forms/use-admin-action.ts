"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { AdminActionResult } from "@/lib/actions/admin/result";

// Lance une Server Action de l'Admin, affiche le résultat et recharge les données de la page en cas de succès
export function useAdminAction() {
  const router = useRouter();
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<AdminActionResult>, onSuccess?: () => void) {
    startTransition(async () => {
      const result = await action();
      setStatus({ ok: result.ok, message: result.message });
      if (result.ok) {
        onSuccess?.();
        router.refresh();
      }
    });
  }

  return { status, setStatus, pending, run };
}
