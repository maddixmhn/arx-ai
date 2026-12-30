// Run with node --test. Load only local pure declarations so these checks also
// run in a worktree without workspace dependencies or a browser.
import * as NodeAssert from "node:assert/strict";
import * as NodeFS from "node:fs";
import * as NodeModule from "node:module";
import * as NodeTest from "node:test";
import * as NodeVM from "node:vm";

function source(file) {
  const path = file.startsWith("evals/") ? file : "packages/" + file.replace("/", "/src/");
  return NodeFS.readFileSync(new URL("../../" + path + ".ts", import.meta.url), "utf8");
}
function section(file, start, end = "\n}") {
  const text = source(file);
  const from = text.indexOf(start);
  const to = text.indexOf(end, from + start.length);
  NodeAssert.ok(from >= 0 && to > from, file + " " + start);
  return text.slice(from, to + (end === "\n}" ? 2 : 0));
}
function load(code, names) {
  const js = NodeModule.stripTypeScriptTypes(code.replace(/^export /gm, ""));
  return NodeVM.runInNewContext(js + "\n;({" + names + "})", {}, { timeout: 1000 });
}
const check = NodeTest.test;
const spaces = " ".repeat(50000);
const path = load(
  source("shared/path"),
  "fileBasename,workspaceRelativeFilePath,stripTrailingSeparators",
);
check("path separators", () => {
  const root = "/".repeat(50000) + "root";
  NodeAssert.equal(path.fileBasename(root), "root");
  NodeAssert.equal(path.workspaceRelativeFilePath(root, root), ".");
  NodeAssert.equal(path.stripTrailingSeparators(root + "\\/", true), root + "\\");
});
const { isSshAuthFailure, isSshAgentSigningFailure } = load(
  section("ssh/auth", "function isSshAuthFailure") +
    "\n" +
    section("ssh/auth", "function isSshAgentSigningFailure"),
  "isSshAuthFailure,isSshAgentSigningFailure",
);
check("SSH diagnostics", () => {
  NodeAssert.equal(isSshAuthFailure("permission denied (publickey".repeat(5000)), false);
  NodeAssert.equal(isSshAuthFailure("Permission denied (publickey)"), true);
  const prefix = "sign_and_send_pubkey: signing failed for ";
  NodeAssert.equal(isSshAgentSigningFailure(prefix.repeat(5000)), false);
  NodeAssert.equal(isSshAgentSigningFailure(prefix + "item from agent:"), true);
});
const { summaryLinkLabels } = load(
  section(
    "shared/markdownLinks",
    "function markdownRunEndFinder",
    "const LINK_SCAN_BLOCK_PATTERN",
  ) + section("shared/markdownLinks", "function summaryLinkLabels"),
  "summaryLinkLabels",
);
check("summary links", () => {
  const s = "[".repeat(50000);
  NodeAssert.equal(summaryLinkLabels(s, true), s);
  NodeAssert.equal(summaryLinkLabels("![text](a(b)) [](c)", false), "text [](c)");
});
const { protectWorkflowCode } = load(
  section("client-runtime/workflows", "function protectWorkflowCode"),
  "protectWorkflowCode",
);
check("workflow code spans", () => {
  const ticks = "\x60".repeat(50000);
  NodeAssert.equal(protectWorkflowCode("a" + ticks, []), "a" + ticks);
  const code = [];
  NodeAssert.equal(protectWorkflowCode("\x60abc\x60", code), "\x000\x00");
  NodeAssert.equal(code[0], "abc");
});
const { withoutAssignments } = load(
  section("evals/mcp-tool-use/secret-grading", "function withoutAssignments"),
  "withoutAssignments",
);
check("assignment boundaries", () => {
  const input = "A=" + "'x'".repeat(15000);
  NodeAssert.equal(withoutAssignments(input), input);
  NodeAssert.equal(withoutAssignments("A='two words' B=$(echo hi) run"), "run");
});
const { tokens } = load(
  section("evals/mcp-tool-use/device-grading", "const tokens = (source:", "const unquote"),
  "tokens",
);
check("unfinished shell quotes", () => {
  NodeAssert.ok(tokens("\x60" + "\\".repeat(50000)).length);
  NodeAssert.equal(tokens("\x60echo hi\x60")[0], "\x60echo hi\x60");
});
const { fileBeforeDash } = load(
  section("terminal-ghostty/links", "function fileBeforeDash"),
  "fileBeforeDash",
);
check("terminal file candidates", () => {
  NodeAssert.equal(fileBeforeDash("x.ts—".repeat(10000) + "/end"), undefined);
  NodeAssert.equal(fileBeforeDash("src/a.ts—note"), "src/a.ts");
});
const { replaceStyles } = load(
  section("shared/projectFaviconColorScheme", "function replaceStyles"),
  "replaceStyles",
);
check("SVG elements", () => {
  const text = "<style>".repeat(10000);
  NodeAssert.equal(
    replaceStyles(text, () => ""),
    text,
  );
  NodeAssert.equal(
    replaceStyles("<!--<style>x</style>--><style>y</style>", (_, css) => css),
    "<!--<style>x</style>-->y",
  );
});
const { wrapInlineMarker } = load(
  section("shared/markdownClipboard", "function wrapInlineMarker"),
  "wrapInlineMarker",
);
check("clipboard whitespace", () => {
  NodeAssert.equal(wrapInlineMarker("a" + spaces + "b ", "*"), "*a" + spaces + "b* ");
});
const { stripTrailing } = load(
  section("shared/composerContextLegacy", "function stripTrailing("),
  "stripTrailing",
);
check("legacy context", () => {
  NodeAssert.equal(stripTrailing("<element_context>\n".repeat(5000), "element_context"), null);
  NodeAssert.equal(
    stripTrailing("x\n<element_context>\ny\n</element_context>", "element_context").body,
    "y",
  );
});
const { normalizeT3McpToolLabel } = load(
  section("shared/t3McpToolPresentation", "function normalizeT3McpToolLabel"),
  "normalizeT3McpToolLabel",
);
check("tool status", () => {
  NodeAssert.equal(normalizeT3McpToolLabel("a" + spaces + "x"), "a" + spaces + "x");
  NodeAssert.equal(normalizeT3McpToolLabel("a completed "), "a");
});
const { modelShortName } = load(source("provider-core/modelShortName"), "modelShortName");
check("model parentheses", () => {
  NodeAssert.equal(modelShortName("(".repeat(50000), []), undefined);
});

const { stripTrailingExitCode } = load(
  section("shared/toolActivity", "function stripTrailingExitCode"),
  "stripTrailingExitCode",
);
check("exit metadata", () => {
  NodeAssert.equal(stripTrailingExitCode("a" + spaces + "b"), "a" + spaces + "b");
  NodeAssert.equal(stripTrailingExitCode("a <exited with exit code 1>"), "a");
});
const { normalizePathEntry } = load(
  section("shared/shell", "function normalizePathEntry"),
  "normalizePathEntry",
);
check("quoted path entries", () => {
  const entry = "a" + '"'.repeat(50000) + "b";
  NodeAssert.equal(normalizePathEntry('"' + entry + '"', "win32"), entry);
});
const { inlineMatch } = load(
  section("shared/grepOutput", "const PATH_LINE_TEXT", "/**"),
  "inlineMatch",
);
check("grep line boundaries", () => {
  NodeAssert.equal(inlineMatch("a" + ":1:".repeat(20000) + "\u2028"), undefined);
  NodeAssert.equal(inlineMatch("a:0:b:3:text").line, 3);
});
const { toolOutputIndicatesFailure } = load(
  section("shared/toolOutput", "const FAILURE_HINT", "export function commandIndicatesFailure"),
  "toolOutputIndicatesFailure",
);
check("exit status", () => {
  NodeAssert.equal(toolOutputIndicatesFailure("exit code" + spaces + "x"), false);
  NodeAssert.equal(toolOutputIndicatesFailure("exit code : 4"), true);
});
const { parseColorFunction } = load(
  section("shared/vscodeThemeImport", "function parseColorFunction"),
  "parseColorFunction",
);
check("incomplete colors", () =>
  NodeAssert.equal(parseColorFunction("color(srgb" + spaces + "x"), null),
);
const { TABLE_DELIMITER_PATTERN } = load(
  section("shared/markdownLinks", "const TABLE_DELIMITER_PATTERN", "\n"),
  "TABLE_DELIMITER_PATTERN",
);
check("table delimiters", () => {
  NodeAssert.equal(TABLE_DELIMITER_PATTERN.test("|---" + spaces + "x"), false);
  NodeAssert.equal(TABLE_DELIMITER_PATTERN.test("| -- | :--: | "), true);
});
const { isGoogleAuthorizationHost } = load(
  NodeFS.readFileSync(
    new URL("../../apps/server/src/mcp/McpClientOAuth.ts", import.meta.url),
    "utf8",
  ).match(/function isGoogleAuthorizationHost[^}]*}/)[0],
  "isGoogleAuthorizationHost",
);
NodeTest.test("authorization host boundaries", () => {
  NodeAssert.equal(isGoogleAuthorizationHost("accounts.google.com"), true);
  NodeAssert.equal(isGoogleAuthorizationHost("othergoogle.com"), false);
  NodeAssert.equal(isGoogleAuthorizationHost("google.com.example"), false);
});
const { readTail } = load(
  "function readTail(raw) {\n" +
    section(
      "client-runtime/work-log/itemDetail",
      "const reminder = /<",
      "  const note = continuation",
    ) +
    "return continuation?.[1] ?? eof?.[1]; }",
  "readTail",
);
check("incomplete file read notes", () => {
  const note = "\n\n(End of file - total 2 lines)";
  const more = "\n\n(Showing lines 1-2. Use offset=3 to continue.)";
  for (const tag of [note, more]) {
    NodeAssert.equal(readTail((tag + "\n\n<system-reminder>").repeat(3000)), undefined);
    NodeAssert.ok(readTail(tag));
  }
});
const { splitQualifiedMcpTool } = load(
  section("shared/t3McpToolPresentation", "function splitQualifiedMcpTool"),
  "splitQualifiedMcpTool",
);
check("qualified MCP names", () => {
  NodeAssert.equal(splitQualifiedMcpTool("mcp__" + "_".repeat(50000) + "\nx"), null);
  NodeAssert.equal(splitQualifiedMcpTool("MCP__server__read__all").tool, "read__all");
});
const { isBareGitConfig } = load(
  section("shared/git", "function* gitConfigLines", "export function parseOriginUrlFromGitConfig"),
  "isBareGitConfig",
);
check("Git section headers", () => {
  NodeAssert.equal(isBareGitConfig("[" + spaces + "x"), false);
  NodeAssert.equal(isBareGitConfig("[ core ] bare = true"), true);
});
const { hubRoutes } = load(section("shared/usageLimits", "function hubRoutes"), "hubRoutes");
check("model suffixes", () => {
  NodeAssert.equal(typeof hubRoutes([], "codex", "(".repeat(50000)), "function");
  const account = { models: ["a"], driver: "other" };
  NodeAssert.equal(hubRoutes([{ accounts: [account] }], "codex", "a(high)")(account), true);
});
const { mcpServerNameBase } = load(
  section("contracts/agentTools", "const MCP_SERVER_NAME_MAX_CHARS", "\n") +
    "\n" +
    section("contracts/agentTools", "const mcpServerNameBase", "const numberedMcpServerName"),
  "mcpServerNameBase",
);
check("server slugs", () => {
  NodeAssert.equal(mcpServerNameBase("a" + "-".repeat(50000) + "b").length, 48);
  NodeAssert.equal(mcpServerNameBase("A---"), "a");
});

// Exercise the expressions in their owning files, including private call sites.
const cases = [
  [
    "provider-core/server/textGenerationUtils",
    "withoutTrailingPeriod = singleLine.replace(",
    ', ""',
    ".".repeat(50000) + "x",
  ],
  [
    "provider-core/server/failure",
    "const trailing = /(?<![),.;!?]",
    ".exec(match)",
    "!".repeat(50000) + "x",
  ],
  ["shared/composerContextReferences", "record.diff.replace(", ', ""', "\n".repeat(50000) + "x"],
  ["shared/composerContextReferences", ".replace(/^-+|", ', ""', "x" + "-".repeat(50000) + "y"],
  [
    "client-runtime/state/providerInstanceDisplay",
    ".map((word) => word.replace(",
    ', ""',
    "x" + "'".repeat(50000) + "y",
  ],
  ["shared/markdownClipboard", ".replace(/(?:(?<![", ', " "', "x" + spaces + "y"],
  [
    "client-runtime/workspaceBasenameLookup",
    "options.findIndex((word) => ",
    ".test(word)",
    "-" + "c".repeat(50000) + "!",
  ],
  [
    "client-runtime/work-log/commandLabel",
    'const hasShortCommand = (\n      shell === "zsh" ? ',
    " : ",
    "+" + "c".repeat(50000) + "!",
  ],
  [
    "client-runtime/work-log/commandLabel",
    'if (shell === "zsh" && /^[-+]',
    ".test(flags)",
    "+" + "b".repeat(50000) + "!",
  ],
  [
    "shared/usageLimits",
    "const labelGroup = label\n    .match(",
    ")?.[1]",
    "a · ".repeat(15000) + "\nx",
  ],
  ["shared/paletteSearch", "const LINK = ", ";", ".".repeat(50000)],
  [
    "shared/paletteSearch",
    "const number = /^(?:(pr|pull request|pull|issue)",
    ".exec(query)",
    "pr" + spaces + "x",
  ],
  [
    "shared/t3McpToolPresentation",
    "const namespaceMatch =\n    ",
    ".exec(",
    "t3code·" + spaces + "x\ny",
  ],
  [
    "source-control-gitlab/server/GitLabSourceControlProvider",
    "matchFirst(output, [\n      ",
    ",\n",
    "Logged in to ".repeat(5000),
  ],
  [
    "client-runtime/operations/projects",
    "withoutQuery)) ||\n    ",
    ".test(withoutQuery)",
    "@".repeat(50000),
  ],
];
for (const [file, prefix, suffix, input] of cases) {
  const literal = section(file, prefix, suffix);
  const pattern = load(
    "const pattern = " +
      literal.slice(prefix.indexOf("/") < 0 ? prefix.length : prefix.indexOf("/")) +
      ";",
    "pattern",
  ).pattern;
  check(file + " " + input[0], () => NodeAssert.equal(pattern.test(input), false));
}
NodeTest.test(
  "worker dispatch rejects inherited names and accepts a registered handler",
  async () => {
    const text = NodeFS.readFileSync(
      new URL("../../apps/web/src/components/files/office/worker-rpc.ts", import.meta.url),
      "utf8",
    );
    const worker = new EventTarget();
    const replies = [];
    const done = Promise.withResolvers();
    worker.postMessage = (reply) => {
      replies.push(reply);
      if (replies.length === 3) done.resolve();
    };
    const source = text.slice(
      text.indexOf("function serveWorker"),
      text.indexOf("/** Frees the bitmaps"),
    );
    NodeVM.runInNewContext(
      NodeModule.stripTypeScriptTypes(source) + "\nserveWorker({read: value => value})",
      {
        self: worker,
        AbortController,
        setTimeout,
        Transfer: function Transfer() {},
      },
    );
    for (const [id, method] of ["constructor", "toString", "read"].entries()) {
      worker.dispatchEvent(new MessageEvent("message", { data: { id, method, input: "ok" } }));
    }
    await done.promise;
    NodeAssert.deepEqual(
      replies.map((reply) => reply.ok),
      [false, false, true],
    );
    NodeAssert.equal(replies[2].value, "ok");
  },
);
