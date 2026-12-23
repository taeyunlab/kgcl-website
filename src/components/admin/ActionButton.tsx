"use client";

import { useState, useTransition } from "react";

interface ActionButtonProps {
  action: () => Promise<{ ok: true; message: string } | { ok: false; error: string }>;
  confirm: string;
  children: string;
  danger?: boolean;
}

/** 확인 창을 띄운 뒤 관리자 액션을 실행하고 결과를 옆에 보여 줍니다. */
export default function ActionButton({ action, confirm, children, danger }: ActionButtonProps) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  return (
    <span className="ad-action">
      <button
        type="button"
        className={`ad-btn${danger ? " danger" : ""}`}
        disabled={pending}
        onClick={() => {
          if (!window.confirm(confirm)) return;
          startTransition(async () => {
            const result = await action();
            setMessage(result.ok ? result.message : result.error);
          });
        }}
      >
        {pending ? "처리 중..." : children}
      </button>
      {message && <span role="status">{message}</span>}
    </span>
  );
}
