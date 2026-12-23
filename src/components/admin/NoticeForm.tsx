"use client";

import { useState, useTransition, type FormEvent } from "react";
import { saveNotice } from "@/app/actions/admin";

interface NoticeFormProps {
  id: number | null;
  initialTitle?: string;
  initialContent?: string;
}

export default function NoticeForm({ id, initialTitle = "", initialContent = "" }: NoticeFormProps) {
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const result = await saveNotice(id, title, content);
      if (result && !result.ok) setError(result.error);
    });
  };

  return (
    <form onSubmit={handleSubmit} className="ad-stack">
      <div className="rd-form-field">
        <label htmlFor="notice-title" className="rd-form-label">제목</label>
        <input id="notice-title" className="rd-form-input" maxLength={200} value={title}
          onChange={(e) => setTitle(e.target.value)} required />
      </div>
      <div className="rd-form-field">
        <label htmlFor="notice-content" className="rd-form-label">내용</label>
        <textarea id="notice-content" className="rd-form-textarea tall" value={content}
          onChange={(e) => setContent(e.target.value)} required />
      </div>
      {error && <div className="rd-form-error">{error}</div>}
      <div className="ad-row">
        <button type="submit" className="ad-btn primary" disabled={pending}>
          {pending ? "저장 중..." : "저장"}
        </button>
      </div>
    </form>
  );
}
