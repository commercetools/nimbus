import { refractor, type Syntax } from "refractor/core";
import bash from "refractor/bash";
import css from "refractor/css";
import diff from "refractor/diff";
import graphql from "refractor/graphql";
import http from "refractor/http";
import javascript from "refractor/javascript";
import json from "refractor/json";
import jsx from "refractor/jsx";
import markdown from "refractor/markdown";
import markup from "refractor/markup";
import sql from "refractor/sql";
import tsx from "refractor/tsx";
import typescript from "refractor/typescript";
import yaml from "refractor/yaml";
import type {
  CodeHighlighter,
  CodeHighlightOptions,
  CodeLine,
  CodeToken,
} from "./code-highlighter.types";

const defaultLanguageDefinitions = [
  tsx,
  typescript,
  javascript,
  jsx,
  json,
  css,
  markup,
  bash,
  yaml,
  graphql,
  diff,
  sql,
  markdown,
  http,
] as const;

/**
 * Ids of the languages whose grammars are in the bundle from the start. The
 * JSDoc of `createPrismHighlighter` lists the same languages.
 *
 * @internal
 */
export const defaultCodeLanguages: readonly string[] =
  defaultLanguageDefinitions.map((definition) => definition.displayName);

/**
 * A language whose grammar is loaded the first time a code block uses it.
 *
 * @internal
 */
export type OnDemandLanguage = {
  /**
   * Aliases of the language, in lowercase. They are listed here because they
   * must be known before the grammar is loaded.
   */
  aliases?: readonly string[];
  /**
   * Loads the module whose default export is the grammar.
   */
  load: () => Promise<{ default: Syntax }>;
};

/**
 * Languages whose grammars are loaded on demand, by language id. Each grammar
 * is a separate chunk, so an app downloads only the grammars that it shows.
 * To support another language, add it here; the id and aliases are those of
 * the grammar in `refractor/lang`.
 *
 * @internal
 */
export const onDemandCodeLanguages: Readonly<Record<string, OnDemandLanguage>> =
  {
    csharp: {
      aliases: ["cs", "dotnet"],
      load: () => import("refractor/csharp"),
    },
    java: { load: () => import("refractor/java") },
    php: { load: () => import("refractor/php") },
  };

/**
 * Aliases added on top of the aliases that the grammars define themselves.
 * The shell aliases follow the commercetools docs kit. Keys are lowercase;
 * names are matched without regard to letter case.
 */
const defaultAliases: Readonly<Record<string, string>> = {
  ts: "typescript",
  js: "javascript",
  html: "markup",
  xml: "markup",
  svg: "markup",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  console: "bash",
  terminal: "bash",
  curl: "bash",
  yml: "yaml",
  md: "markdown",
  gql: "graphql",
};

/**
 * Language names that always mean "no highlighting", in lowercase.
 */
const plainTextLanguages: ReadonlySet<string> = new Set([
  "plaintext",
  "text",
  "txt",
]);

const lineBreak = /\r\n|\r|\n/;

type HastRoot = ReturnType<typeof refractor.highlight>;
type HastNode = HastRoot["children"][number];

/**
 * Creates the `CodeHighlighter` that code blocks use, with Prism grammars
 * through `refractor`. The grammars of `tsx`, `typescript`, `javascript`,
 * `jsx`, `json`, `css`, `markup` (HTML, XML, SVG), `bash`, `yaml`, `graphql`,
 * `diff`, `sql`, `markdown` and `http` are in the bundle, and these languages
 * are highlighted synchronously. The grammars of the languages in `onDemand`
 * are loaded the first time code needs them: code in such a language, or
 * Markdown with a fenced code block in it. `highlight` returns a Promise until
 * the grammars are loaded, and is synchronous afterwards.
 *
 * With the `bundledOnly` option, code that needs an on-demand grammar is
 * returned as plain text and nothing is loaded. Server rendering and
 * hydration use it, so that the server HTML and the first render in the
 * browser match, whichever grammars the browser has already loaded.
 *
 * Language names and aliases are matched without regard to letter case, so
 * `"TSX"` resolves like `"tsx"`. `resolveLanguage` returns the id of the
 * grammar (lowercase for all Prism grammars).
 *
 * Code blocks use one shared highlighter (`getDefaultCodeHighlighter`); tests
 * create their own. No global object (such as `window.Prism`) is changed.
 *
 * @param options.onDemand - The languages to load on demand. Tests replace
 * them; code blocks use `onDemandCodeLanguages`.
 *
 * @internal
 */
export const createPrismHighlighter = ({
  onDemand = onDemandCodeLanguages,
}: {
  onDemand?: Readonly<Record<string, OnDemandLanguage>>;
} = {}): CodeHighlighter => {
  // Both maps are keyed by the lowercase name, so lookups ignore letter case.
  // `languageIds` maps to the id the grammar is registered under, and
  // `aliasTargets` maps an alias to a language id.
  const languageIds = new Map<string, string>();
  const aliasTargets = new Map<string, string>();

  for (const definition of defaultLanguageDefinitions) {
    refractor.register(definition);
    languageIds.set(
      definition.displayName.toLowerCase(),
      definition.displayName
    );
    for (const alias of definition.aliases ?? []) {
      aliasTargets.set(alias.toLowerCase(), definition.displayName);
    }
  }
  for (const [languageId, { aliases = [] }] of Object.entries(onDemand)) {
    languageIds.set(languageId.toLowerCase(), languageId);
    for (const alias of aliases) {
      aliasTargets.set(alias.toLowerCase(), languageId);
    }
  }
  for (const [alias, languageId] of Object.entries(defaultAliases)) {
    aliasTargets.set(alias, languageId);
  }

  const isOnDemand = (languageId: string) =>
    Object.hasOwn(onDemand, languageId);

  const resolveLanguage = (language: string): string | undefined => {
    const name = language.toLowerCase();
    if (plainTextLanguages.has(name)) return undefined;
    return languageIds.get(name) ?? aliasTargets.get(name);
  };

  // One load per language, shared by every block that waits for it. A load
  // that fails, or whose grammar fails to register, is forgotten, so that a
  // later highlight tries again.
  const loads = new Map<string, Promise<void>>();
  const loadLanguage = (languageId: string): Promise<void> => {
    let load = loads.get(languageId);
    if (load === undefined) {
      load = onDemand[languageId]
        .load()
        .then((module) => {
          refractor.register(module.default);
        })
        .catch((error: unknown) => {
          loads.delete(languageId);
          throw error;
        });
      loads.set(languageId, load);
    }
    return load;
  };

  // The ids of the on-demand languages that code embedded in `root` is
  // written in. The Markdown grammar gives a fenced code block the class
  // `language-<name>`, and highlights it with the grammar registered under
  // that name, if there is one. Its output therefore changes when such a
  // grammar loads.
  const getEmbeddedOnDemandLanguages = (root: HastRoot): Set<string> => {
    const embedded = new Set<string>();
    const visit = (nodes: readonly HastNode[]): void => {
      for (const node of nodes) {
        if (node.type !== "element") continue;
        for (const type of getTokenTypes(node.properties)) {
          if (!type.startsWith("language-")) continue;
          const languageId = resolveLanguage(type.slice("language-".length));
          if (languageId !== undefined && isOnDemand(languageId)) {
            embedded.add(languageId);
          }
        }
        visit(node.children);
      }
    };
    visit(root.children);
    return embedded;
  };

  const highlight = (
    code: string,
    language: string,
    { bundledOnly = false }: CodeHighlightOptions = {}
  ): readonly CodeLine[] | Promise<readonly CodeLine[]> => {
    const languageId = resolveLanguage(language);
    if (languageId === undefined) return toPlainLines(code);
    const highlightLoaded = () =>
      toLines(refractor.highlight(code, languageId));

    if (isOnDemand(languageId)) {
      if (bundledOnly) return toPlainLines(code);
      return refractor.registered(languageId)
        ? highlightLoaded()
        : loadLanguage(languageId).then(highlightLoaded);
    }

    // A bundled language. Its output depends on an on-demand grammar only
    // when it embeds code in that language, as a Markdown fence does.
    const root = refractor.highlight(code, languageId);
    const embedded = getEmbeddedOnDemandLanguages(root);
    if (embedded.size === 0) return toLines(root);
    if (bundledOnly) return toPlainLines(code);
    const missing = [...embedded].filter((id) => !refractor.registered(id));
    if (missing.length === 0) return toLines(root);
    return Promise.all(missing.map(loadLanguage)).then(highlightLoaded);
  };

  return { resolveLanguage, highlight };
};

let defaultHighlighter: CodeHighlighter | undefined;

/**
 * Returns the highlighter that every code block uses, created on first use.
 *
 * @internal
 */
export const getDefaultCodeHighlighter = (): CodeHighlighter => {
  defaultHighlighter ??= createPrismHighlighter();
  return defaultHighlighter;
};

/**
 * Splits code into lines with one untyped token each.
 */
const toPlainLines = (code: string): CodeLine[] =>
  code
    .split(lineBreak)
    .map((line) => (line === "" ? [] : [{ content: line, types: [] }]));

/**
 * Turns refractor's hast tree into lines of tokens. Text nodes that contain
 * line breaks are split, and every piece keeps the types of all its ancestor
 * elements.
 */
const toLines = (root: HastRoot): CodeLine[] => {
  const lines: CodeToken[][] = [[]];

  const visit = (
    nodes: readonly HastNode[],
    types: readonly string[]
  ): void => {
    for (const node of nodes) {
      if (node.type === "text") {
        node.value.split(lineBreak).forEach((content, index) => {
          if (index > 0) lines.push([]);
          if (content !== "") lines[lines.length - 1].push({ content, types });
        });
      } else if (node.type === "element") {
        visit(node.children, [...types, ...getTokenTypes(node.properties)]);
      }
    }
  };

  visit(root.children, []);
  return lines;
};

/**
 * Reads the Prism token types from an element's classes, without the generic
 * `token` class.
 */
const getTokenTypes = (properties: Record<string, unknown>): string[] => {
  const { className } = properties;
  if (!Array.isArray(className)) return [];
  return className.filter(
    (name): name is string => typeof name === "string" && name !== "token"
  );
};
