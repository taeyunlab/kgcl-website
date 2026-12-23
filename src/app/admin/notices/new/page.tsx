import Link from "next/link";
import NoticeForm from "@/components/admin/NoticeForm";
import { requireAdmin } from "@/lib/session";

export default async function NewNoticePage() {
  await requireAdmin();
  return (
    <>
      <p><Link href="/admin/notices">← 공지 목록</Link></p>
      <h1>공지 작성</h1>
      <NoticeForm id={null} />
    </>
  );
}
