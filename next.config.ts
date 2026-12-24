import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      { source: "/index.php", destination: "/", permanent: true },
      { source: "/sub0101.php", destination: "/company/greeting", permanent: true },
      { source: "/sub0103.php", destination: "/company/location", permanent: true },
      { source: "/sub0107.php", destination: "/company/location", permanent: true },
      { source: "/sub0201.php", destination: "/facility", permanent: true },
      { source: "/sub0301.php", destination: "/transport/domestic", permanent: true },
      { source: "/sub0302.php", destination: "/transport/marine", permanent: true },
      { source: "/sub0401.php", destination: "/products", permanent: true },
      { source: "/bbs/login.php", destination: "/login", permanent: true },
      { source: "/bbs/register.php", destination: "/register", permanent: true },
      {
        source: "/bbs/board.php",
        has: [{ type: "query", key: "bo_table", value: "sub0102" }],
        destination: "/company/history",
        permanent: true,
      },
      {
        source: "/bbs/board.php",
        has: [{ type: "query", key: "bo_table", value: "sub0501" }],
        missing: [{ type: "query", key: "wr_id" }],
        destination: "/community/notice",
        permanent: true,
      },
      {
        source: "/bbs/board.php",
        has: [{ type: "query", key: "bo_table", value: "sub0502" }],
        missing: [{ type: "query", key: "wr_id" }],
        destination: "/community/inquiry",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
