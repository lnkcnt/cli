# lnkcnt CLI

`lnkcnt` is a small command line wrapper for [lnkcnt](https://github.com/lnkcnt/lnkcnt), a URL shortener that lets you shorten URLs without signing up and counts clicks for each short link. It is available through `npx lnkcnt`.

> **Caution:** lnkcnt is a learning project. It is not suitable for production use or for deployment as a public server.

## How the pieces fit together

| Part               | Package or repository                                        | Role                                                                                                           |
| ------------------ | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| lnkcnt app         | [github.com/lnkcnt/lnkcnt](https://github.com/lnkcnt/lnkcnt) | A Next.js app that shortens URLs and counts clicks. You self-host it.                                          |
| MCP server         | [`@lnkcnt/mcp-server`](https://github.com/lnkcnt/mcp-server) | An MCP server that talks to an lnkcnt instance over stdio.                                                     |
| CLI (this package) | [github.com/lnkcnt/cli](https://github.com/lnkcnt/cli)       | The `lnkcnt` npm package. A thin wrapper that shows help, prints MCP client config, and starts the MCP server. |

This CLI does not contain the shortener itself. It only helps you find the MCP server setup and run it.

## Requirements

- Node.js `>=22.0.0 <27.0.0`
- An lnkcnt instance URL (`http://` or `https://`) if you want to use the MCP server

## Usage

Show the help text:

```sh
npx lnkcnt
npx lnkcnt --help
```

Show the version:

```sh
npx lnkcnt -v
npx lnkcnt --version
```

Print an MCP client config example as JSON:

```sh
npx lnkcnt mcp
```

Output:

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

Replace `<lnkcnt-instance-url>` with the URL of your lnkcnt instance and add the object to your MCP client configuration.

Run the MCP server directly for an instance:

```sh
npx lnkcnt mcp https://short.example.com
```

This runs `npx -y @lnkcnt/mcp-server <url>` with stdio attached to your terminal. The wrapper writes nothing to stdout, so the MCP protocol stream stays clean. The wrapper exits with the same exit code, or the same signal, as the MCP server.

### MCP tools

The MCP server exposes these tools:

- `shorten_url`: create a short link for a URL.
- `get_url_info`: look up information about a short link.
- `report_url`: report a short link.
- `get_url_stats`: read click statistics for a short link.

### Exit codes

| Code  | Meaning                                                                             |
| ----- | ----------------------------------------------------------------------------------- |
| `0`   | Success, or the MCP server exited with code 0                                       |
| `1`   | Unknown command, unexpected extra arguments, or the MCP server could not be started |
| `2`   | The `mcp` URL argument is not a valid `http` or `https` URL                         |
| other | The MCP server exited with that code                                                |

## Development

Install dependencies, then run the checks:

```sh
pnpm install
pnpm lint
pnpm test
```

`pnpm test` builds the package first and then runs the Vitest suite. The tests do not use the network. The `mcp <url>` forwarding tests use a fake `npx` script placed on `PATH`, and they are skipped on Windows.

To test the package as it would be installed, create a tarball outside the repository:

```sh
pnpm pack --pack-destination <dir-outside-repo>
```

Then, from a directory outside the repository, run the tarball:

```sh
npx --package <dir-outside-repo>/lnkcnt-0.1.0.tgz lnkcnt --help
```

Run this from outside the repository. Inside the repository, `npx lnkcnt` resolves to the local package instead of the tarball.

Notes:

- `npm` commands inside this repository fail with `EBADDEVENGINES` because `devEngines` requires pnpm. Use `pnpm` here.
- Runtime dependencies are kept at zero. Development tools are listed as `devDependencies`.

## Pre-publish checklist

1. Log in to npm with 2FA enabled: `pnpm login`.
2. Check that `lnkcnt` is still unclaimed from outside the repository: `npm view lnkcnt` should return 404. npm's similar-name policy may still reject the name even when it is unclaimed.
3. Commit and push to [lnkcnt/cli](https://github.com/lnkcnt/cli). `pnpm publish` requires a clean git tree and a publish branch named `main` or `master`.
4. Make sure the app repository README is pushed to [lnkcnt/lnkcnt](https://github.com/lnkcnt/lnkcnt).
5. Check the version in `package.json` and run `pnpm pack --dry-run`. The package should contain only `dist/`, `package.json`, `README.md`, and `LICENSE`.
6. Run `pnpm publish`.
7. Verify the release from outside the repository: `npx lnkcnt@latest -v`.

Note on provenance: the `repository` field in `package.json` points to `lnkcnt/lnkcnt`, so npm's source link leads to the app repository instead of this CLI. If you want provenance or trusted publishing for this package, change `repository` to `lnkcnt/cli` first.

## License

MIT
