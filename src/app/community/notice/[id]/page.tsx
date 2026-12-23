import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SubPageLayout from "@/components/layout/SubPageLayout";
import { getNotices } from "@/data/notices";

export async function generateMetadata({
  params,
}: PageProps<"/community/notice/[id]">): Promise<Metadata> {
  const { id } = await params;
  const notice = (await getNotices()).find((item) => item.id === Number(id));
  return {
    title: notice ? `${notice.title} - 공지사항` : "공지사항",
  };
}

export default function NoticeDetailPage({
  params,
}: PageProps<"/community/notice/[id]">) {
  return (
    <SubPageLayout
      pageTitle="공지사항"
      activeGroupId="community"
      activeHref="/community/notice"
    >
      <Suspense fallback={<p className="rd-loading">불러오는 중입니다.</p>}>
        <NoticeDetail params={params} />
      </Suspense>
      <div className="rd-detail-actions">
        <Link href="/community/notice" className="rd-btn-outline">
          목록으로
        </Link>
      </div>
    </SubPageLayout>
  );
}

async function NoticeDetail({
  params,
}: Pick<PageProps<"/community/notice/[id]">, "params">) {
  const { id } = await params;
  const notices = await getNotices();
  const index = notices.findIndex((item) => item.id === Number(id));
  if (index === -1) {
    notFound();
  }

  const notice = notices[index];
  const prevNotice = index < notices.length - 1 ? notices[index + 1] : null;
  const nextNotice = index > 0 ? notices[index - 1] : null;

  return (
    <article className="rd-detail-card">
      <div className="rd-detail-head">
        <span className="rd-badge">{notice.category}</span>
        <h2>{notice.title}</h2>
        <div className="rd-detail-meta">
          <span>작성자: {notice.author}</span>
          <span>등록일: {notice.date.replaceAll("-", ". ")}</span>
        </div>
      </div>

      <div className="rd-detail-body rd-prewrap">{notice.content}</div>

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
  );
}

