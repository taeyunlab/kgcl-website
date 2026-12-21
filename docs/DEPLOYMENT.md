# KGCL 홈페이지 Docker 배포 및 도메인 연결 가이드

## 1. 아키텍처 개요

```text
[개발 PC (WSL2)] ──git push──▶ [GitHub: taeyunlab/kgcl-website]
                                       │
                                   git pull
                                       ▼
[미니PC Ubuntu Server]
  └── Nginx (80/443, 도메인별 분기 + SSL)
        ├── kgcl 도메인  ──▶ 127.0.0.1:3001 ──▶ kgcl-web 컨테이너 (:3000)
        ├── 사이트 B     ──▶ 127.0.0.1:3002 ──▶ site-b 컨테이너 (:3000)
        └── 사이트 C     ──▶ 127.0.0.1:3003 ──▶ site-c 컨테이너 (:3000)
```

- **KGCL 호스트 포트**: `127.0.0.1:3001` (외부 직접 노출 차단, Nginx를 통해서만 접근)
- **컨테이너 내부 포트**: `3000` (`node server.js`, Next.js `standalone`)

---

## 2. 미니PC 최초 설치 (Ubuntu Server)

### 2.1 Docker & Docker Compose 설치
```bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl gnupg nginx certbot python3-certbot-nginx
# Docker 공식 설치 가이드에 따라 docker-ce, docker-compose-plugin 설치 후:
sudo usermod -aG docker "$USER"
```

### 2.2 저장소 클론 및 최초 실행
```bash
mkdir -p ~/apps && cd ~/apps
git clone https://github.com/taeyunlab/kgcl-website.git kgcl-web
cd kgcl-web
cp .env.example .env
# 필요 시 .env에서 HOST_PORT, NEXT_PUBLIC_SITE_URL 수정
chmod +x scripts/deploy.sh
./scripts/deploy.sh
```

---

## 3. 도메인 연결 및 HTTPS(SSL) 적용

### 3.1 DNS 설정 (가비아 / Cloudflare / 후이즈 등 도메인 관리 페이지)
도메인 DNS 레코드에 미니PC의 공인 IP를 등록합니다.

| 타입 | 호스트 | 값 (대상) |
| :---: | :--- | :--- |
| `A` | `@` | `<미니PC 공인 IP>` |
| `A` | `www` | `<미니PC 공인 IP>` |

> 공유기 환경이라면 공유기 포트포워딩에서 외부 `80`, `443` 포트를 미니PC 내부 IP의 `80`, `443`으로 연결해야 합니다.

### 3.2 Nginx 도메인 설정 적용
1. `deploy/nginx/kgcl.conf`에서 `server_name`을 실제 도메인으로 수정합니다:
   ```nginx
   server_name kgcl.co.kr www.kgcl.co.kr;
   ```
2. Nginx에 등록하고 적용합니다:
   ```bash
   sudo cp deploy/nginx/kgcl.conf /etc/nginx/sites-available/kgcl.conf
   sudo ln -sf /etc/nginx/sites-available/kgcl.conf /etc/nginx/sites-enabled/kgcl.conf
   sudo nginx -t
   sudo systemctl reload nginx
   ```

### 3.3 Let's Encrypt 무료 SSL(HTTPS) 발급
```bash
sudo certbot --nginx -d kgcl.co.kr -d www.kgcl.co.kr
```
발급 완료 후 자동 갱신 테스트:
```bash
sudo certbot renew --dry-run
```

---

## 4. 운영 배포 및 롤백

### 일반 배포
```bash
cd ~/apps/kgcl-web
./scripts/deploy.sh
```

### 특정 브랜치 배포
```bash
DEPLOY_BRANCH=main ./scripts/deploy.sh
```

### 이전 버전으로 즉시 롤백
`scripts/deploy.sh`는 커밋 해시로 이미지를 태깅(`kgcl-web:<commit>`)합니다. 장애 시 이전 태그로 즉시 복구할 수 있습니다:
```bash
docker images kgcl-web
IMAGE_TAG=<이전_커밋_해시> HOST_PORT=3001 docker compose up -d --no-build
```

---

## 5. 미니PC에 새 기업 사이트 추가 방법

1. 새 포트 할당 (예: `3002`, `3003`, ...)
2. 새 프로젝트의 `compose.yaml`에서 `name`, `container_name`, `networks`, `HOST_PORT`를 사이트 고유값으로 설정
3. `/etc/nginx/sites-available/<새사이트>.conf` 추가 (`server_name`과 `proxy_pass http://127.0.0.1:3002;`)
4. `sudo nginx -t && sudo systemctl reload nginx` 후 `sudo certbot --nginx -d <새도메인>` 실행

---

## 6. (대안) Vercel에 GitHub 저장소 연결 후 도메인 넣기
미니PC 대신 Vercel을 사용할 경우:
1. https://vercel.com 에서 `taeyunlab/kgcl-website` 저장소 Import
2. Deploy 완료 후 **Project Settings → Domains**에서 도메인 추가
3. 도메인 관리 페이지에서 Vercel이 안내하는 `A` / `CNAME` 레코드 등록 (HTTPS 자동 적용)

