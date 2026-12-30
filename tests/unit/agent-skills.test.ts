/**
 * The repository's agent skills load in every coding agent, not only the one they were
 * written in.
 *
 * A skill is a `SKILL.md` under `.claude/skills/<name>/`. Claude Code reads that directory;
 * Codex reads `.agents/skills/`; Grok reads both. Each parses the frontmatter with its own
 * rules, and a skill one of them rejects is skipped without an error anyone sees. So the
 * rules below are the strictest any of them applies, and what the skills say about this
 * repository (paths, scripts) is checked by `tests/unit/v2/readme-samples.test.ts`.
 */

import * as fs from "node:fs";
import * as path from "node:path";

const REPO_ROOT = path.join(__dirname, "../..");
const SKILLS_ROOT = path.join(REPO_ROOT, ".claude/skills");

/** The keys Codex's skill validator accepts; Claude Code and Grok accept a superset. */
const PORTABLE_KEYS = new Set(["name", "description", "license", "allowed-tools", "metadata"]);

const skillNames = fs
  .readdirSync(SKILLS_ROOT, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

/** Top-level `key: value` pairs of a SKILL.md's frontmatter, or `undefined` if it has none. */
function frontmatter(skill: string): Map<string, string> | undefined {
  const text = fs.readFileSync(path.join(SKILLS_ROOT, skill, "SKILL.md"), "utf8");
  const block = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (block === null) return undefined;
  return new Map(
    block[1]
      .split("\n")
      .map((line) => /^([\w-]+):\s*(.*)$/.exec(line))
      .filter((match): match is RegExpExecArray => match !== null)
      .map((match) => [match[1], match[2]])
  );
}

describe("agent skills", () => {
  it("finds the skills at all", () => {
    expect(skillNames.length).toBeGreaterThan(0);
  });

  it("is reachable at the path each agent reads", () => {
    // Codex and the other Agent Skills clients read `.agents/skills`; it must be the same
    // directory, not a copy that can drift.
    expect(fs.realpathSync(path.join(REPO_ROOT, ".agents/skills"))).toBe(fs.realpathSync(SKILLS_ROOT));
    // `AGENTS.md` is matched by exact name, and a checkout on Linux is case-sensitive.
    expect(fs.readdirSync(REPO_ROOT)).toContain("AGENTS.md");
  });

  it.each(skillNames)("%s has frontmatter every agent accepts", (skill) => {
    const keys = frontmatter(skill);
    expect(keys).toBeDefined();
    expect([...keys!.keys()].filter((key) => !PORTABLE_KEYS.has(key))).toEqual([]);

    // The name is the directory, in the Agent Skills spelling.
    expect(keys!.get("name")).toBe(skill);
    expect(skill).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(skill.length).toBeLessThanOrEqual(64);

    const description = keys!.get("description") ?? "";
    expect(description.length).toBeGreaterThan(0);
    expect(description.length).toBeLessThanOrEqual(1024);
    // Codex refuses angle brackets; a strict YAML parser refuses `: ` and ` #` in a plain scalar.
    expect(description).not.toMatch(/[<>]|: | #/);
  });

  it("lists every skill in AGENTS.md, for agents that do not discover them", () => {
    const agents = fs.readFileSync(path.join(REPO_ROOT, "AGENTS.md"), "utf8");
    expect(skillNames.filter((skill) => !agents.includes(`\`${skill}\``))).toEqual([]);
  });
});
