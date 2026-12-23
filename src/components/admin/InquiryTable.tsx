"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { deleteInquiries } from "@/app/actions/admin";
import type { AdminInquiry } from "@/data/admin";

export default function InquiryTable({ items }: { items: AdminInquiry[] }) {
  const [selected, setSelected] = useState<number[]>([]);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const checked = items.filter((item) => selected.includes(item.id)).map((item) => item.id);

  const handleDelete = () => {
    if (!window.confirm(`선택한 문의 ${checked.length}건과 그 답변을 삭제할까요? 되돌릴 수 없습니다.`)) return;
    startTransition(async () => {
      const result = await deleteInquiries(checked);
      setMessage(result.ok ? result.message : result.error);
      if (result.ok) setSelected([]);
    });
  };

  return (
    <>
      <div className="ad-table-wrap">
        <table className="ad-table">
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  aria-label="이 페이지 모두 선택"
                  checked={items.length > 0 && checked.length === items.length}
                  onChange={(e) => setSelected(e.target.checked ? items.map((item) => item.id) : [])}
                />
              </th>
              <th>상태</th>
              <th className="wide">제목</th>
              <th>작성자</th>
              <th>등록일</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && (
              <tr>
                <td colSpan={5} className="empty">문의가 없습니다.</td>
              </tr>
            )}
            {items.map((item) => (
              <tr key={item.id}>
                <td>
                  <input
                    type="checkbox"
                    aria-label={`${item.title} 선택`}
                    checked={selected.includes(item.id)}
                    onChange={(e) =>
                      setSelected(
                        e.target.checked
                          ? [...selected, item.id]
                          : selected.filter((id) => id !== item.id)
                      )
                    }
                  />
                </td>
                <td>
                  <span className={`ad-status ${item.answered ? "done" : "wait"}`}>
                    {item.answered ? "답변완료" : "답변대기"}
                  </span>
                </td>
                <td className="wide">
                  <Link href={`/admin/inquiries/${item.id}`}>
                    {item.is_secret && "🔒 "}
                    {item.title}
                  </Link>
                </td>
                <td>{item.author_name}</td>
                <td>{item.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="ad-row">
        <button type="button" className="ad-btn danger" disabled={checked.length === 0 || pending} onClick={handleDelete}>
          {pending ? "삭제 중..." : `선택 삭제 (${checked.length})`}
        </button>
        {message && <span role="status">{message}</span>}
      </div>
    </>
  );
}
