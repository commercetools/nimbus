## ADDED Requirements

### Requirement: Resource link front matter fields
The front matter schema SHALL accept the optional fields `storybookLink` and
`githubLink`, next to the existing `figmaLink`. Each value SHALL be an absolute
URL.

#### Scenario: Valid links
- **WHEN** a document sets `storybookLink` and `githubLink` to absolute URLs
- **THEN** the build SHALL accept the document

#### Scenario: Invalid link
- **WHEN** a document sets one of the fields to a value that is not an absolute URL
- **THEN** the build SHALL fail and name the document and the field

#### Scenario: Both schema copies agree
- **WHEN** the docs build schema and the docs app schema parse the same front matter
- **THEN** both SHALL accept and reject the same values

### Requirement: Resource links in the header
The page header SHALL show one link button for each of `figmaLink`,
`storybookLink` and `githubLink` that the page sets, in this order: Figma,
Storybook, GitHub.

#### Scenario: Links are shown
- **WHEN** a page sets `figmaLink` and `githubLink`
- **THEN** the header SHALL show two link buttons, Figma first
- **AND** each button SHALL open its URL in a new tab with `rel="noopener noreferrer"`
- **AND** each button SHALL tell assistive technology that it opens in a new tab

#### Scenario: No links
- **WHEN** a page sets none of the three fields
- **THEN** the header SHALL NOT show an empty link row

### Requirement: Component pages have links
Every component page SHALL set `githubLink`. Every component page whose component
has stories SHALL also set `storybookLink`.

#### Scenario: GitHub link
- **WHEN** a component page is built
- **THEN** its `githubLink` SHALL point to the component folder in the
  `commercetools/nimbus` repository

#### Scenario: Storybook link
- **WHEN** a component page is built and its component has stories
- **THEN** its `storybookLink` SHALL point to the stories of that component in
  the published Storybook

#### Scenario: Component without stories
- **WHEN** a component has no stories (Code, Flex, Heading, Image, Kbd, List,
  Table and Text at the time of writing)
- **THEN** its page SHALL NOT set `storybookLink`

### Requirement: Resources front matter list
The front matter schema SHALL accept the optional field `resources`: a list of
entries with a non-empty `label` and an absolute URL `link`. Without it, the list
SHALL be empty. The docs build schema and the docs app schema SHALL accept and
reject the same values.

#### Scenario: Valid list
- **WHEN** a document sets `resources` to entries with a label and an absolute URL
- **THEN** the build SHALL accept the document and keep the order

#### Scenario: Invalid entry
- **WHEN** an entry has an empty label or a link that is not an absolute URL
- **THEN** the build SHALL fail

### Requirement: Resources list on the page
The docs app SHALL show the `resources` of the main document as a "Resources"
list at the end of the page, on every tab, before the related content. Each link
SHALL open in a new tab with `rel="noopener noreferrer"` and SHALL tell assistive
technology that it opens in a new tab. A page without resources SHALL NOT show
the list.

#### Scenario: Resources on every tab
- **WHEN** a component page has `resources` and the reader opens the Implementation tab
- **THEN** the page SHALL show the same Resources list as on the Overview tab

#### Scenario: No resources
- **WHEN** a page has no `resources`
- **THEN** the page SHALL NOT show an empty Resources list

### Requirement: No Resources sections in the text
MDX files SHALL NOT have a "Resources" section. External links of a page SHALL be
in `resources`, and links to other Nimbus pages in `related`.

#### Scenario: Build warning
- **WHEN** a page or one of its tabs has a heading "Resources" outside a code block
- **THEN** the docs build SHALL report a warning that names the file

### Requirement: Resources in the MCP server
The `get_docs_page` tool SHALL return the `resources` of a page as a list of
`label` and `link`, and SHALL leave the field out when the page has none.

#### Scenario: Page with resources
- **WHEN** `get_docs_page` is called for a page that has `resources`
- **THEN** the result SHALL contain them, also when a single tab is requested
