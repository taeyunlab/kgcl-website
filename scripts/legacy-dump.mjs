// mysqldump 파일에서 필요한 테이블의 행만 읽습니다.
import { createReadStream } from "node:fs";

const ESCAPES = { 0: "\0", b: "\b", n: "\n", r: "\r", t: "\t", Z: "\x1a" };
const BARE_VALUE = /[^,()']+/y;

const unescape = (raw) =>
  raw.includes("\\") ? raw.replace(/\\([\s\S])/g, (_, c) => ESCAPES[c] ?? c) : raw;

/** 여는 따옴표 다음 위치부터 닫는 따옴표를 찾습니다. mysqldump는 값 안의 따옴표를 \'로 씁니다. */
function findClosingQuote(text, from) {
  let end = text.indexOf("'", from);
  while (end !== -1) {
    let slashes = 0;
    while (text[end - 1 - slashes] === "\\") slashes += 1;
    if (slashes % 2 === 0) return end;
    end = text.indexOf("'", end + 1);
  }
  throw new Error(`덤프 문자열이 닫히지 않음: 위치 ${from}`);
}

/** "(1,'a',NULL),(2,'b',NULL);" 형식을 값 배열로 하나씩 돌려줍니다. */
export function* parseValues(text) {
  let pos = 0;
  while (true) {
    if (text[pos] !== "(") throw new Error(`덤프 형식 오류: 위치 ${pos}`);
    pos += 1;
    const row = [];
    while (true) {
      if (text[pos] === "'") {
        const end = findClosingQuote(text, pos + 1);
        row.push(unescape(text.slice(pos + 1, end)));
        pos = end + 1;
      } else {
        BARE_VALUE.lastIndex = pos;
        const m = BARE_VALUE.exec(text);
        if (!m) throw new Error(`덤프 값 오류: 위치 ${pos}`);
        row.push(m[0] === "NULL" ? null : m[0]);
        pos = BARE_VALUE.lastIndex;
      }
      if (text[pos] === ",") pos += 1;
      else if (text[pos] === ")") break;
      else throw new Error(`덤프 구분자 오류: 위치 ${pos}`);
    }
    yield row;
    pos += 1;
    if (text[pos] === ";") return;
    if (text[pos] !== ",") throw new Error(`덤프 행 오류: 위치 ${pos}`);
    pos += 1;
  }
}

// node:readline은 U+2028 문자에서도 줄을 나눠 글이 끊기므로 \n으로만 직접 나눕니다.
async function* readLines(path) {
  let parts = [];
  for await (const chunk of createReadStream(path, "utf8")) {
    let start = 0;
    let end;
    while ((end = chunk.indexOf("\n", start)) !== -1) {
      parts.push(chunk.slice(start, end));
      yield parts.join("");
      parts = [];
      start = end + 1;
    }
    parts.push(chunk.slice(start));
  }
  yield parts.join("");
}

/** handlers = { 테이블명: (행 객체) => void } */
export async function readDump(path, handlers) {
  const columns = {};
  let table = null;
  let completed = false;

  for await (const line of readLines(path)) {
    if (line.startsWith("CREATE TABLE `")) {
      table = line.split("`")[1];
      columns[table] = [];
    } else if (table && line.startsWith("  `")) {
      columns[table].push(line.split("`")[1]);
    } else if (line.startsWith("INSERT INTO `")) {
      const name = line.split("`", 2)[1];
      const handler = handlers[name];
      if (!handler) continue;
      const names = columns[name];
      const start = line.indexOf(" VALUES ") + 8;
      for (const row of parseValues(line.slice(start))) {
        if (row.length !== names.length) {
          throw new Error(`${name}: 열 ${names.length}개 중 ${row.length}개만 읽음`);
        }
        handler(Object.fromEntries(names.map((n, i) => [n, row[i]])));
      }
    } else if (line.startsWith("-- Dump completed")) {
      completed = true;
    }
  }
  if (!completed) throw new Error("덤프 파일이 중간에 끊겼습니다.");
}
