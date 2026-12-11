# Spec Delta

## ADDED Requirements

### Requirement: Overview Illustrations

Category overview cards SHALL show the component's illustration when one exists.

#### Scenario: Grid card

- **WHEN** a component has an illustration
- **THEN** its grid card SHALL show the illustration centered in a top band
- **AND** the band color SHALL match the illustration background in light and dark mode

#### Scenario: List item

- **WHEN** a component has an illustration
- **THEN** its list item SHALL show it as a small square in the icon position

#### Scenario: Category card

- **WHEN** a document has no illustration of its own but documents below it in the menu do
- **THEN** its card SHALL show the first of their illustrations at rest
- **AND** SHALL show up to `illustrationCount` of them (default 2) as a small row while the card is hovered or focused
- **AND** they SHALL be ordered by menu order, then by title

#### Scenario: Docs page illustration

- **WHEN** a document sets the `illustration` front matter field to one name or a list of names
- **THEN** its card SHALL show those illustrations, the first one at rest
- **AND** the docs build SHALL fail when a name has no illustration source

#### Scenario: No illustration

- **WHEN** a document and the documents below it have no illustration
- **THEN** the card SHALL show its current icon

#### Scenario: Same illustration twice

- **WHEN** the same illustration appears twice on one page
- **THEN** each copy SHALL render correctly, with unique internal ids

### Requirement: Search Result Illustrations

Each search result SHALL show the illustration of its page when one exists.

#### Scenario: Result with an illustration

- **WHEN** the search shows a result for a page that has an illustration
- **THEN** the result SHALL start with a square tile that shows the first illustration of the page, the same one its overview card shows

#### Scenario: Result without an illustration

- **WHEN** the search shows a result for a page without an illustration
- **THEN** the tile SHALL show the icon of the result instead
