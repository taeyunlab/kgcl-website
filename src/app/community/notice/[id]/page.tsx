import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SubPageLayout from "@/components/layout/SubPageLayout";
import { getNoticeById, NOTICES } from "@/data/notices";

export function generateStaticParams() {
  return NOTICES.map((item) => ({ id: String(item.id) }));
}

export async function generateMetadata({
  params,
}: PageProps<"/community/notice/[id]">): Promise<Metadata> {
  const { id } = await params;
  const notice = getNoticeById(Number(id));
  return {
    title: notice ? `${notice.title} - 공지사항` : "공지사항",
  };
}

export default async function NoticeDetailPage({
  params,
}: PageProps<"/community/notice/[id]">) {
  const { id } = await params;
  const numericId = Number(id);
  const index = NOTICES.findIndex((item) => item.id === numericId);
  if (index === -1) {
    notFound();
  }

  const notice = NOTICES[index];
  const prevNotice = index < NOTICES.length - 1 ? NOTICES[index + 1] : null;
  const nextNotice = index > 0 ? NOTICES[index - 1] : null;

  return (
    <SubPageLayout
      pageTitle="공지사항"
      activeGroupId="community"
      activeHref="/community/notice"
    >
      <article className="rd-detail-card">
        <div className="rd-detail-head">
          <span className="rd-badge">{notice.category}</span>
          <h2>{notice.title}</h2>
          <div className="rd-detail-meta">
            <span>작성자: {notice.author}</span>
            <span>등록일: {notice.date.replaceAll("-", ". ")}</span>
          </div>
        </div>

        <div className="rd-detail-body">
          {notice.content.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        <div className="rd-detail-nav">
          {nextNotice && (
            <div className="rd-detail-nav-row">
              <span className="rd-detail-nav-label">다음글</span>
              <Link
                href={`/community/notice/${nextNotice.id}`}
                className="rd-detail-nav-link"
              >
                {nextNotice.title}
              </Link>
            </div>
          )}
          {prevNotice && (
            <div className="rd-detail-nav-row">
              <span className="rd-detail-nav-label">이전글</span>
              <Link
                href={`/community/notice/${prevNotice.id}`}
                className="rd-detail-nav-link"
              >
                {prevNotice.title}
              </Link>
            </div>
          )}
        </div>
      </article>

      <div className="rd-detail-actions">
        <Link href="/community/notice" className="rd-btn-outline">
          목록으로
        </Link>
      </div>
    </SubPageLayout>
  );
}

