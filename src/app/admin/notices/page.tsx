import Link from "next/link";
import { getNotices } from "@/data/notices";
import { requireAdmin } from "@/lib/session";

export default async function AdminNoticesPage() {
  await requireAdmin();
  const notices = await getNotices();

  return (
    <>
      <div className="ad-toolbar">
        <h1>공지 관리</h1>
        <Link href="/admin/notices/new" className="ad-btn primary">공지 작성</Link>
      </div>
      <div className="ad-table-wrap">
        <table className="ad-table">
          <thead>
            <tr><th>번호</th><th className="wide">제목</th><th>작성자</th><th>등록일</th></tr>
          </thead>
          <tbody>
            {notices.length === 0 && (
              <tr><td colSpan={4} className="empty">공지가 없습니다.</td></tr>
            )}
            {notices.map((notice) => (
              <tr key={notice.id}>
                <td>{notice.id}</td>
                <td className="wide"><Link href={`/admin/notices/${notice.id}`}>{notice.title}</Link></td>
                <td>{notice.author}</td>
                <td>{notice.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
