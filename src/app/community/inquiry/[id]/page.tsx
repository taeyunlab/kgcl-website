import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SubPageLayout from "@/components/layout/SubPageLayout";
import ReplyForm from "@/components/admin/ReplyForm";
import InquiryThread from "@/components/community/InquiryThread";
import { getInquiryThread } from "@/data/inquiries";
import { id as toId } from "@/lib/request";
import "@/styles/admin.css";

export const metadata: Metadata = {
  title: "온라인문의",
};

type Props = PageProps<"/community/inquiry/[id]">;

async function InquiryDetail({ params }: Pick<Props, "params">) {
  const thread = await getInquiryThread(toId((await params).id));
  if (!thread) notFound();
  const [inquiry, reply] = thread.posts;
  return (
    <>
      <InquiryThread posts={thread.posts} canUnlock={thread.canUnlock} />
      {thread.isAdmin && (
        <section className="ad-card" aria-label="관리자 답변 작성">
          <ReplyForm inquiryId={inquiry.id} initial={reply?.content ?? ""} />
        </section>
      )}
    </>
  );
}

export default function InquiryDetailPage({ params }: Props) {
  return (
    <SubPageLayout
      pageTitle="온라인문의"
      activeGroupId="community"
      activeHref="/community/inquiry"
    >
      <Suspense fallback={<p className="rd-loading">불러오는 중입니다.</p>}>
        <InquiryDetail params={params} />
      </Suspense>
      <div className="rd-detail-actions">
        <Link href="/community/inquiry" className="rd-btn-outline">
          목록으로
        </Link>
      </div>
    </SubPageLayout>
  );
}
