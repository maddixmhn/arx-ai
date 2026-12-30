import { ProviderDriverKind } from "@t3tools/contracts";
import { expect, it } from "vite-plus/test";
import { visitMarkdownLines } from "./markdownLinks.ts";
import { findNamedThreadPullRequest, referencesNameLink } from "./paletteSearch.ts";
import { toolOutputIndicatesFailure } from "./toolOutput.ts";
import { parseVsCodeThemeFile } from "./vscodeThemeImport.ts";
import { hubRoutes } from "./usageLimits.ts";
import { isBareGitConfig } from "./git.ts";
import { fileBasename, stripTrailingSeparators, workspaceRelativeFilePath } from "./path.ts";

it("keeps internal separator runs and respects POSIX filenames", () => {
  const root = "/" + "/".repeat(50000) + "root";
  expect(fileBasename(root)).toBe("root");
  expect(workspaceRelativeFilePath(root, root)).toBe(".");
  expect(stripTrailingSeparators(root + "\\/", true)).toBe(root + "\\");
  expect(stripTrailingSeparators(root + "\\/", false)).toBe(root);
});

it("handles an unfinished Git section without retrying whitespace", () => {
  const input = "[" + " ".repeat(50000) + "x";
  expect(isBareGitConfig(input)).toBe(false);
  expect(isBareGitConfig("[ core ] bare = true")).toBe(true);
});

it("rejects incomplete exit codes and color functions in linear time", () => {
  const spaces = " ".repeat(50000);
  expect(toolOutputIndicatesFailure("exit code" + spaces + "x")).toBe(false);
  expect(toolOutputIndicatesFailure("exit code : 4")).toBe(true);
  expect(() =>
    parseVsCodeThemeFile({ colors: { "editor.background": "color(srgb" + spaces + "x" } }),
  ).toThrow();
});

it("handles long hosts, paths and incomplete pull request numbers", () => {
  const prs = [{ number: 7 }];
  const link = "example.org/" + "/".repeat(50000) + "x";
  expect(referencesNameLink([link], link + "/")).toBe(true);
  expect(findNamedThreadPullRequest("pr" + " ".repeat(50000) + "x", prs)).toBeUndefined();
  expect(findNamedThreadPullRequest(".".repeat(50000) + "x", prs)).toBeUndefined();
  expect(findNamedThreadPullRequest("pr #7", prs)).toBe(prs[0]);
});

it("scans an unfinished model suffix once", () => {
  expect(typeof hubRoutes([], ProviderDriverKind.make("codex"), "(".repeat(50000))).toBe(
    "function",
  );
});

it("rejects unfinished Markdown table delimiters without retrying spaces", () => {
  const input = "a | b\n|---" + " ".repeat(50000) + "x";
  const lines: string[] = [];
  visitMarkdownLines(input, (line) => lines.push(line));
  expect(lines).toHaveLength(2);
});
