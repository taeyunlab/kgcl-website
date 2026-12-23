import Link from "next/link";
import Pagination from "@/components/common/Pagination";
import { getAdminMembers } from "@/data/admin";
import { MEMBER_STATUS } from "@/data/member-labels";
import { id as toId, text } from "@/lib/request";

export default async function AdminMembersPage({ searchParams }: PageProps<"/admin/members">) {
  const params = await searchParams;
  const q = text(params.q, 100);
  const page = toId(params.page) || 1;
  const { items, total, pages } = await getAdminMembers(q, page);

  return (
    <>
      <h1>회원 관리</h1>
      <div className="ad-toolbar">
        <span>{total}명</span>
        <form className="ad-search">
          <input type="search" name="q" defaultValue={q} placeholder="아이디, 이름, 닉네임, 이메일" aria-label="회원 검색" />
          <button type="submit" className="ad-btn">검색</button>
        </form>
      </div>
      <div className="ad-table-wrap">
        <table className="ad-table">
          <thead>
            <tr><th>상태</th><th>아이디</th><th>이름</th><th>닉네임</th><th>문의</th><th>가입일</th><th>최근 로그인</th></tr>
          </thead>
          <tbody>
            {items.length === 0 && <tr><td colSpan={7} className="empty">회원이 없습니다.</td></tr>}
            {items.map((member) => (
              <tr key={member.id}>
                <td>
                  <span className={`ad-status ${MEMBER_STATUS[member.status].tone}`}>
                    {MEMBER_STATUS[member.status].label}
                  </span>
                </td>
                <td>
                  <Link href={`/admin/members/${member.id}`}>{member.username}</Link>
                  {member.role === "admin" && " (관리자)"}
                </td>
                <td>{member.name || "-"}</td>
                <td>{member.nickname || "-"}</td>
                <td>{member.posts}</td>
                <td>{member.joined}</td>
                <td>{member.last_login ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={page} pages={pages} path="/admin/members" params={{ q }} />
    </>
  );
}
