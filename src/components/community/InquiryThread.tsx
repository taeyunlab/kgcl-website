"use client";

import { useEffect, useState, type FormEvent } from "react";
import { unlockInquiry } from "@/app/actions/inquiry";
import type { InquiryPost } from "@/data/inquiries";

interface InquiryThreadProps {
  posts: InquiryPost[];
  canUnlock: boolean;
}

export default function InquiryThread({ posts: initialPosts, canUnlock }: InquiryThreadProps) {
  const [unlockedPosts, setUnlockedPosts] = useState<InquiryPost[] | null>(null);
  const posts = unlockedPosts ?? initialPosts;
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const locked = posts.some((post) => post.content === null);

  // 목록에서 답변 글을 누르면 그 답변 위치로 이동합니다.
  useEffect(() => {
    if (window.location.hash) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    }
  }, []);

  const handleUnlock = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const result = await unlockInquiry(posts[0].id, password);
    setLoading(false);
    if (result.ok) setUnlockedPosts(result.posts);
    else setError(result.error);
  };

  return (
    <>
      {posts.map((post, index) => (
        <article
          key={post.id}
          id={`post-${post.id}`}
          className="rd-detail-card rd-thread-post" style={{ marginBottom: "20px" }}>
          <div className="rd-detail-head">
            <span className="rd-badge">{index === 0 ? "문의" : "답변"}</span>
            <h2>{post.title}</h2>
            <div className="rd-detail-meta">
              <span>작성자: {post.author}</span>
              <span>등록일: {post.date}</span>
            </div>
          </div>
          <div className="rd-detail-body rd-prewrap">
            {post.content ?? "비밀글입니다. 작성자와 관리자만 볼 수 있습니다."}
          </div>
        </article>
      ))}

      {locked && canUnlock && (
        <form className="rd-unlock-form" onSubmit={handleUnlock}>
          <label htmlFor="unlock-password">글 비밀번호를 입력하면 비밀글을 볼 수 있습니다.</label>
          <div className="rd-unlock-row">
            <input
              id="unlock-password"
              type="password"
              className="rd-form-input"
              autoComplete="off"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="submit" className="rd-btn-navy" disabled={loading}>
              {loading ? "확인 중..." : "확인"}
            </button>
          </div>
          {error && <div className="rd-form-error">{error}</div>}
        </form>
      )}
    </>
  );
}
