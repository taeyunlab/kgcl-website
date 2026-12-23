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
# .env의 POSTGRES_PASSWORD(생성: openssl rand -hex 24)와 TURNSTILE 키 2개(2.5 참고)를 반드시 채우세요
chmod +x scripts/*.sh
./scripts/deploy.sh
```

### 2.3 기존 그누보드 데이터 이전 (최초 1회)
MySQL 덤프를 `legacy/kgcl.dump`로 복사한 뒤 실행합니다. 개인정보가 들어 있으므로 Git에 올리지 마세요.
```bash
docker compose run --rm --build kgcl-migrate
```
이미 데이터가 있으면 중단되고, 중간에 실패하면 아무것도 저장되지 않습니다.

### 2.4 관리자 로그인
이전된 관리자 계정(`admin`)은 기존 비밀번호로 로그인합니다. 비밀번호를 모르면 새로 만듭니다.
```bash
docker compose run --rm kgcl-migrate node scripts/set-admin-password.mjs admin
```
관리자 페이지는 `https://<도메인>/admin`입니다. 로그인한 뒤 "관리자 계정" 메뉴에서 비밀번호를 바꾸세요.

### 2.5 자동등록방지 (Cloudflare Turnstile) 키 발급
1. Cloudflare 대시보드 > **Turnstile** > 위젯 추가. 호스트 이름에 실제 도메인을 넣고 모드는 **Managed**를 고릅니다.
2. 발급된 사이트 키와 비밀 키를 `.env`의 `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`에 넣습니다. 비밀 키는 Git에 올리지 마세요.
3. `docker compose up -d`로 다시 띄웁니다. 이미지를 다시 만들 필요는 없습니다.

회원가입과 비회원 문의에서 확인합니다. 도메인을 Cloudflare로 옮기지 않아도 됩니다.

---

## 3. 도메인 연결 및 HTTPS(SSL) 적용

> **Cloudflare Tunnel을 쓰는 경우** 포트포워딩, Nginx, certbot(아래 3.1~3.3)은 필요 없습니다. 터널의 Public Hostname을 `kgcl-web`으로 연결하고, `.env`에 `CLIENT_IP_HEADER=cf-connecting-ip`를 넣으세요. 넣지 않으면 모든 방문자가 같은 IP로 처리되어 문의와 로그인 횟수 제한이 전체에 걸립니다.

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

### DB 백업
```bash
./scripts/backup-db.sh
```
`~/backups/kgcl`에 압축 파일을 만들고 14일이 지난 파일은 지웁니다. 사이트는 멈추지 않습니다.

매일 새벽 2시 30분에 실행하려면(3시 서버 백업, 4시 재시작보다 먼저) 위 명령을 한 번 실행해 본 뒤 `crontab -e`에 추가합니다:
```text
30 2 * * * cd $HOME/apps/kgcl-web && ./scripts/backup-db.sh >> $HOME/backups/kgcl/backup.log 2>&1
```

### 백업을 Cloudflare R2에도 저장
미니PC가 고장 나도 복구할 수 있도록 R2에 암호화해서 올립니다.
1. R2에 이 백업 전용 버킷을 만들고, **그 버킷에만** 읽기/쓰기가 되는 API 토큰을 발급합니다.
2. `rclone config`에서 저장소 2개를 만듭니다.
   - `r2`: 종류 `s3`, 제공자 `Cloudflare`, 발급받은 키와 엔드포인트. 버킷 전용 토큰이면 고급 설정의 `no_check_bucket`을 `true`로 합니다.
   - `kgcl-backup`: 종류 `crypt`, 대상 `r2:<버킷 이름>`, 암호는 새로 만듭니다.
3. `.env`에 `BACKUP_REMOTE=kgcl-backup:`을 넣고 `./scripts/backup-db.sh`를 실행해 "외부 저장소 업로드 완료"가 나오는지 봅니다.

> **crypt 암호 2개(password, salt)를 미니PC 밖(비밀번호 관리 앱 등)에도 보관하세요.** 잃어버리면 R2의 백업을 열 수 없습니다.

### DB 복구
```bash
rclone copy kgcl-backup:<파일명> ~/backups/kgcl/          # R2에서 가져올 때
./scripts/restore-db.sh --check ~/backups/kgcl/<파일명>   # 임시 DB에 되살려 건수만 확인
./scripts/restore-db.sh ~/backups/kgcl/<파일명>           # 지금 DB를 백업 내용으로 바꿈
```
실제 복구는 지금 상태를 먼저 백업하고, 도중에 실패하면 기존 DB를 그대로 둡니다. 사이트를 공개하기 전에 한 번 연습해 두세요.

---

## 5. 미니PC에 새 기업 사이트 추가 방법

1. 새 포트 할당 (예: `3002`, `3003`, ...)
2. 새 프로젝트의 `compose.yaml`에서 `name`, `container_name`, `networks`, `HOST_PORT`를 사이트 고유값으로 설정
3. `/etc/nginx/sites-available/<새사이트>.conf` 추가 (`server_name`과 `proxy_pass http://127.0.0.1:3002;`)
4. `sudo nginx -t && sudo systemctl reload nginx` 후 `sudo certbot --nginx -d <새도메인>` 실행

---

## 6. (대안) Vercel에 GitHub 저장소 연결 후 도메인 넣기
미니PC 대신 Vercel을 사용할 경우 (별도 PostgreSQL을 준비하고 `DATABASE_URL`을 설정해야 합니다):
1. https://vercel.com 에서 `taeyunlab/kgcl-website` 저장소 Import
2. Deploy 완료 후 **Project Settings → Domains**에서 도메인 추가
3. 도메인 관리 페이지에서 Vercel이 안내하는 `A` / `CNAME` 레코드 등록 (HTTPS 자동 적용)

