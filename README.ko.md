[English](README.md) | **한국어**

# lnkcnt CLI

`lnkcnt`는 [lnkcnt](https://github.com/lnkcnt/lnkcnt) 프로젝트를 위한 작은 CLI 래퍼입니다.
`npx lnkcnt`로 사용할 수 있습니다.

> 안내
>
> 해당 패키지는 URL 단축 서비스를 포함하지 않습니다.
> lnkcnt를 설치하고 사용하려면 [github.com/lnkcnt/lnkcnt](https://github.com/lnkcnt/lnkcnt#readme)를 참고하세요.

> **경고**
>
> lnkcnt는 학습 목적으로 만든 프로젝트로, 실제 프로덕션 환경에서 사용하기에 적합하지 않습니다.\
> 배포와 사용에 따른 책임은 사용자에게 있습니다.

## 작동 방식

| 프로그램        | 패키지 / 저장소                                                          | 역할                                                                                           |
| --------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| lnkcnt 인스턴스 | [github.com/lnkcnt/lnkcnt](https://github.com/lnkcnt/lnkcnt)             | URL을 단축하고, 클릭 횟수를 기록하는 Next.js 앱입니다.<br />별도로 설치하고 실행하셔야 합니다. |
| MCP 서버        | [`@lnkcnt/mcp-server`](https://www.npmjs.com/package/@lnkcnt/mcp-server) | lnkcnt 인스턴스와 표준 입출력을 이용해 통신하는 MCP 서버입니다.                                |
| CLI (이 패키지) | [github.com/lnkcnt/cli](https://github.com/lnkcnt/cli)                   | 해당 도움말을 표시하고 MCP 서버 연결을 돕는 작은 CLI 래퍼입니다.                               |

## 준비물

- 아래 자바스크립트 런타임 중 하나:
    - Node.js 22+
    - Deno 2.9+
    - Bun 1.4+
- MCP 서버를 사용할 경우 lnkcnt 인스턴스 URL이 필요합니다.

## 사용 방법

> 예제에서는 주로 Node.js를 사용하지만, 다음과 같은 명령어로 Deno나 Bun에서도 사용할 수 있습니다.
>
> ```sh
> deno run --allow-read --allow-run=deno --allow-env npm:lnkcnt <arguments>
> bunx lnkcnt <arguments>
> ```

도움말 보기

```sh
npx lnkcnt
npx lnkcnt --help
```

버전 보기

```sh
npx lnkcnt -v
npx lnkcnt --version
```

MCP 서버 설정 파일 보기

```sh
npx lnkcnt mcp
```

MCP 서버를 바로 실행하기

```sh
npx lnkcnt mcp http://localhost:3000
```

MCP 서버에 대한 자세한 정보는 [@lnkcnt/mcp-server](https://www.npmjs.com/package/@lnkcnt/mcp-server)를 참고하세요.

### 종료 코드

| 코드 | 내용                                                     |
| ---- | -------------------------------------------------------- |
| `0`  | 정상 종료                                                |
| `1`  | 알 수 없는 명령어 / 잘못된 매개변수 / MCP 서버 실행 실패 |
| `2`  | 올바르지 않은 인스턴스 URL                               |
| 기타 | MCP 서버에서 반환한 코드                                 |

## 개발하기

의존성을 설치하고, 검사를 실행하세요.

```sh
pnpm install
pnpm lint
pnpm test
```

작동 여부를 확인하려면, 저장소 밖에 패키지를 생성하세요.

```sh
pnpm pack --pack-destination <dir-outside-repo>
```

그리고 저장소 밖에서 패키지를 실행하세요.

```sh
npx --package <dir-outside-repo>/lnkcnt-<version>.tgz lnkcnt --help
```

저장소 밖에서 명령어를 실행하셔야 합니다.\
저장소 내부에서 실행할 경우 `npx lnkcnt` 명령어는 패키지 대신 현재 저장소를 사용합니다.

안내:

- `npm`을 사용할 경우 `EBADDEVENGINES`이 발생할 수 있습니다. `pnpm`을 사용하세요.

## License

[MIT](LICENSE)
