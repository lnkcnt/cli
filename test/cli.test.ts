import { spawnSync, type SpawnSyncReturns } from "node:child_process";
import { readFileSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile, chmod } from "node:fs/promises";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, beforeAll, afterAll } from "vitest";

/** Absolute path to the compiled CLI entry point. The test script builds it first. */
const CLI_PATH: string = fileURLToPath(
    new URL("../dist/cli.js", import.meta.url),
);

/** Parsed package.json of this repository, used to compare the version output. */
const PACKAGE_JSON: { version: string } = JSON.parse(
    readFileSync(new URL("../package.json", import.meta.url), "utf8"),
) as { version: string };

/** Expected MCP client config printed by `lnkcnt mcp` without a URL. */
const EXPECTED_MCP_CONFIG = {
    mcpServers: {
        "lnkcnt-mcp-server": {
            command: "npx",
            args: ["-y", "@lnkcnt/mcp-server", "<lnkcnt-instance-url>"],
        },
    },
};

/** Sample instance URL used when forwarding to the MCP server. */
const INSTANCE_URL = "https://short.example.com/";

/**
 * Runs the compiled CLI as a child process and captures its output.
 * @param args Command line arguments passed to the CLI.
 * @param env Environment variables for the child process.
 * @returns The synchronous spawn result with string stdout and stderr.
 */
function runCli(
    args: readonly string[],
    env: NodeJS.ProcessEnv = process.env,
): SpawnSyncReturns<string> {
    return spawnSync(process.execPath, [CLI_PATH, ...args], {
        encoding: "utf8",
        env,
    });
}

describe("help", () => {
    /**
     * Asserts that the CLI prints the help text with exit code 0.
     * @param args Command line arguments that should trigger the help text.
     */
    const expectHelp = (args: readonly string[]): void => {
        const result = runCli(args);
        expect(result.status).toBe(0);
        expect(result.stdout).toContain("learning project");
        expect(result.stdout).toContain("https://github.com/lnkcnt/lnkcnt");
        expect(result.stdout).toContain("https://github.com/lnkcnt/mcp-server");
        expect(result.stderr).toBe("");
    };

    it("prints the help text when no arguments are given", () => {
        expectHelp([]);
    });

    it.each([["help"], ["-h"], ["--help"]])(
        "prints the help text for %s",
        (flag) => {
            expectHelp([flag]);
        },
    );

    it("rejects extra arguments after help", () => {
        const result = runCli(["help", "extra"]);
        expect(result.status).toBe(1);
        expect(result.stdout).toBe("");
        expect(result.stderr).toContain("--help");
    });
});

describe("version", () => {
    it.each([["-v"], ["--version"]])(
        "prints the package version for %s",
        (flag) => {
            const result = runCli([flag]);
            expect(result.status).toBe(0);
            expect(result.stdout.trim()).toBe(PACKAGE_JSON.version);
            expect(result.stderr).toBe("");
        },
    );

    it("rejects extra arguments after the version flag", () => {
        const result = runCli(["-v", "extra"]);
        expect(result.status).toBe(1);
        expect(result.stdout).toBe("");
        expect(result.stderr).toContain("--help");
    });
});

describe("mcp config example", () => {
    it("prints only the MCP client config as pretty-printed JSON", () => {
        const result = runCli(["mcp"]);
        expect(result.status).toBe(0);
        expect(result.stderr).toBe("");
        expect(JSON.parse(result.stdout)).toEqual(EXPECTED_MCP_CONFIG);
        expect(result.stdout).toBe(
            `${JSON.stringify(EXPECTED_MCP_CONFIG, null, 4)}\n`,
        );
    });
});

describe("mcp argument validation", () => {
    it.each([["ftp://x"], ["garbage"]])(
        "rejects the invalid URL %s with exit code 2",
        (target) => {
            const result = runCli(["mcp", target]);
            expect(result.status).toBe(2);
            expect(result.stdout).toBe("");
            expect(result.stderr).toContain("Invalid URL");
        },
    );

    it("rejects extra arguments after mcp <url> with exit code 1", () => {
        const result = runCli(["mcp", INSTANCE_URL, "extra"]);
        expect(result.status).toBe(1);
        expect(result.stdout).toBe("");
        expect(result.stderr).toContain("--help");
    });
});

describe("unknown commands", () => {
    it("rejects an unknown command with exit code 1 and a help hint on stderr", () => {
        const result = runCli(["bogus"]);
        expect(result.status).toBe(1);
        expect(result.stdout).toBe("");
        expect(result.stderr).toContain("bogus");
        expect(result.stderr).toContain("--help");
    });

    it("rejects extra arguments after an unknown command", () => {
        const result = runCli(["bogus", "extra"]);
        expect(result.status).toBe(1);
        expect(result.stdout).toBe("");
        expect(result.stderr).not.toBe("");
    });
});

describe.skipIf(process.platform === "win32")("mcp forwarding to npx", () => {
    /** Temporary directory holding the fake npx executable and its recorded arguments. */
    let fakeDir = "";
    /** File where the fake npx writes the arguments it received, one per line. */
    let argsFile = "";
    /** PATH value that puts the fake npx ahead of the system npx. */
    let fakePath = "";

    beforeAll(async () => {
        fakeDir = await mkdtemp(join(tmpdir(), "lnkcnt-cli-test-"));
        argsFile = join(fakeDir, "args.txt");
        const npxPath = join(fakeDir, "npx");
        // The fake npx records its arguments, then either exits 7 or kills itself with SIGTERM.
        const script = [
            "#!/bin/sh",
            `printf '%s\\n' "$@" > '${argsFile}'`,
            'if [ "$FAKE_NPX_MODE" = "signal" ]; then',
            "    kill -s TERM $$",
            "fi",
            "exit 7",
            "",
        ].join("\n");
        await writeFile(npxPath, script, "utf8");
        await chmod(npxPath, 0o755);
        fakePath = `${fakeDir}${delimiter}${process.env.PATH ?? ""}`;
    });

    afterAll(async () => {
        await rm(fakeDir, { recursive: true, force: true });
    });

    /**
     * Builds the environment that makes the wrapper use the fake npx.
     * @param mode Behavior of the fake npx: "exit" or "signal".
     * @returns The environment for the child process.
     */
    const fakeEnv = (mode: "exit" | "signal"): NodeJS.ProcessEnv => ({
        ...process.env,
        PATH: fakePath,
        FAKE_NPX_MODE: mode,
    });

    it("runs npx -y @lnkcnt/mcp-server <url> and propagates the exit code", async () => {
        const result = runCli(["mcp", INSTANCE_URL], fakeEnv("exit"));
        expect(result.status).toBe(7);
        expect(result.signal).toBeNull();
        expect(result.stdout).toBe("");
        const recorded = (await readFile(argsFile, "utf8"))
            .split("\n")
            .filter((line) => line !== "");
        expect(recorded).toEqual(["-y", "@lnkcnt/mcp-server", INSTANCE_URL]);
    });

    it("ends with the same signal when the child is killed by a signal", () => {
        const result = runCli(["mcp", INSTANCE_URL], fakeEnv("signal"));
        expect(result.signal).toBe("SIGTERM");
        expect(result.stdout).toBe("");
    });
});
