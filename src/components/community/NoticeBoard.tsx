"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { NoticeItem } from "@/data/notices";

interface NoticeBoardProps {
  notices: NoticeItem[];
}

export default function NoticeBoard({ notices }: NoticeBoardProps) {
  const [keyword, setKeyword] = useState("");

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return notices;
    return notices.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.content.some((line) => line.toLowerCase().includes(q))
    );
  }, [notices, keyword]);

  return (
    <div>
      <div className="rd-board-toolbar">
        <div className="rd-board-count">
          총 <strong>{filtered.length}</strong>건의 공지사항이 있습니다.
        </div>

        <div className="rd-board-search">
          <input
            type="search"
            placeholder="제목 또는 내용 검색"
            aria-label="공지사항 검색"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          {keyword && (
            <button
              type="button"
              className="rd-btn-outline"
              style={{ padding: "8px 14px" }}
              onClick={() => setKeyword("")}
            >
              초기화
            </button>
          )}
        </div>
      </div>

      <div className="rd-board-table-wrap">
        <table className="rd-board-table">
          <thead>
            <tr>
              <th style={{ width: "80px" }}>번호</th>
              <th>제목</th>
              <th className="rd-col-hide-sm" style={{ width: "110px" }}>
                작성자
              </th>
              <th style={{ width: "130px" }}>등록일</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="rd-board-empty">
                  검색 결과가 없습니다.
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td className="rd-col-title">
                    <Link
                      href={`/community/notice/${item.id}`}
                      className="rd-board-link"
                    >
                      <span className="rd-badge">{item.category}</span>
                      <span>{item.title}</span>
                    </Link>
                  </td>
                  <td className="rd-col-hide-sm">{item.author}</td>
                  <td>{item.date.replaceAll("-", ". ")}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

