/**
 * Zod schemas for MDX document validation
 */
import { z } from "zod";
import { lifecycleStates } from "./lifecycle-states.js";

export const TocItemSchema = z.object({
  value: z.string(),
  href: z.string(),
  depth: z.number(),
  numbering: z.array(z.number()),
  parent: z.string(),
});

/** Available layout types for MDX documents */
export const layoutTypes = ["app-frame", "no-sidebar", "wide"] as const;

/** Schema for tab metadata describing available views for a document */
export const TabMetadataSchema = z.object({
  /** Unique key for the view (e.g., "overview", "api", "examples") */
  key: z.string(),
  /** Display title for the tab */
  title: z.string(),
  /** Sort order for tabs (ascending) */
  order: z.number(),
});

/** Schema for a single view (e.g., overview, api, dev) containing MDX content and TOC */
const viewSchema = z.object({
  /** the mdx content as a single string */
  mdx: z.string(),
  /** table of contents of the document */
  toc: z.array(TocItemSchema),
});

/** the schema that is being generated from the mdx-file parser and
 * needed by the app to properly render the document
 */
export const mdxDocumentSchema = z.object({
  meta: z.object({
    /** a unique identifier for this document */
    id: z.string(),
    /** the title of the document*/
    title: z.string(),
    /** the exact export name of the component (e.g., "CollapsibleMotion", "ComboBox") */
    exportName: z.string().optional(),
    /** a one sentence description of the file-contents */
    description: z.string(),
    /** the lifecycle state of the component/feature */
    lifecycleState: z.enum(lifecycleStates).optional(),
    /** menu display order */
    order: z.number(),
    /** the path to the file within the repo, from the repo-root */
    repoPath: z.string(),
    /**
     * Array of menu labels
     * e.g. ["Getting Started", "API Reference"]
     */
    menu: z.array(z.string()),
    /** unique, browser-route, generated from the menu array */
    route: z.string(),
    /** tags one might use to search for this page */
    tags: z.array(z.string()),
    /** table of contents of the document */
    toc: z.array(TocItemSchema),
    /** icon associated with this document */
    icon: z.string().optional(),
    /** a link to a figma-design or -node */
    figmaLink: z.string().url().optional(),
    /** a link to the stories of this component in the published Storybook */
    storybookLink: z.string().url().optional(),
    /** a link to the source of this component in the GitHub repository */
    githubLink: z.string().url().optional(),
    /**
     * External links for this page, for example the React Aria documentation,
     * a WAI-ARIA pattern or an MDN page. The docs app shows them as a
     * "Resources" list at the end of the page, on every tab, in the written
     * order.
     */
    resources: z
      .array(z.object({ label: z.string().min(1), link: z.string().url() }))
      .optional()
      .default([]),
    /**
     * Name of the illustration for this page, for pages that are not a
     * component or pattern (for example `design-tokens`). The name is the file
     * name of any `<name>.illustration.ts` source in `packages/nimbus/src`.
     * With a list of names, the first name is the one in the page header and
     * on overview cards.
     * Without it, a main doc page uses the source next to its `.mdx` file.
     */
    illustration: z
      .union([z.string().min(1), z.array(z.string().min(1)).min(1)])
      .optional(),
    /**
     * `id`s of documents related to this one. The docs app shows them as cards
     * at the end of the page, on every tab. Links are two-way: a document that
     * is listed here also shows this one.
     */
    related: z.array(z.string()).optional().default([]),
    /**
     * layout type - defaults to 'app-frame' if not specified. `wide` keeps the
     * left navigation but drops the table of contents and widens the content
     * column (the start page). `no-sidebar` leaves the whole
     * body below the top bar to the page, which draws its own frame (the Icons
     * page).
     */
    layout: z.enum(layoutTypes).optional().default("app-frame"),
    /** array of available tabs/views for this document */
    tabs: z.array(TabMetadataSchema).default([]),
  }),
  /** the mdx content as a single string (main/default view) */
  mdx: z.string(),
  /** map of view key to view content (e.g., { "overview": {...}, "api": {...} }) */
  views: z.record(z.string(), viewSchema).default({}),
});

const metaSchemaWithoutGeneratedMeta = mdxDocumentSchema.shape.meta.omit({
  /** generated, based on the file-path starting from the repo-root */
  repoPath: true,
  /** generated, based on the menu-array value*/
  route: true,
  /** generated, parsed from the heading structure of the markdown content */
  toc: true,
});

/** the schema for validating a payload to generate or modify a file */
export const mdxDocumentPayloadSchema = mdxDocumentSchema.extend({
  meta: metaSchemaWithoutGeneratedMeta,
});

export const routeInfoSchema = z.object({
  path: z.string(),
  id: z.string(),
  title: z.string(),
  exportName: z.string().optional(),
  description: z.string(),
  lifecycleState: z.enum(lifecycleStates).optional(),
  category: z.string(),
  tags: z.array(z.string()),
  menu: z.array(z.string()),
  order: z.number(),
  chunkName: z.string(),
  icon: z.string().optional(),
  /**
   * names of the illustrations shown on overview cards: the
   * document's own, or those of the documents below it in the menu
   */
  illustrations: z.array(z.string()).default([]),
  /** ids of the related documents: own list first, then reverse links */
  related: z.array(z.string()).default([]),
  tabs: z.array(TabMetadataSchema).default([]),
  /** kinds of source files next to the document, e.g. types, stories, recipe */
  files: z.array(z.string()).default([]),
});

export const categoryInfoSchema = z.object({
  id: z.string(),
  label: z.string(),
  order: z.number(),
  items: z.array(routeInfoSchema),
});

const navigationItemSchema = z.object({
  label: z.string(),
  items: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      path: z.string(),
    })
  ),
});

export const routeManifestSchema = z.object({
  routes: z.array(routeInfoSchema),
  categories: z.array(categoryInfoSchema),
  navigation: z.record(z.string(), navigationItemSchema),
});
