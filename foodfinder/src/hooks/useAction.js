"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiRequest } from "@/utils/client";

/** Calls an API route with loading state, toasts and data refresh. */
export function useAction() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function run(url, { method = "POST", body, success, redirect } = {}) {
    setPending(true);
    try {
      const data = await apiRequest(url, method, body);
      if (success || data.message) toast.success(data.message || success);
      const target = data.redirect || redirect;
      if (target) router.push(target);
      router.refresh();
      return data;
    } catch (error) {
      toast.error(error.message);
      return null;
    } finally {
      setPending(false);
    }
  }
  return { run, pending };
}
