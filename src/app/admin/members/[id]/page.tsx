import Link from "next/link";
import { notFound } from "next/navigation";
import { resetMemberPassword, setMemberSuspended, withdrawMember } from "@/app/actions/admin";
import ActionButton from "@/components/admin/ActionButton";
import { getAdminMember } from "@/data/admin";
import { MEMBER_STATUS } from "@/data/member-labels";
import { id as toId } from "@/lib/request";

export default async function AdminMemberPage({ params }: PageProps<"/admin/members/[id]">) {
  const member = await getAdminMember(toId((await params).id));
  if (!member) notFound();
  const { id } = member;
  const suspended = member.status === "suspended";
  const info = [
    ["상태", MEMBER_STATUS[member.status].label],
    ["이름", member.name],
    ["닉네임", member.nickname],
    ["연락처", member.phone],
    ["이메일", member.email],
    ["메일 수신", member.mailing ? "동의" : "동의 안 함"],
    ["정보공개", member.profile_open ? "동의" : "동의 안 함"],
    ["작성한 문의", `${member.posts}건`],
    ["가입일", member.joined],
    ["최근 로그인", member.last_login],
  ];

  return (
    <>
      <p><Link href="/admin/members">← 회원 목록</Link></p>
      <h1>{member.username}</h1>
      <dl className="ad-info">
        {info.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value || "-"}</dd></div>
        ))}
      </dl>
      {member.role === "admin" && <p>관리자 계정은 여기에서 바꿀 수 없습니다.</p>}
      {member.role === "member" && member.status !== "withdrawn" && (
        <div className="ad-actions">
          <ActionButton
            action={async () => {
              "use server";
              return setMemberSuspended(id, !suspended);
            }}
            confirm={suspended ? "이용 정지를 풀까요?" : "이 회원의 이용을 정지할까요? 바로 로그아웃됩니다."}
          >
            {suspended ? "이용 정지 해제" : "이용 정지"}
          </ActionButton>
          <ActionButton
            action={async () => {
              "use server";
              return resetMemberPassword(id);
            }}
            confirm="비밀번호를 임시 비밀번호로 바꿀까요? 기존 비밀번호는 쓸 수 없게 됩니다."
          >
            비밀번호 초기화
          </ActionButton>
          <ActionButton
            action={async () => {
              "use server";
              return withdrawMember(id);
            }}
            confirm="탈퇴 처리할까요? 이름, 연락처, 이메일이 삭제되며 되돌릴 수 없습니다."
            danger
          >
            탈퇴 처리
          </ActionButton>
        </div>
      )}
    </>
  );
}
