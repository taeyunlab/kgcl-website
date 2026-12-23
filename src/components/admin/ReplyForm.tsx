"use client";

import { useState, useTransition, type FormEvent } from "react";
import { saveReply } from "@/app/actions/admin";

export default function ReplyForm({ inquiryId, initial }: { inquiryId: number; initial: string }) {
  const [content, setContent] = useState(initial);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const result = await saveReply(inquiryId, content);
      setMessage(result.ok ? result.message : result.error);
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="reply" className="rd-form-label">답변</label>
      <textarea
        id="reply"
        className="rd-form-textarea"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        required
      />
      <p className="rd-form-hint">답변은 비밀글로 등록되어 문의 작성자와 관리자만 볼 수 있습니다.</p>
      <div className="ad-row">
        <button type="submit" className="ad-btn primary" disabled={pending}>
          {pending ? "저장 중..." : initial ? "답변 수정" : "답변 등록"}
        </button>
        {message && <span role="status">{message}</span>}
      </div>
    </form>
  );
}
