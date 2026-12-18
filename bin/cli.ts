#!/usr/bin/env node
import { spawn, type ChildProcess } from "node:child_process";
import { readFileSync } from "node:fs";

/** npm package name of the MCP server that this CLI wraps. */
const MCP_SERVER_PACKAGE = "@lnkcnt/mcp-server";

/** Signals that the wrapper forwards to the MCP server child process. */
const FORWARDED_SIGNALS: readonly NodeJS.Signals[] = ["SIGINT", "SIGTERM"];

/** Arguments that print the help text. */
const HELP_FLAGS: readonly string[] = ["help", "-h", "--help"];

/** Arguments that print the package version. */
const VERSION_FLAGS: readonly string[] = ["-v", "--version"];

/** Hint appended to every error message. */
const HELP_HINT = 'Run "npx lnkcnt --help" for usage.';

/** Help text printed to stdout. */
const HELP_TEXT = `lnkcnt: A URL shortener that lets you shorten URLs without signing up and counts clicks for each short link.

Caution: lnkcnt is a learning project. It is not suitable for production use or for deployment as a public server.

Links:
  GitHub:      https://github.com/lnkcnt/lnkcnt
  MCP server:  https://github.com/lnkcnt/mcp-server

Usage:
  npx lnkcnt               Show this help message (also: help, -h, --help)
  npx lnkcnt -v            Show the CLI version (also: --version)
  npx lnkcnt mcp           Print an MCP client config example as JSON
  npx lnkcnt mcp <url>     Run the MCP server (@lnkcnt/mcp-server) against an lnkcnt instance URL`;

/** MCP client configuration example printed by \`lnkcnt mcp\` without a URL. */
const MCP_CONFIG_EXAMPLE = {
    mcpServers: {
        "lnkcnt-mcp-server": {
            command: "npx",
            args: ["-y", MCP_SERVER_PACKAGE, "<lnkcnt-instance-url>"],
        },
    },
};

/**
 * Writes an error message to stderr and sets the process exit code.
 * @param message Text to print to stderr.
 * @param exitCode Exit code to set on the process.
 */
function fail(message: string, exitCode: number): void {
    console.error(message);
    process.exitCode = exitCode;
}

/**
 * Reads the version field from the package.json next to the compiled output.
 * @returns The version string declared in package.json.
 */
function readVersion(): string {
    const manifest: unknown = JSON.parse(
        readFileSync(new URL("../package.json", import.meta.url), "utf8"),
    );
    if (
        typeof manifest === "object" &&
        manifest !== null &&
        "version" in manifest &&
        typeof manifest.version === "string"
    ) {
        return manifest.version;
    }
    throw new Error("package.json does not contain a string version field.");
}

/**
 * Parses a string as an http or https URL.
 * @param input The raw URL argument.
 * @returns The parsed URL, or undefined when the input is not a valid http or https URL.
 */
function parseHttpUrl(input: string): URL | undefined {
    try {
        const url = new URL(input);
        return url.protocol === "http:" || url.protocol === "https:"
            ? url
            : undefined;
    } catch {
        return undefined;
    }
}

/**
 * Starts the MCP server package for the given instance URL with inherited stdio.
 * On Windows a shell is required to resolve npx, so the whole command is passed as one string.
 * @param input The instance URL exactly as the user typed it.
 * @param url The parsed instance URL.
 * @returns The spawned child process.
 */
function spawnMcpServer(input: string, url: URL): ChildProcess {
    if (process.platform === "win32") {
        return spawn(`npx -y ${MCP_SERVER_PACKAGE} "${url.href}"`, {
            stdio: "inherit",
            shell: true,
        });
    }
    return spawn("npx", ["-y", MCP_SERVER_PACKAGE, input], {
        stdio: "inherit",
    });
}

/**
 * Runs the MCP server for the given instance URL and mirrors its exit status.
 * The wrapper writes nothing to stdout so that the MCP protocol stream stays clean.
 * @param target The instance URL argument given to `lnkcnt mcp`.
 */
function runMcpServer(target: string): void {
    const url = parseHttpUrl(target);
    if (url === undefined) {
        fail(
            `Invalid URL: "${target}". Expected an http or https URL. ${HELP_HINT}`,
            2,
        );
        return;
    }

    const child = spawnMcpServer(target, url);
    const listeners = new Map<NodeJS.Signals, () => void>();
    let settled = false;

    /**
     * Removes the signal listeners that forward signals to the child process.
     */
    const removeListeners = (): void => {
        for (const [signal, listener] of listeners) {
            process.off(signal, listener);
        }
        listeners.clear();
    };

    for (const signal of FORWARDED_SIGNALS) {
        /**
         * Forwards one signal received by the wrapper to the child process.
         */
        const listener = (): void => {
            child.kill(signal);
        };
        listeners.set(signal, listener);
        process.on(signal, listener);
    }

    child.on("error", (error: Error) => {
        if (settled) {
            return;
        }
        settled = true;
        removeListeners();
        fail(`Failed to start the MCP server: ${error.message}`, 1);
    });

    child.on("exit", (code: number | null, signal: NodeJS.Signals | null) => {
        if (settled) {
            return;
        }
        settled = true;
        removeListeners();
        if (signal !== null) {
            // Re-raise the signal so that the wrapper ends the same way as the child.
            process.kill(process.pid, signal);
            return;
        }
        process.exitCode = code ?? 1;
    });
}

/**
 * Handles the `mcp` command, which prints a config example or runs the MCP server.
 * @param args Arguments that follow the `mcp` command.
 */
function handleMcp(args: readonly string[]): void {
    const [target, ...extra] = args;
    if (target === undefined) {
        console.log(JSON.stringify(MCP_CONFIG_EXAMPLE, null, 4));
        return;
    }
    if (extra.length > 0) {
        fail(`Unexpected extra arguments after "mcp". ${HELP_HINT}`, 1);
        return;
    }
    runMcpServer(target);
}

/**
 * Routes the command line arguments to the matching command.
 * @param args Command line arguments after the program name.
 */
function main(args: readonly string[]): void {
    const [command, ...rest] = args;

    if (command === undefined) {
        console.log(HELP_TEXT);
        return;
    }
    if (command === "mcp") {
        handleMcp(rest);
        return;
    }
    if (rest.length > 0) {
        fail(`Unexpected extra arguments after "${command}". ${HELP_HINT}`, 1);
        return;
    }
    if (HELP_FLAGS.includes(command)) {
        console.log(HELP_TEXT);
        return;
    }
    if (VERSION_FLAGS.includes(command)) {
        console.log(readVersion());
        return;
    }
    fail(`Unknown command: "${command}". ${HELP_HINT}`, 1);
}

main(process.argv.slice(2));
