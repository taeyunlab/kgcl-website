import PasswordForm from "@/components/admin/PasswordForm";
import { getLoginLogs } from "@/data/admin";
import { requireAdmin } from "@/lib/session";

export default async function AdminAccountPage() {
  const admin = await requireAdmin();
  const logs = await getLoginLogs();

  return (
    <>
      <h1>관리자 계정</h1>
      <section className="ad-card">
        <h2>비밀번호 변경 ({admin.username})</h2>
        <PasswordForm />
      </section>
      <section className="ad-card">
        <h2>최근 관리자 로그인 기록</h2>
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead><tr><th>시각</th><th>아이디</th><th>결과</th><th>IP</th></tr></thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td>{log.date}</td>
                  <td>{log.username}</td>
                  <td><span className={`ad-status ${log.success ? "done" : "wait"}`}>{log.success ? "성공" : "실패"}</span></td>
                  <td>{log.ip || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
