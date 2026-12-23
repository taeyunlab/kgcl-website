import { connection } from "next/server";
import { getVisitStats, type CountRow } from "@/data/admin";

const DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
/** 한국 시간 기준 며칠 전 날짜 */
const daysAgo = (days: number) =>
  new Date(Date.now() + 9 * 3600_000 - days * 86400_000).toISOString().slice(0, 10);

function validDate(value: unknown): string | null {
  return typeof value === "string" && DATE.test(value) && !Number.isNaN(Date.parse(value)) &&
    new Date(value).toISOString().startsWith(value) ? value : null;
}

function Bars({ title, rows }: { title: string; rows: CountRow[] }) {
  const max = Math.max(1, ...rows.map((row) => row.count));
  return (
    <section className="ad-card">
      <h2>{title}</h2>
      {rows.length === 0 && <p>기록이 없습니다.</p>}
      <table className="ad-bars">
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              <td><div style={{ width: `${(row.count / max) * 100}%` }} /></td>
              <td>{row.count.toLocaleString("ko-KR")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default async function AdminStatsPage({ searchParams }: PageProps<"/admin/stats">) {
  const params = await searchParams;
  await connection(); // 현재 날짜는 요청이 들어온 뒤에 읽습니다.
  const to = validDate(params.to) ?? daysAgo(0);
  const from = validDate(params.from) ?? daysAgo(29);
  const unit = params.unit === "month" ? "month" : "day";
  const hideBots = params.bots !== "show";
  const stats = await getVisitStats(from, to, unit, hideBots);

  return (
    <>
      <h1>접속 통계</h1>
      <form className="ad-toolbar ad-search">
        <input type="date" name="from" defaultValue={from} aria-label="시작일" />
        <span>~</span>
        <input type="date" name="to" defaultValue={to} aria-label="종료일" />
        <select name="unit" defaultValue={unit} aria-label="집계 단위">
          <option value="day">일별</option>
          <option value="month">월별</option>
        </select>
        <select name="bots" defaultValue={hideBots ? "hide" : "show"} aria-label="봇 표시">
          <option value="hide">봇 제외</option>
          <option value="show">봇 포함</option>
        </select>
        <button type="submit" className="ad-btn primary">조회</button>
      </form>
      <p>
        방문자 <strong>{stats.total.toLocaleString("ko-KR")}</strong>명. 스스로 봇이라고 밝힌 접속만 제외되며,
        일반 브라우저로 위장한 봇은 포함될 수 있습니다.
        {hideBots && " 봇 제외 통계는 상세 기록이 있는 2021년 2월 12일부터 볼 수 있습니다."}
      </p>
      <div className="ad-grid">
        <Bars title={unit === "day" ? "일별 방문자" : "월별 방문자"} rows={stats.byDate} />
        <div>
          <Bars title="접속 경로" rows={stats.referers} />
          <Bars title="브라우저" rows={stats.browsers} />
          <Bars title="시간대" rows={stats.hours} />
        </div>
      </div>
    </>
  );
}
