import { FC } from "react";
import {
  Box,
  Flex,
  Heading,
  Link,
  Stack,
  VisuallyHidden,
} from "@commercetools/nimbus";
import { OpenInNew } from "@commercetools/nimbus-icons";
import { useActiveDoc } from "@/hooks/useActiveDoc";

/**
 * "Resources" list for the end of a page, after the content. It shows the
 * `resources` front matter list of the active document (external links such as
 * React Aria, WAI-ARIA or MDN pages) in the written order. Renders nothing when
 * the document has no resources.
 */
export const DocResources: FC = () => {
  const { doc } = useActiveDoc();
  const resources = doc?.meta.resources ?? [];

  if (resources.length === 0) return null;

  return (
    <Stack gap="300" as="section" aria-labelledby="doc-resources-heading">
      <Heading as="h2" id="doc-resources-heading" size="xl">
        Resources
      </Heading>
      <Flex as="ul" direction="column" gap="200" listStyle="none" m="0" p="0">
        {resources.map((resource) => (
          <li key={resource.link}>
            <Link
              href={resource.link}
              target="_blank"
              rel="noopener noreferrer"
              display="inline-flex"
              alignItems="center"
              gap="100"
            >
              {resource.label}
              <Box as="span" display="inline-flex" aria-hidden="true">
                <OpenInNew />
              </Box>
              <VisuallyHidden>(opens in a new tab)</VisuallyHidden>
            </Link>
          </li>
        ))}
      </Flex>
    </Stack>
  );
};
