"use client";

import { useAction } from "@/hooks/useAction";

export default function ActionButton({ url, method = "PUT", body, children, confirm, prompt, success = "Done", redirect, className = "btn-secondary" }) {
  const { run, pending } = useAction();

  function handleClick() {
    if (confirm && !window.confirm(confirm)) return;
    let payload = body;
    if (prompt) {
      const note = window.prompt(prompt);
      if (note === null) return;
      payload = { ...body, note };
    }
    run(url, { method, body: payload, success, redirect });
  }
  return <button type="button" className={className} disabled={pending} onClick={handleClick}>{children}</button>;
}
