# ARX AI code scanning review

Locations use the supplied line numbers. A repeated location counts once per alert. This is a source review, with no new CodeQL run.

| Supplied group                     | Repaired | Not a fault | Not reached |
| ---------------------------------- | -------: | ----------: | ----------: |
| JavaScript before the regex alerts |        4 |          36 |           0 |
| JavaScript regex alerts            |       71 |          13 |           0 |
| Python                             |       10 |           0 |           0 |
| Total                              |       85 |          49 |           0 |

The 134 rows include both reports at paletteSearch.ts 2102. Repaired means changed in this worktree. Closure still needs a fresh scan. Treat workspace text, tool output, remote responses, provider labels, Markdown and SVG as potentially long. Local scenarios and fixtures have narrower inputs.

## Repaired

- js/reflected-xss — scripts/arx/ui-check.mjs 23 and apps/server/src/peer/PeerNameLookup.test.ts 194 serve reflected paths as plain text.
- js/unvalidated-dynamic-method-call — apps/web/src/components/files/office/worker-rpc.ts 234 requires a callable own property.
- js/incomplete-url-substring-sanitization — apps/server/src/mcp/McpClientOAuth.ts 547 checks the domain boundary.
- py/stack-trace-exposure — arx/engine/arx/web/app.py 371, 378, 419, 426, 456, 488, 811, 827, 853. Market, playlist, topic, science, chat, speech and confirmation failures omit raw exception messages.
- js/polynomial-redos — packages/shared/src/path.ts 48, 49, 168, 192, 199, 278, fileLinks.ts 95, 98, 192, markdownLinks.ts 335, 436, 438, git.ts 169, cliRelease.ts 51 and relayJwt.ts 49 use one backward separator scan.
- js/polynomial-redos — packages/client-runtime/src/workspaceBasenameLookup.ts 338, operations/projects.ts 284, state/projects.ts 150 and connection/routes.ts 342 use the same scan.
- js/polynomial-redos — packages/shared/src/paletteSearch.ts 2102 (twice), 2133, 2142 separates the query, path suffix, number prefix and host labels.
- js/polynomial-redos — packages/shared/src/git.ts 334, markdownLinks.ts 723, toolOutput.ts 379 and vscodeThemeImport.ts 44 remove overlapping whitespace matches.
- js/polynomial-redos — packages/shared/src/usageLimits.ts 1101 locates the final model suffix by index.

- py/path-injection — arx/engine/arx/tools/research.py 144 keeps the restricted filename and atomically replaces a draft instead of writing through an existing symlink. The application controls the parent directory.
- js/redos — evals/mcp-tool-use/secret-grading.ts 705 and device-grading.ts 284 separate quoted, escaped and ordinary input in command transcripts.
- js/polynomial-redos — packages/terminal-ghostty/src/links.ts 815, 945 checks the last path component and strips separators with the shared scan.
- js/polynomial-redos — packages/ssh/src/auth.ts 282, 293 checks the closing delimiter and searches each diagnostic line once.
- js/polynomial-redos — packages/source-control-core/src/shared/definition.ts 539 uses the separator helper. At src/server/discovery.ts 189 the patterns come from packages/source-control-gitlab/src/server/GitLabSourceControlProvider.ts, where each line now starts one login search.
- js/polynomial-redos — packages/shared/src/usageLimits.ts 670 and grepOutput.ts 32, 34, 113, 114 reject embedded line breaks before matching fields.
- js/polynomial-redos — packages/shared/src/toolActivity.ts 179 trims output after matching the exit marker. t3McpToolPresentation.ts 504, 526, 537 separates completion status, qualified names and namespace whitespace.
- js/polynomial-redos — packages/shared/src/shell.ts 669 and composerContextReferences.ts 47, 463 only try suffixes at the start of a run.
- js/polynomial-redos — packages/shared/src/projectFaviconColorScheme.ts 32 stops searching for each missing terminator after the first failed scan.
- js/polynomial-redos — packages/shared/src/markdownClipboard.ts 44, 604 trims inline text and avoids retrying heading whitespace.
- js/polynomial-redos — packages/shared/src/composerContextLegacy.ts 188, 310 locates opening and closing tags by index.
- js/polynomial-redos — packages/provider-core/src/server/textGenerationUtils.ts 41 and failure.ts 284 match punctuation only at run boundaries. src/modelShortName.ts 63 processes each segment up to a closing parenthesis once.
- js/polynomial-redos — packages/provider-core/src/server/mcpToolPresentation.ts 41 and packages/provider-acp/src/server/runtimeModel.ts 1250 use the shared qualified name parser.
- js/polynomial-redos — packages/contracts/src/agentTools.ts 272 trims a single trailing dash run.
- js/polynomial-redos — packages/client-runtime/src/workspaceBasenameLookup.ts 255 and work-log/commandLabel.ts 278, 281 stop at the first requested flag.
- js/polynomial-redos — packages/client-runtime/src/workflows.ts 1148 indexes matching backtick runs. work-log/presentation.ts 220, 1209 and state/subagentDisplay.ts 211 use shared status and Markdown scanners.
- js/polynomial-redos — packages/client-runtime/src/work-log/itemDetail.ts 522, 526 checks for a closing reminder before scanning its body.
- js/polynomial-redos — packages/client-runtime/src/state/providerInstanceDisplay.ts 52 trims apostrophe runs once. operations/projects.ts 304 fixes the host split point and changeRequestLinks.ts 143 uses the shared separator scan.

## Not a fault

- js/shell-command-injection-from-environment — apps/server/src/provider/acp/AcpSessionRuntime.processTree.test.ts 93, 115, 126, 135 exercise a fixed local test wrapper with positional arguments and controlled test targets.
- js/useless-regexp-character-escape — apps/web/src/components/chat/FileSearchResults.browser.test.tsx 26, 48 use JSX attribute text, which preserves the backslashes.
- js/incomplete-url-substring-sanitization — apps/server/testkit/fixtures/web_search/claude_output.ts 55 checks a fixture result for a substring and grants no access.
- js/incomplete-url-substring-sanitization — apps/server/src/provider/AntigravityInstallation.test.ts 371, 686, 718 inspect recorded test requests and never authorize a destination.
- js/incomplete-url-substring-sanitization — packages/source-control-github/src/server/GitHubCredentials.test.ts 76 checks mock command arguments for an exact array element.
- js/incomplete-multi-character-sanitization — apps/web/src/components/pullRequest/pullRequestDetail.logic.ts 554 tests whether a comment has visible content.
- js/incomplete-multi-character-sanitization — apps/web/src/components/files/FilePreviewPanel.test.ts 117 compares fixture text in an assertion.
- js/incomplete-multi-character-sanitization — apps/server/src/pullRequest/pullRequestReviewGuideInput.ts 12 condenses text for a review prompt.
- js/incomplete-multi-character-sanitization — apps/desktop/src/updates/releaseNotes.ts 59 converts formatting to Markdown, without granting HTML trust.
- js/incomplete-multi-character-sanitization — packages/source-control-gitlab/src/server/gitLabIssueJson.ts 255 extracts a plain rename detail.
- js/incomplete-multi-character-sanitization — packages/source-control-github/src/server/gitHubPullRequestJson.ts 1682 tests for a comment-only body.
- js/incomplete-multi-character-sanitization — packages/shared/src/projectFaviconColorScheme.ts 32 transforms style rules for a color scheme and makes no sanitization guarantee.
- js/bad-tag-filter — packages/shared/src/mcpApp.test.ts 262 reads exact script tags from generated test markup.
- js/bad-tag-filter — packages/shared/src/markdownChunks.ts 39 tracks CommonMark block boundaries.
- js/bad-tag-filter — apps/web/src/themeBoot.test.ts 23 locates the exact inline script in the project template.
- js/incomplete-sanitization — apps/web/src/components/chat/ChatMarkdownMedia.tsx 59 escapes Markdown alt text for serialization.
- js/incomplete-sanitization — apps/server/src/vcs/GitVcsDriverCore.ts 7129 converts the first Git config delimiter and preserves the value.
- js/incomplete-sanitization — apps/server/src/usage/usageTranscriptReader.test.ts 258 inserts a field at the first JSON object opener.
- js/incomplete-sanitization — apps/server/src/provider/CodexChatGptAuth.test.ts 667 replaces the sole apostrophe in a fixed assertion.
- js/incomplete-sanitization — packages/shared/src/vscodeThemeImport.test.ts 77 inserts one comment into a test document.
- js/incomplete-sanitization — packages/shared/src/markdownClipboard.ts 98 escapes Markdown rule characters.
- js/incomplete-sanitization — packages/shared/src/markdownChunks.ts 462 masks the first math delimiter for block detection.
- js/incomplete-sanitization — packages/shared/src/generatedImageMarkdown.ts 20 encodes Markdown destination delimiters.
- js/incomplete-sanitization — packages/shared/src/composerInlineTokens.ts 52 escapes the single closing bracket of a constant character list.
- js/xss-through-dom — arx/components/desk.tsx 108, 109 use fixed HTTPS origins, an encoded symbol and a period in a React URL property.
- js/bad-code-sanitization — apps/desktop/src/preview/GuestInput.ts 495 serializes command names into a JavaScript expression outside HTML.
- js/prototype-polluting-assignment — packages/shared/src/qrCode.ts 244, 245 index module grids with computed numeric coordinates.
- js/identity-replacement — arx/public/showcase/contract.test.mjs 34 intentionally leaves the second language block intact.
- js/redos — packages/shared/src/composerInlineTokens.ts 93 receives an unquoted mention already excluding whitespace, quotes and at signs. The suffix accepts every remaining character, so a long suffix cannot fail after consuming slash groups.
- js/polynomial-redos — packages/shared/src/themeFile.ts 114 collapses every run of non-alphanumerics to a single dash before trimming.
- js/polynomial-redos — packages/shared/src/git.ts 48 collapses dash runs before trimming the branch prefix.
- js/polynomial-redos — packages/shared/src/toolActivity.ts 317 collapses whitespace before matching the status suffix.
- js/polynomial-redos — packages/client-runtime/src/diffFileOrder.ts 141, 145 consume the remainder of a line after the first delimiter with no required trailing literal on ordinary single-line matches.
- js/polynomial-redos — scripts/scenarios/terminal-closed-while-loading-leaves-panel.e2e.ts 33 observes the local test client's serialized attach message with a fixed method and identifier field.
- js/polynomial-redos — packages/shared/src/threadLinks.ts 172 uses a sticky line-start match. The indentation characters cannot start the following markers.
- js/polynomial-redos — packages/shared/src/markdownTaskEdits.ts 9 matches at a known list offset. Each repeated quote prefix must consume a distinct greater-than sign.
- js/polynomial-redos — packages/shared/src/markdownClipboard.ts 277 only receives non-whitespace words. A drive separator followed by the rest of the word always consumes the suffix.
- js/polynomial-redos — packages/client-runtime/src/work-log/commandLabel.ts 410 uses a sticky match at the parameter start and disjoint name and operator characters.
- js/polynomial-redos — packages/client-runtime/src/work-log/itemDetail.ts 189 tokenizes only after the document or each JSON line has parsed successfully, so strings have matching delimiters.
- js/polynomial-redos — packages/client-runtime/src/providerInstanceIds.ts 3 collapses every non-alphanumeric run to one underscore before trimming.

## Verification

Run `node --test scripts/arx/security-findings.test.mjs` from the repository root. These checks isolate local declarations and expressions. They do not load the complete application. Each timed case checks its own 100 ms limit. Run the workspace suites and CodeQL separately before merging.

Review the handling of mismatched backtick lengths, incomplete shell quotes, Markdown destinations and existing draft links. The parser changes favor matching delimiters and preserve incomplete text. A useful regression case is a long repeated delimiter followed by an ordinary character, since an all-delimiter suffix can succeed immediately.
