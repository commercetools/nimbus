---
"@commercetools/nimbus-mcp": minor
---

`get_docs_page` responses now include a `resources` list with the external links
of a page (React Aria, ARIA patterns, MDN), each with a `label` and a `link`.
The links are no longer part of the page `content`. Pages without external links
have no `resources` field.
