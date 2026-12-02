---
"@commercetools/nimbus-mcp": minor
---

Component titles in `list_components`, `search_docs` and `get_component`
responses now use the React component name, for example `IconButton` instead of
`Icon button`. Searching by the spaced form (`icon button`) still finds the
component.

Code blocks that are alternatives of each other, such as one install command for
each package manager, now keep their label as a `[Label]` line before the code
in `get_component`, `get_docs_page` and `search_docs` responses.
