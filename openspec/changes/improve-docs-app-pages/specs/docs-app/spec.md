# Spec Delta

## MODIFIED Requirements

### Requirement: Interactive Code Examples
The system SHALL provide live code editor with real-time preview.

#### Scenario: Live code rendering
- **WHEN** MDX contains `jsx live` or `jsx live-dev` fenced code block (standard lang with meta string)
- **THEN** SHALL render LiveCodeEditor component
- **AND** SHALL provide React Live scope with all Nimbus components and icons
- **AND** SHALL show preview and code tabs
- **AND** SHALL support real-time editing with instant preview updates

#### Scenario: Code transformation
- **WHEN** code example includes imports
- **THEN** SHALL resolve each import line from a fixed list of modules: `@commercetools/nimbus`, `@commercetools/nimbus-icons`, `react`, `@internationalized/date`, `react-stately` and `use-debounce`
- **AND** SHALL support imports over several lines, `as` aliases and comments in import lines
- **AND** SHALL make Nimbus components and icons available without an import
- **AND** SHALL provide syntax highlighting with Prism

#### Scenario: Import that cannot be resolved
- **WHEN** an import line names a module that is not in the list, names something that the module does not export, or cannot be read
- **THEN** SHALL show an error that names the problem instead of the preview

### Requirement: Dynamic Route Resolution
The system SHALL use single catch-all route for all content.

#### Scenario: Route matching
- **WHEN** user navigates to any path
- **THEN** single dynamic route (`*`) SHALL handle all paths
- **AND** SHALL lookup route in manifest by path
- **AND** SHALL load corresponding route JSON
- **AND** SHALL render with DocumentRenderer component

#### Scenario: Menu-to-path conversion
- **WHEN** MDX frontmatter includes menu array
- **THEN** menu SHALL convert to URL path
- **AND** example: `["Components", "Inputs", "Button"]` → `/components/inputs/button`
- **AND** the words of a PascalCase label SHALL become separate words: `["Components", "Buttons", "IconButton"]` → `/components/buttons/icon-button`, the same path as for the label `Icon button`

#### Scenario: Old URL without dashes
- **WHEN** user opens a path that is not a route, but is a route or a tab of a route when all dashes are left out (for example `/components/layout/defaultpage/dev`)
- **THEN** SHALL redirect to that route and keep the tab (`/components/layout/default-page/dev`)
- **AND** SHALL replace the history entry, so the Back button does not return to the old URL

### Requirement: Token Demonstration Components
The system SHALL provide interactive token demos.

#### Scenario: Color scales
- **WHEN** `<ColorPalettes>` renders
- **THEN** SHALL show one color palette at a time, chosen from the groups "Semantic colors", "Brand colors", "System colors" and "Black and white"
- **AND** SHALL show the steps of the chosen palette
- **AND** SHALL keep the chosen palette in the URL (`?palette=red`), so a view can be shared
- **AND** SHALL support light and dark mode

#### Scenario: Color steps
- **WHEN** `<ColorSteps>` renders
- **THEN** SHALL show each step of a color scale with what the step is for (for example step 1: "App background")

#### Scenario: Token demos
- **WHEN** a token page renders its demo (`<SpacingScale>`, `<SizesScale>`, `<RadiiScale>`, `<BordersScale>`, `<ShadowsScale>`, `<BlursScale>`, `<CursorsScale>`, `<ZIndexScale>`, `<AspectRatiosScale>`, `<BreakpointsScale>`, `<TypographyScale>` or `<AnimationsScale>`)
- **THEN** SHALL show each token of the group with its name, its value and a visual sample
- **AND** SHALL provide a button that copies the token name

#### Scenario: Motion playground
- **WHEN** `<MotionPlayground>` renders
- **THEN** SHALL let the reader pick keyframes for an element that enters or leaves, a duration and an easing
- **AND** SHALL play the motion on a sample and let the reader copy the matching style props
- **AND** SHALL play a motion without a press of the Play button only when the system of the reader does not ask for reduced motion

#### Scenario: Keyboard use of pickers
- **WHEN** focus moves into a row of palette chips or token chips
- **THEN** the row SHALL work as one radio group: Tab moves into and out of the row, and the arrow keys, Home and End move between the chips

#### Scenario: Icon search
- **WHEN** `<IconSearch>` renders
- **THEN** SHALL display a searchable grid of all icons from `@commercetools/nimbus-icons`
- **AND** every word of the query SHALL match a word of the icon name, a keyword or a category of the icon
- **AND** matches in the icon name SHALL rank above matches in a keyword
- **AND** an icon found through a keyword SHALL show that keyword on its card
- **AND** SHALL filter by category and by keyword, and keep the search, the filters and the open icon in the URL
- **AND** SHALL open a detail dialog for the selected icon, with its import statement and a button that copies it

### Requirement: MDX Runtime Evaluation
The system SHALL compile and evaluate MDX at runtime.

#### Scenario: MDX compilation
- **WHEN** route JSON loads
- **THEN** SHALL use @mdx-js/mdx to compile MDX string
- **AND** SHALL evaluate with React context
- **AND** SHALL provide scope with documentation components
- **AND** SHALL support GFM (GitHub Flavored Markdown) via remark-gfm

#### Scenario: Component injection
- **WHEN** MDX references documentation components
- **THEN** SHALL make available: PropsTable, CategoryOverview, NimbusExportsList, Frontpage, CodeTabs, ColorPalettes, ColorSteps, IconSearch, MotionPlayground and the token demos (SpacingScale, SizesScale, RadiiScale, BordersScale, ShadowsScale, BlursScale, CursorsScale, ZIndexScale, AspectRatiosScale, BreakpointsScale, TypographyScale, AnimationsScale)
- **AND** SHALL provide access to all Nimbus components
- **AND** SHALL provide access to all icons

## ADDED Requirements

### Requirement: Code Tabs
Fenced code blocks that follow each other, each with a `tab="Label"` in its meta string, SHALL render as one group that shows one block at a time, with one tab for each block.

#### Scenario: Tab group
- **WHEN** an MDX page has code blocks with `tab="pnpm"`, `tab="npm"` and `tab="yarn"` and nothing but blank lines between them
- **THEN** SHALL show one group with the tabs "pnpm", "npm" and "yarn", and the code of the selected tab
- **AND** SHALL remove the `tab` part from the meta string before other plugins read it

#### Scenario: End of a group
- **WHEN** text, a heading or any other element stands between two labeled code blocks
- **THEN** the blocks SHALL belong to different groups

#### Scenario: Single labeled block
- **WHEN** a labeled code block has no labeled block directly before or after it
- **THEN** SHALL render it as a normal code block, without tabs

#### Scenario: Shared choice
- **WHEN** the reader selects a tab
- **THEN** every group that has a tab with the same label SHALL show that tab, also on other pages and after a reload
- **AND** a group without a tab of that label SHALL show its first tab

#### Scenario: Keyboard
- **WHEN** focus is on a tab of a group
- **THEN** the arrow keys SHALL move between the tabs of that group, following the Nimbus `Tabs` keyboard model

### Requirement: Start Page
The start page SHALL introduce Nimbus and link to each main section of the docs with one card.

#### Scenario: Section cards
- **WHEN** a user opens the start page
- **THEN** SHALL show a hero, then one card for each of these sections, in this order: Components, Patterns, Design Tokens, Style Props, Icons, Hooks
- **AND** each card SHALL show the illustration, the title and the description of its section page, and the number of pages below it
- **AND** SHALL leave out the card of a section whose page is not in the route manifest

#### Scenario: Wide layout
- **WHEN** the start page renders
- **THEN** SHALL use the `wide` layout, without a page header and without a table of contents

### Requirement: Sidebar Menu Shaping
The sidebar menu SHALL be built from the route manifest and shaped by a configuration of hidden, merged and relabeled routes. The shaping SHALL NOT change any page URL.

#### Scenario: Hidden routes
- **WHEN** a route is listed as hidden (the playground pages)
- **THEN** the menu SHALL leave out that route and the pages below it
- **AND** these pages SHALL still open by URL, and their section SHALL be current in the section tabs

#### Scenario: Merged group
- **WHEN** a group is listed as merged (the "Other" group of the Design Tokens)
- **THEN** the menu SHALL show the pages of that group one level up, sorted together with the other pages there

#### Scenario: Relabeled route
- **WHEN** the configuration has a label for a route
- **THEN** the menu SHALL show that label instead of the last menu label of the front matter

#### Scenario: Group without a page
- **WHEN** a menu entry has pages below it but no page of its own (such as "Getting Started")
- **THEN** the menu SHALL show the entry as text, not as a link

#### Scenario: Group titles and nested entries
- **WHEN** the menu shows the pages of a section
- **THEN** a first-level entry with entries below it SHALL be a bold group title, and its entries SHALL always be shown
- **AND** a deeper entry SHALL show the entries below it only while the current page is inside it

#### Scenario: Order
- **WHEN** the menu shows the entries of one level
- **THEN** SHALL sort them by `order`, then by label without regard to case

#### Scenario: Current page
- **WHEN** a menu entry links to the current page
- **THEN** the entry SHALL be highlighted and its link SHALL have `aria-current="page"`

### Requirement: Component Page Titles
The main page of a component SHALL use the React component name as its title and as the last label of its menu path.

#### Scenario: Component title
- **WHEN** a component page renders (for example the IconButton page)
- **THEN** the page title, the breadcrumb, the sidebar entry and the search result SHALL show `IconButton`, not `Icon button`

### Requirement: Internal Link Check
The docs build SHALL check every Markdown link to a path on the docs site, in the text of each page and of each of its tabs.

#### Scenario: Link to an unknown page
- **WHEN** a link points to a path that is not the route of a document or of one of its tabs
- **THEN** the build SHALL report a warning that names the file and the path
- **AND** the build SHALL NOT fail because of it

#### Scenario: Links that still work
- **WHEN** a link points to a known route with a different case, with a trailing slash, with an anchor or query, or without the dashes of the route
- **THEN** the build SHALL NOT report it

#### Scenario: Static files
- **WHEN** a link points to a path below `/images/` or `/public/`
- **THEN** the build SHALL NOT check it

### Requirement: GitHub-Style Quotes
A Markdown quote SHALL render as a Nimbus `Alert`. A quote that starts with a GitHub alert marker SHALL get the color, icon and title of that marker.

#### Scenario: Quote with a marker
- **WHEN** a quote starts with `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` or `[!CAUTION]`
- **THEN** SHALL render an `Alert` with the color palette `info`, `positive`, `primary`, `warning` or `critical`, with an icon
- **AND** SHALL show the title "Note", "Tip", "Important", "Warning" or "Caution", followed by the text of the quote in the body text size

#### Scenario: Line break after the marker
- **WHEN** a plain line break or two trailing spaces follow the marker, or the marker stands alone on its line
- **THEN** SHALL read the marker in each case

#### Scenario: Quote without a marker
- **WHEN** a quote has no marker at the start of its first line
- **THEN** SHALL render a neutral `Alert` without an icon and without a title

### Requirement: Export Stats Page
The Export Stats page SHALL show, for each export of `@commercetools/nimbus`, which documentation and source files exist.

#### Scenario: Component coverage
- **WHEN** the Export Stats page lists components
- **THEN** each row SHALL show whether the Overview, Guidelines, Implementation and Accessibility doc pages exist
- **AND** whether the stories, illustration and types source files exist

#### Scenario: Lifecycle filter
- **WHEN** the reader selects one or more lifecycle states in the filter
- **THEN** SHALL show only the exports with a selected state, where "None" stands for exports without a state
