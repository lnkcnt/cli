**English** | [한국어](README.ko.md)

# lnkcnt CLI

`lnkcnt` is a small CLI wrapper for the [lnkcnt](https://github.com/lnkcnt/lnkcnt) project.
It can be used with `npx lnkcnt`.

> Notice
>
> This package does not include the URL shortening service.
> To install and use lnkcnt, see [github.com/lnkcnt/lnkcnt](https://github.com/lnkcnt/lnkcnt#readme).

> **Warning**
>
> lnkcnt is a project made for learning purposes and is not suitable for production use.\
> You are responsible for any deployment and use.

## How it works

| Program            | Package / Repository                                                     | Role                                                                                                    |
| ------------------ | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| lnkcnt instance    | [github.com/lnkcnt/lnkcnt](https://github.com/lnkcnt/lnkcnt)             | A Next.js app that shortens URLs and records click counts.<br />You must install and run it separately. |
| MCP server         | [`@lnkcnt/mcp-server`](https://www.npmjs.com/package/@lnkcnt/mcp-server) | An MCP server that communicates with an lnkcnt instance through standard input/output.                  |
| CLI (this package) | [github.com/lnkcnt/cli](https://github.com/lnkcnt/cli)                   | A small CLI wrapper that shows this help and helps connect to the MCP server.                           |

## Prerequisites

- One of the following JavaScript runtimes:
    - Node.js 22+
    - Deno 2.9+
    - Bun 1.4+
- If you want to use the MCP server, you need an lnkcnt instance URL.

## Usage

> The examples mainly use Node.js, but you can also use Deno or Bun with commands like the following:
>
> ```sh
> deno run --allow-read --allow-run=deno --allow-env npm:lnkcnt <arguments>
> bunx lnkcnt <arguments>
> ```

Show help:

```sh
npx lnkcnt
npx lnkcnt --help
```

Show version:

```sh
npx lnkcnt -v
npx lnkcnt --version
```

Show the MCP server config file:

```sh
npx lnkcnt mcp
```

Run the MCP server immediately:

```sh
npx lnkcnt mcp http://localhost:3000
```

For more information about the MCP server, see [@lnkcnt/mcp-server](https://www.npmjs.com/package/@lnkcnt/mcp-server).

### Exit codes

| Code  | Meaning                                                          |
| ----- | ---------------------------------------------------------------- |
| `0`   | Normal exit                                                      |
| `1`   | Unknown command / invalid arguments / MCP server failed to start |
| `2`   | Invalid instance URL                                             |
| Other | Code returned by the MCP server                                  |

## Development

Install dependencies, then run the checks:

```sh
pnpm install
pnpm lint
pnpm test
```

To verify that it works, create a package outside the repository:

```sh
pnpm pack --pack-destination <dir-outside-repo>
```

Then run the package from outside the repository:

```sh
npx --package <dir-outside-repo>/lnkcnt-<version>.tgz lnkcnt --help
```

You must run the command from outside the repository.\
When run inside the repository, `npx lnkcnt` uses the current repository instead of the package.

Notes:

- Using `npm` may cause `EBADDEVENGINES`. Use `pnpm`.

## License

[MIT](LICENSE)
