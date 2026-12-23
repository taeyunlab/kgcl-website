"use client";

import { useState, useTransition, type FormEvent } from "react";
import { changeAdminPassword } from "@/app/actions/admin";

const FIELDS = [
  { key: "current", label: "현재 비밀번호", autoComplete: "current-password" },
  { key: "next", label: "새 비밀번호 (8자 이상)", autoComplete: "new-password" },
  { key: "confirm", label: "새 비밀번호 확인", autoComplete: "new-password" },
] as const;
const EMPTY = { current: "", next: "", confirm: "" };

export default function PasswordForm() {
  const [form, setForm] = useState(EMPTY);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (form.next !== form.confirm) {
      setMessage("새 비밀번호 확인이 일치하지 않습니다.");
      return;
    }
    startTransition(async () => {
      const result = await changeAdminPassword(form.current, form.next);
      setMessage(result.ok ? result.message : result.error);
      if (result.ok) setForm(EMPTY);
    });
  };

  return (
    <form onSubmit={handleSubmit} className="ad-stack narrow">
      {FIELDS.map((field) => (
        <div key={field.key} className="rd-form-field">
          <label htmlFor={`pw-${field.key}`} className="rd-form-label">{field.label}</label>
          <input id={`pw-${field.key}`} type="password" className="rd-form-input" autoComplete={field.autoComplete}
            value={form[field.key]} onChange={(e) => setForm({ ...form, [field.key]: e.target.value })} required />
        </div>
      ))}
      <div className="ad-row">
        <button type="submit" className="ad-btn primary" disabled={pending}>
          {pending ? "변경 중..." : "비밀번호 변경"}
        </button>
        {message && <span role="status">{message}</span>}
      </div>
    </form>
  );
}
