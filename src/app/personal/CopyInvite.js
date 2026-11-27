"use client";

import { useRef, useState } from "react";

export default function CopyInvite({ path }) {
  const input = useRef(null);
  const [status, setStatus] = useState("");

  async function copy() {
    const url = new URL(path, window.location.origin).href;
    input.current.value = url;
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Copied");
    } catch {
      input.current.focus();
      input.current.select();
      setStatus("Link selected");
    }
  }

  return (
    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
      <input
        ref={input}
        aria-label="Booking link"
        className="min-w-0 flex-1 basis-32 border-2 border-ink bg-white px-2 py-1 font-sans text-sm"
        defaultValue={path}
        onFocus={(event) => {
          event.currentTarget.value = new URL(path, window.location.origin).href;
          event.currentTarget.select();
        }}
        readOnly
      />
      <button type="button" onClick={copy} className="px-btn bg-sun">Copy link</button>
      <span role="status" className="sr-only">{status}</span>
      {status && <span aria-hidden className="font-term text-base">{status}</span>}
    </div>
  );
}
