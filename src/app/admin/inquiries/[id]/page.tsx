import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteInquiries } from "@/app/actions/admin";
import ActionButton from "@/components/admin/ActionButton";
import ReplyForm from "@/components/admin/ReplyForm";
import { getAdminInquiry } from "@/data/admin";
import { id as toId } from "@/lib/request";

export default async function AdminInquiryPage({ params }: PageProps<"/admin/inquiries/[id]">) {
  const data = await getAdminInquiry(toId((await params).id));
  if (!data) notFound();
  const { inquiry, reply } = data;
  const info = [
    ["작성자", inquiry.username ? `${inquiry.author_name} (${inquiry.username})` : `${inquiry.author_name} (비회원)`],
    ["연락처", inquiry.phone],
    ["이메일", inquiry.email],
    ["등록일", inquiry.date],
    ["IP", inquiry.ip],
  ];

  return (
    <>
      <p><Link href="/admin/inquiries">← 문의 목록</Link></p>
      <h1>{inquiry.is_secret && "🔒 "}{inquiry.title}</h1>
      <dl className="ad-info">
        {info.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value || "-"}</dd></div>
        ))}
      </dl>
      <div className="ad-card rd-prewrap">{inquiry.content}</div>
      <div className="ad-card">
        <ReplyForm inquiryId={inquiry.id} initial={reply?.content ?? ""} />
      </div>
      <ActionButton
        action={async () => {
          "use server";
          return deleteInquiries([inquiry.id]);
        }}
        confirm="이 문의와 답변을 삭제할까요? 되돌릴 수 없습니다."
        danger
      >
        문의 삭제
      </ActionButton>
    </>
  );
}
