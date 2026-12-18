# HANDOFF: lnkcnt CLI 래퍼 패키지

## 시작 안내

다음 세션은 이 문서를 읽고 구현을 이어서 진행한다. 이 저장소는 `npx lnkcnt`를 제공하는 독립 npm 패키지 저장소이며, 작업 대상은 이 디렉터리(`../lnkcnt-cli`)다. 대화는 한국어로 진행한다.

사용자 전역 CLAUDE.md 규정을 따른다.

- 어떤 계획이든 작성 전에 `grilling` 스킬로 구체화한다.
- 기존 코드 변경, 새 기능 추가, Git 병합 같은 위험한 작업은 실행 전에 계획(변경 목적, 대상 파일, 구현 방법, 검증 방법)을 제시하고 사용자 승인을 받는다.
- 파일 수정은 `code-editing` 스킬, 명령어 실행은 `terminal-exec` 스킬 절차에 따라 서브에이전트에 위임한다.
- 파일을 직접 삭제하지 않는다. 삭제가 필요하면 대상과 이유를 알리고 사용자가 직접 삭제하게 한다.
- 모호한 요구사항은 작업 전에 질문한다.

## 원래 요구사항

### 목적

기존 MCP 서버는 npm에 `@lnkcnt/mcp-server`라는 Scoped Package로 이미 배포되어 있다. 같은 이름의 unscoped 패키지 `lnkcnt`를 브랜딩 보호와 사용자 편의를 위해 확보하려고 한다. npm의 Name Squatting 정책을 피하기 위해 빈 더미 패키지 대신, 실제로 동작하고 유용한 최소 기능의 CLI 래퍼(`npx lnkcnt`)를 작성한다.

### 프로젝트 정보

- 프로젝트명(unscoped 패키지명): `lnkcnt`
- 기존 MCP 서버 패키지명: `@lnkcnt/mcp-server`
- GitHub 저장소: `https://github.com/lnkcnt/lnkcnt`
- 한 줄 설명: 앱 저장소의 README.md를 참고한다(`../lnkcnt/README.md`).

### 요구사항

1. 패키지 구조: 기존 Next.js 프로젝트와 분리된 독립 경량 npm 패키지로 구성한다. 의존성은 최대한 없애거나 최소화한다.
2. CLI 동작
   - `npx lnkcnt`: 프로젝트 소개, 공식 링크(GitHub, 문서), 주요 명령어 안내(`--help` 출력)를 보여준다.
   - `npx lnkcnt mcp`: `@lnkcnt/mcp-server`를 실행하거나, MCP 클라이언트 설정 예시(JSON)를 출력한다.
   - `npx lnkcnt --version` / `-v`: 현재 패키지 버전을 출력한다.
3. 필수 파일
   - `package.json`: `name`, `version`(0.1.0), `description`, `bin`, `files`, `repository`, `keywords`, `license` 필드를 포함한다.
   - `bin/cli.ts`(또는 TypeScript 빌드 설정): `#!/usr/bin/env node`를 포함하고, Node.js 환경에서 바로 실행 가능해야 한다.
   - `README.md`: Next.js 프로젝트와 `@lnkcnt/mcp-server`의 관계, `npx lnkcnt` 사용법을 명시한다.
4. 배포 준비: 로컬에서 테스트하는 방법과 `npm publish` 전 체크리스트를 간단히 안내한다.

## 확정 결정

- 이 별도 저장소(GitHub `lnkcnt/cli`)에서 작업한다.
- `mcp <url>`은 MCP 서버를 실행한다. 인자 없는 `mcp`는 설정 JSON을 출력한다.
- `@lnkcnt/mcp-server`의 버전은 지정하지 않는다.
- CLI 출력과 README는 영어로 작성한다.
- `package.json`의 `repository`, `homepage`, `bugs`는 모두 `lnkcnt/lnkcnt`를 가리킨다. 주의: npm의 소스 링크에서는 CLI 코드가 보이지 않는다. provenance나 trusted publishing을 쓰려면 `repository`를 `lnkcnt/cli`로 바꿔야 한다.
- 런타임 의존성은 0개로 유지한다. TypeScript는 `dist/`로 빌드한다. `node_modules` 아래에서는 Node가 타입을 제거하지 않으므로, `bin`은 컴파일된 JS여야 한다.

## 조사한 사실 (2026-12-18 기준)

- `@lnkcnt/mcp-server` 최신 버전은 1.0.3이며 라이선스는 MIT다.
- bin 이름은 `mcp-server`이고, Node 엔진 요구사항은 `>=22.0.0 <27.0.0`이다.
- 전송 방식은 stdio다. 환경 변수는 사용하지 않는다.
- 위치 인자로 인스턴스 URL(http/https)이 필수다. 인자가 없거나 잘못되면 exit code 2로 종료한다.
- 제공 도구는 `shorten_url`, `get_url_info`, `report_url`, `get_url_stats`다.
- 저장소는 `https://github.com/lnkcnt/mcp-server`다.
- 서버 README의 설정 예시는 다음과 같다.

```json
{
  "mcpServers": {
    "lnkcnt-mcp-server": {
      "command": "npx",
      "args": ["-y", "@lnkcnt/mcp-server", "<lnkcnt-instance-url>"]
    }
  }
}
```

- npm에서 `lnkcnt`를 조회하면 404가 나온다. 아직 등록되지 않은 것으로 보인다.
- 앱 소개 문구(영어): "A URL shortener that lets you shorten URLs without signing up and counts clicks for each short link."
- 앱은 학습용 프로젝트이며, 프로덕션이나 공개 서버 배포에 적합하지 않다는 주의문이 앱 README에 있다. CLI 안내에도 같은 취지의 주의문을 넣는다.

## 구현 명세

### package.json

현재 파일은 `pnpm init` 기본값이다(name `lnkcnt-cli`, version `1.0.0`, license `ISC`, 스테이징 상태). 다음과 같이 재작성한다.

- `name`: `lnkcnt`
- `version`: `0.1.0`
- `type`: `module`
- `license`: `MIT`
- `author`: `pji2918`
- `description`: CLI 설명(영어)
- `bin`: `{"lnkcnt": "dist/cli.js"}`
- `files`: `["dist"]`
- `engines.node`: `>=22.0.0 <27.0.0`
- `repository`, `homepage`, `bugs`: 모두 `lnkcnt/lnkcnt` 기준
- `keywords`: `lnkcnt`, `url-shortener`, `click-counter`, `mcp`, `model-context-protocol`, `cli`
- `scripts`: `build`, `lint`, `prepack`
- `devDependencies`만 둔다: `typescript`, `@types/node`, `eslint`, `typescript-eslint`, `prettier`. 버전은 `../lnkcnt/package.json`을 참고한다.
- 기존 `packageManager`(`pnpm@12.29.0`)와 `devEngines` 설정을 확인하고 유지한다.

### 기타 설정 파일

- `tsconfig.json`: NodeNext, strict 사용, `rootDir`은 `bin`, `outDir`은 `dist`.
- `eslint.config.js`: 작성한다.
- `.prettierrc`: `tabWidth` 4, YAML은 2.
- `.gitignore`: `dist/` 등이 포함되어 있는지 확인한다. `.claude/settings.local.json`은 이미 추가되어 있다.
- `LICENSE`: 기존 파일이 MIT인지 확인한다.
- `README.md`: 영어로 작성한다.

### bin/cli.ts

- 첫 줄에 `#!/usr/bin/env node`를 둔다.
- 인자가 없거나 `help`, `-h`, `--help`이면 소개, 학습용 주의문, 링크(GitHub, MCP 서버 문서), 명령 목록을 출력한다.
- `-v`, `--version`이면 `package.json`에서 버전을 읽어 출력한다.
- `mcp`(인자 없음)이면 MCP 클라이언트 설정 JSON을 출력한다.
- `mcp <url>`이면 URL이 http/https인지 검증한 뒤 `npx -y @lnkcnt/mcp-server <url>`을 stdio inherit 방식으로 실행한다.
  - 래퍼는 stdout에 아무것도 쓰지 않는다. MCP 프로토콜 stdout을 보호하기 위해서다.
  - 자식 프로세스의 종료 코드와 시그널을 전달한다.
  - Windows에서는 셸이 필요하므로 URL을 따옴표로 감싸는 처리를 한다.
- 잘못된 명령은 stderr에 메시지를 쓰고 exit code 1로 종료한다.
- 잘못된 URL은 exit code 2로 종료한다.
- TypeScript는 `lnkcnt-typescript` 스킬 규칙을 따른다. `any`를 쓰지 않고, 함수와 변수에 JSDoc을 작성한다.

## 검증 계획

- `pnpm build`와 `pnpm lint`를 실행한다.
- `npm pack --dry-run` 결과에 `dist/`, `package.json`, `README.md`, `LICENSE`만 포함되는지 확인한다.
- tarball을 `$TMPDIR`에 만들고, 저장소 밖에서 `npx --package <tgz> lnkcnt`로 실행한다.
  - 저장소 안에서 실행하면 같은 이름의 로컬 패키지로 해석되므로 반드시 밖에서 실행한다.
  - 앱 저장소 안에서는 `devEngines` 때문에 npm 명령이 EBADDEVENGINES로 실패한다.
- 다음 동작을 확인한다: `--help`, `-v`, `mcp`, `mcp ftp://x`, 잘못된 명령.
- `mcp http://localhost:3000`을 실행하고, stdin으로 MCP `initialize` 요청을 보내 응답을 확인한다.

## 배포 전 체크리스트

1. `npm login`을 하고 2FA를 설정한다.
2. `npm view lnkcnt`가 여전히 404인지 확인한다. 404여도 유사 이름 정책으로 거절될 수 있다.
3. `lnkcnt/cli` 저장소에 커밋하고 push한다. 사용자 승인이 필요하다.
4. 앱 저장소의 README를 push한다. 현재 GitHub에는 create-next-app 기본 문구가 있다.
5. 버전을 확인하고 `npm pack --dry-run`을 실행한다.
6. 이 저장소에서 `npm publish`를 실행한다.
7. 배포 후 `npx lnkcnt@latest -v`로 확인한다.

## 현재 상태

- 완료: Claude Code 설정과 스킬 3개(`lnkcnt-typescript`, `lnkcnt-git`, `lnkcnt-dev-commands`)를 복사했다. `AGENTS.md`를 CLI에 맞게 작성했다. 앱 `package.json`의 `"private": true`를 복구했다.
- 남은 일: CLI 구현, 검증, 배포 안내.
- 커밋, push, publish는 아직 하지 않았다.
- 앱 저장소(`../lnkcnt`)의 미커밋 변경은 건드리지 않는다.
