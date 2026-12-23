import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteNotice } from "@/app/actions/admin";
import ActionButton from "@/components/admin/ActionButton";
import NoticeForm from "@/components/admin/NoticeForm";
import { getNotices } from "@/data/notices";
import { id as toId } from "@/lib/request";
import { requireAdmin } from "@/lib/session";

export default async function EditNoticePage({ params }: PageProps<"/admin/notices/[id]">) {
  await requireAdmin();
  const id = toId((await params).id);
  const notice = (await getNotices()).find((item) => item.id === id);
  if (!notice) notFound();

  return (
    <>
      <p><Link href="/admin/notices">← 공지 목록</Link></p>
      <h1>공지 수정</h1>
      <NoticeForm id={id} initialTitle={notice.title} initialContent={notice.content} />
      <ActionButton
        action={async () => {
          "use server";
          return deleteNotice(id);
        }}
        confirm="이 공지를 삭제할까요? 되돌릴 수 없습니다."
        danger
      >
        공지 삭제
      </ActionButton>
    </>
  );
}
