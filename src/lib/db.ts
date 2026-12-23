import "server-only";
import { connection } from "next/server";
import { Pool, type PoolClient, type QueryResultRow } from "pg";

// 개발 중 코드가 다시 로드돼도 연결을 새로 만들지 않습니다.
const globalForDb = globalThis as unknown as { kgclPool?: Pool };

function getPool(): Pool {
  if (!globalForDb.kgclPool) {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL이 설정되지 않았습니다.");
    globalForDb.kgclPool = new Pool({ connectionString: process.env.DATABASE_URL, max: 10 });
    globalForDb.kgclPool.on("error", (error) => console.error("DB 연결 오류", error));
  }
  return globalForDb.kgclPool;
}

export async function query<T extends QueryResultRow>(
  text: string,
  values: unknown[] = []
): Promise<T[]> {
  await connection(); // 빌드할 때는 DB를 읽지 않습니다.
  return (await getPool().query<T>(text, values)).rows;
}

export async function transaction<T>(run: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await run(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
