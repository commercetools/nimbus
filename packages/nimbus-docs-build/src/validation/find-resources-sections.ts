/**
 * External links of a page are the `resources` list in its front matter. A
 * heading named "Resources" in the text of a page or one of its tabs means a
 * link list that belongs in the front matter, so the build reports it.
 */

type ResourcesSource = {
  /** File of the document, for the report. */
  file: string;
  /** MDX text of the document and of each of its tabs, by tab key. */
  texts: { view: string | undefined; mdx: string }[];
};

const RESOURCES_HEADING = /^#{1,6}\s+resources\s*$/i;

/**
 * Finds pages with a "Resources" heading outside of code blocks.
 * @returns One entry for each page or tab that has such a heading
 */
export function findResourcesSections(
  docs: ResourcesSource[]
): { file: string; view: string | undefined }[] {
  const found: { file: string; view: string | undefined }[] = [];
  for (const doc of docs) {
    for (const { view, mdx } of doc.texts) {
      let inFence = false;
      for (const line of mdx.split("\n")) {
        if (line.startsWith("```")) inFence = !inFence;
        if (!inFence && RESOURCES_HEADING.test(line)) {
          found.push({ file: doc.file, view });
          break;
        }
      }
    }
  }
  return found;
}
