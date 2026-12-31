# GO UI next

The redesigned GO UI library. It is built beside the current library (`@ifrc-go/ui`, v2) and exported as `@ifrc-go/ui/next`, so views move to it one at a time while v2 stays stable. Once the app has moved, `next/` becomes the package root, v2 is removed and 3.0.0 is released.

The work lands on the `project/go-ui-v3` branch. This document holds the rules every next component and every view that uses one follows. [RECIPES.md](./RECIPES.md) shows how to build the common screens with it (pages, tabs, filtered tables, key figures, charts, maps, forms, states), each with a real view to model and its story.

## Entry points and layers

| Entry point | Holds | Used by |
|---|---|---|
| `@ifrc-go/ui/next` | Exposed components: layouts (`ListView`, `InlineView`), container flavours (`Page`, `TabPage`, `Section`, `Card`, `FormSection`, `FieldGroup`, `ExpandableSection`, `Dialog`), lists of records (`ListItem`, `FactGroup`, `DrillDownList`), text, values, actions, inputs, filters (`FilterBar`), tables, charts, feedback, navigation, and helpers such as `useListState` and `useRepeatableList` | Views |
| `@ifrc-go/ui/next/base` | Building blocks: `Raw*` primitives and `*Layout` parts (`ButtonLayout`, `ContainerLayout`, `InputContainer`, `TableLayout`, ...) | The library itself, and app wrappers in `app/src/components/**` |
| `@ifrc-go/ui/next/print` | The print family for exports: `PrintPage`, `PrintSection`, `PrintHeading`, `PrintTableOfContents`, `PrintGrid`, `PrintCell`, `PrintDataDisplay`, `PrintDescription`, `PrintDiffText`, `PrintImage`, `PrintLink`, `PrintSignature` | Export views, the app's `PrintPage` wrapper and the app's print components |

- Building blocks never import exposed components.
- next never imports v2 components, and v2 never imports next. Tokens (`src/index.css`), contexts and formatters are shared.
- Naming: `*Layout` is a building block, `*View` is an exposed layout.
- Folders: `src/next/components/<Name>/` for exposed components, `src/next/base/<Name>/` for building blocks, entry files `src/next/index.ts` and `src/next/base.ts`.

## Component rules

### Look and state

- Exposed components take only a curated `variant`, a `status`, or both. `status` is always `positive | information | warning | negative`, matching the colour tokens. Brand colours (`primary`, `secondary`) are a separate concept.
- Building blocks offer independent props, each controlling one thing (for example `tone`, `fill`, `withBorder` and `shape` on `ButtonLayout`).
- Variant sets are closed per component. Token scales are never narrowed: every component that takes spacing or text size accepts the full scale.
- An icon-only control is a `Button` or `Link` with `variant="icon"`. With it, `ariaLabel` is required and is both the tooltip and the accessible name. There is no separate IconButton.

### Few props: flavours, context and options objects

- A different kind of container is a separate flavour (`Section`, `Card`, `FormSection`, ...), not a flag on one component.
- A `Page` has two places for a tab list: `navigation` is the page's own navigation (a `NavigationTabList`, boxed tabs by default) at the top of the main area, and `headerTabs` is a tab list that belongs to the header, such as a form's steps.
- `TabPage` is the root of routed tab content (a `Page`'s navigation outlet) and stacks it with the tab spacing, which is closer on a form `Page` (`variant="form"`), whose sections are boxes on grey. A page shown inside a tab that has its own title and back link sets its `heading` and `backLink`: the title keeps its own case and follows nesting, so Sections under it get the next level. A tab's own `actions` (without a `heading`) go to the end of the Page's tab row, and to a row above the tab's content when there is no tab row.
- Anything that depends on position comes from context, and a prop only overrides it:
  - heading level from nesting (a `Card` inside a `Section` gets the next level), with the look from the flavour
  - `disabled`, `readOnly` and the input look from the surrounding `Page`, `FormSection`, section filters or table
  - `pending`, `errored`, `empty` and `filtered` from the surrounding section. A Section given a paged `list` (the `useListState` state, the response and its request state) shows the list's pagination and states itself, and its FilterBar clears the list's filters. A reload keeps the content in place, dimmed under the loading message (in a Section and in a Table on its own), so a page change does not move the page
  - the surface (light or dark), which switches text, links and icons to their on-dark colours
  - default state messages, the empty value (`--`) and internal links rendered through the app's router
- Rare tweaks go in one `<area>Options` object (`layoutOptions`, `formatOptions`).
- A building block's token props default to `md` (or to the context), and its `<tokenProp>Offset` props shift from that default, its own built-in offset included (`ChipLayout` with `textSizeOffset={-1}` sets small text). Exposed components pass offsets to their building blocks and never expose them.
  - `TextLayout` and `ButtonLayout` are the exception to the `md` default: without a `textSize` they take the size of the text around them, so a link matches the sentence it sits in and the text in a tooltip follows the tooltip. Their `textSizeOffset` shifts a given `textSize` only, since an inherited size has no step on the scale to shift from.
- An option is added to an exposed component only when several call sites need it. A one-off need is an app wrapper built from `/base`.

### Strict types

- Props that exclude each other are a union whose other branches are `?: never`: an input takes exactly one of `label` and `ariaLabel`; `Button` takes `onClick` or `onConfirm`; `MenuItem` takes `href`, `onClick` or `onConfirm`; `variant="icon"` requires `ariaLabel` and other variants reject it.
- A wrapper that omits props from a union type uses a distributive omit (`DistributiveOmit` in the app), since a plain `Omit` merges the branches and loses these rules.
- Props that only work together are required together (sorting with its change handler, sub-rows with the expanded keys).
- One concept has one prop: no `withX` next to `withoutX`, and no two props that can contradict each other.
- The value type follows configuration (`multiple` decides whether a select holds one key or an array).
- No `any` in public types. Forbidden combinations have type tests (`@ts-expect-error` cases run with the component tests).

### Forms and tables

- An input shows one message under it: the error, else the `warning` (a cross-field caution about that input), else the `hint`.
- A `FieldGroup` has a heading column and an input column. Without a heading, the heading column stays empty, so its inputs line up with the rest of the form; `withFullWidth` spans the whole width for content that should, with the heading above it. A group inside a white card (an `ExpandableSection` of a form) takes `surface="contrast"` to stand apart; its rows (`RemovableItem`) then turn white cards instead of outlined boxes.
- A select-then-add picker sits in a `FieldGroup` whose heading also names the select (`ariaLabel`), so the select stays in the input column.
- A table column of progress bars (`ProgressBar` with `withPercentage` and no heading) keeps one bar length: the percentage after each bar has a fixed width.
- Tables load sub-rows lazily: `hasSubRows` decides which rows can expand, and `getSubRows` returns `undefined` while a row's sub-rows load. Column helpers take `invalidText`; `''` leaves a cell blank. A column's `width` is also its minimum, so a narrow screen scrolls the table instead of squeezing its columns.
- `createTimelineColumn` draws each row's period as a bar on a timeline shared by the rows, headed by its first and last dates, with today marked; a grey bar behind it shows a longer period around it, such as the emergency around a deployment. The view computes the shared dates from its rows.

### Filters

- A list, map or chart is filtered by a `FilterBar`, in its Section's `filterBar` slot or on its own. The filter inputs are its children: their labels become their placeholders, and stay their accessible names.
- Its first row holds the inputs and ends with the `viewSwitch` (a `TabList` between views of the filtered content, such as map and list). Its second row holds the search (`searchText` with `onSearchTextChange`), Clear Filters and Apply Filters, and ends with the `actions`, such as an export of what is filtered.
- Clear Filters takes `filtered` and `onClear` from the surrounding Section (its `filtered` and `onFiltersClear`, or its paged `list`); the FilterBar's own props override them.
- Filters apply as they change, and Clear Filters shows while a filter is set. With `onApply`, the inputs wait for Apply Filters, which is enabled while `withUnappliedChanges` is set; Clear Filters then always shows, disabled while no filter is set.
- `selectedFilters` shows the applied filters as tags that each remove their filter.

### Lists of records

- Records inside a panel or a card are `ListItem`s in a block `ListView` with `withSeparators`: the flat counterpart of a `Card`. A `ListItem`'s `details` open on demand with the More toggle (`MoreToggle`, which also opens clamped content elsewhere).
- `FactGroup` holds the facts about one part of a record (one activity of a project, say) under its name.
- `DrillDownList` holds `DrillDownItem`s that open into their details in place of the list, such as the events in a panel beside a map. While an item is open, the view passes only that item to the list; its back button brings the list back.

### Text, figures and charts

- A note, such as how a summary was made, is a light `Description` with an `icon`: the icon is a size larger than the text and the lines wrap beside it.
- `SourceDisplay` credits the data of a section, chart or table on a quiet "Source:" line (`withMultipleSources` for "Sources:"); `LastUpdated` gives a small last-updated date for a heading row.
- `KeyFigure` and `KeyFigureCard` show `pending` with a spinner in place of the value, so the figure keeps its size.
- A `BarChart` label keeps to one line, cut short with its full text on hover, so every row has the same height. A `Legend` puts its label above the items (`block`) or before them on one line (`inline`). `MonthRangeChart` shows periods that recur each year, such as seasons, in named bands.

### Change highlighting

- Inputs and read-only displays show a change the same way: `withDiffView` with `prevValue` (required together, typed like the value) highlights an added, updated or removed value in the input colours, and shows the previous value under it in semibold. `DataDisplay` takes it; a node value has no diff view. `PrintDataDisplay` and `PrintDescription` take the same props but keep the v2 export look: the previous value struck through in red, then the value in green, on one line that wraps (an added value is green alone, a removed one the struck previous value alone). Exports can also show a text change word by word: `PrintDiffText` and `PrintDescription` take the diff as `segments`, which the app computes (`#components/next/PrintTextDiff`, with diff-match-patch), so the library has no diff dependency.
- The whole value is highlighted. Word-level text diffs need `diff-match-patch`, which the library does not depend on.

### Names

- A prop is named for what it is or does. Exposed props carry no styling words.
- Slots: `heading`, `description`, `icon`, `actions`, `info`, `filterBar`, `footer`, `footerActions`, `before`, `after`. Footer actions stay at the end of the footer, also in a narrow card.
- Names follow a rule:

| Kind | Rule | Examples |
|---|---|---|
| Event handler | `on<Event>`; value handlers are `(value, name)`, actions `(name, event)` | `onChange`, `onConfirm`, `onSortingChange` |
| Boolean | `with<Feature>` when off by default, `without<Feature>` when on by default | `withLinkIcon`, `withoutClearButton` |
| Token prop | named after the CSS property it sets | `spacing`, `textSize`, `textColor`, `fontWeight`, `backgroundColor` |
| Offset (building blocks) | `<tokenProp>Offset` | `spacingOffset`, `textSizeOffset` |
| Options object | `<area>Options` | `layoutOptions`, `formatOptions` |
| Selector | `<thing>Selector` | `keySelector`, `labelSelector` |
| Ref | `elementRef`, `<part>Ref` | `inputSectionRef` |
| Count | `num<Things>` | `numPreferredColumns`, `numItemsPerPage` |

### Tokens

- CSS uses `var(--go-ui-*)` tokens only, never raw px or hex values. Props take scale tokens, never CSS values.
- When a scale lacks a value, the scale is extended in `src/index.css`.

### Platform and accessibility

- Components are built on the native element for what they do: `<dialog>`, `<details>`, the Popover API with anchor positioning, `<meter>`, `<search>`, `<time>`, `<fieldset disabled>`.
- Browser support follows Baseline: widely available features are used freely, newly available ones only with a fallback, the rest only as an enhancement. The `browserslist` setting, `eslint-plugin-compat` and `stylelint-no-unsupported-browser-features` enforce it.
- Every control has an accessible name, and the types require it: input `label` or `ariaLabel`, `ariaLabel` on `variant="icon"` buttons and links, chart `ariaLabel`, `Image` `alt`, `Iframe` `title`.
- Focus is never lost: dialogs and menus return it, and removing a row moves it to the next row or the add button.

### Every component ships with

- JSDoc on the component and its props
- a story in `packages/go-ui-storybook/src/stories/next/`, in its family's file (Next, then Components), named after the component; a new screen pattern also gets a story in `patterns/` (Next, then Patterns) and a recipe in `RECIPES.md`
- Vitest tests, including type tests for forbidden prop combinations
- strings in an `i18n.json` beside it (`common` namespace)

## Using next in the app

- Views import from `@ifrc-go/ui/next`. `Link`, `MenuItem`, `NavigationTab` and `Page` come from the app wrappers in `#components/next/*`, which map route keys, mark the current route and add app concerns (document title, machine translation warning). Lint enforces both, keeps `@ifrc-go/ui/next/base` out of views, and keeps `@ifrc-go/ui/next/print` in export views (`views/*Export/`), whose `PrintPage` comes from `#components/next/PrintPage`.
- Passing `className` or `style` to a next component in a view is a lint warning. A needed variation is added to the library (variant, token, `layoutOptions` field); an app wrapper built from `/base`, marked `FIXME`, is the fallback.
- Shared domain components get next versions in `app/src/components/next/domain/<Name>/`, beside the v2 ones. Their strings use the `common` namespace with keys prefixed by the component name. A next version is added together with its first caller, and the v2 version is removed with its last caller.
- Table columns for GO records with a known width (country, appeal code, emergency, title, disaster type, budget) come from `#utils/domain/tableColumns`; views do not set their width.
- A form shows its own server error, or a prompt to fix its fields, with `#components/next/FormErrorAlert`.
- Maps stay in the app. Their height is a `GoMapContainer` `size` (`sm`, `md`, `lg`, the `--go-ui-height-map-*` tokens).
- The country a map is about stands out the same way on every map: its fill and name, its own districts and district names, and a blue outline (`#components/domain/CountryOutline`), while the other countries' borders recede and their districts are hidden. The layer options come from `#utils/map` (`getCountryMatchColor`, `mutedCountryBoundaryLayerOptions`, `getCountryAdminOneBoundaryLayerOptions`, `getCountryAdminOneLabelLayerOptions`).
- A choropleth shades its areas by a few fixed groups, not a gradient up to the largest value, so skewed data stays apart: round group breaks, or thirds of the data where values differ too much between countries. It uses the three steps of `COLOR_CHOROPLETH_*` (`#utils/constants`), land grey for areas without data, and an inline `Legend`.

## Exports: the print family

Exports (the DREF, EAP and PER PDFs) are pages printed by a PDF service. They keep their own look, separate from the app: Open Sans at the export font size, an A4 sheet on screen, the IFRC logo with a right-aligned red title and blue description, grey cells on hairline gaps, and page breaks. That look lives in `@ifrc-go/ui/next/print`; export views compose it and add no CSS.

| Component | Use |
|---|---|
| `PrintPage` | The page: an A4 sheet on screen, the header (`logo`, `heading`, `description`). Once `ready`, it waits for its images, reads its sections for a `PrintTableOfContents` and renders the ready marker (`readyMarkerId`) the PDF service waits for, in the same render as the table. The app wrapper `#components/next/PrintPage` adds the IFRC logo and the `pdf-preview-ready` id. |
| `PrintSection` | A block with an optional `heading` (and `icon`), followed by the block spacing. `breakBefore` / `breakAfter` start a new page. A section with empty content is not shown, so a heading never stands alone. |
| `PrintHeading` | A heading in the export look of its level: red title (h1), blue sections (h2), red subsections (h3), then smaller. An `icon` goes before the text, `spacing` away from it. |
| `PrintTableOfContents` | The sections (h2) of its page numbered 1, 2 and their subsections (h3) numbered 1.1, 1.2, as the page reads them once it is ready; nothing before. A section hidden because it is empty is still listed. |
| `PrintGrid` | Fixed columns: a count, or relative widths (`[1, 2]`). `cells` (default) makes every child a grey cell on hairline gaps (`withThinGap` for a thinner one, `gap` to space the cells apart by a token instead, such as a list of sources), `spacing` sets the cell padding; `dark-cells` does the same with cells in the darker shade of a heading cell (a table of figures such as indicators); `plain` spaces the children apart (images, signatures). `withSpacingOpticalCorrection` spaces as next layouts do: the block padding of the cells and the space between a label and its value lose the extra space of the line height (the compact cells of the EAP exports). `withoutPageBreak` keeps a small table on one page; `withGapAbove` also puts the gap above the first row and above a row that starts a new page (a table of grouped rows). |
| `PrintCell` | A cell of a grid: a value, a `heading` (semibold on a darker cell with sm padding), `strong` black text, `plain` text without the cell look (column labels above a table of cells), or an empty filler; `span`, `spacing` (one token, or `{ block, inline }`), `icon` (a row heading with an icon), `textSize` (with an icon, the size of its label, and the icon follows it), `textAlign`, `withoutGapAbove` (joins the cell above). It keeps the line breaks of its text. |
| `PrintDataDisplay` | A label and value formatted by `valueType`. `layout` is `inline` ("Label: value"), `block` (label above) or `cells` (label and value as two grid cells, a colon with `withLabelColon`). `variant` names the emphasised part (`strong-*` black, `brand-*` red), `severity` colours the value by an IFRC severity level, `spacing` sets its cell padding (and, inline, spaces the label, the value and their wrapped lines by it). |
| `PrintDescription` | Justified text that keeps its line breaks (`value`), its word-level diff (`segments`), or structured `children` such as ordered lists (indented sm, roman lists lg). Empty text renders nothing, except in a grid, where the cell keeps its place; `spacing` sets its cell padding there. |
| `PrintDiffText` | Text with its word-level changes (`segments` of added, removed and same text): added words green, removed words red and struck through. It flows inline, for a label, a heading or a list item. |
| `PrintImage`, `PrintLink`, `PrintSignature` | An image with a caption (`size="page"` for a document shown as an image, `large` for one that shares its page with the text after it), a link that prints its address when it has no label, a line to sign on. |

- Exports keep the v2 export look where it differs from the next display rules: labels have a colon (also in the block layout, not in the cells layout unless `withLabelColon`), a missing value shows `-`, dates are `dd-MM-yyyy`, numbers have at most one decimal unless `formatOptions` says otherwise, and a change shows the previous value struck through in red before the value in green (the added and removed look of `PrintDiffText`), not the input highlight.
- Page rules: `@page` (A4, the page margins) stays in the app's `index.css`; the PDF service draws the page numbers and the footer logo itself.
- Layout follows block flow with margins, which fragments across pages better than flex gaps. Cells never break across pages, except those that hold long text (and, in the cells layout, its label). Headings never break across pages or from what follows them.
- Cells do not span rows: Chrome does not grow a row-spanning cell when a row moves to the next page. A group that continues over several rows uses `withoutGapAbove` cells.
- Only the direct children of a grid are its cells: print components inside a cell (a description in a list item, a paragraph as a value) render as plain blocks.
- Images load eagerly, so the page can wait for them; a broken image does not hold the ready marker back.

## Migration

- v2 (`src/components/`) is frozen: user-visible bug fixes only, against `develop`.
- Views move one at a time. A view PR moves the view and the domain components only it uses; shared domain components get their own PRs.
- One-to-one changes (imports, renames, button looks, `required`) run as app-wide codemods from `packages/ui/codemods/`, one PR each, right after a release cut.
- PRs for this work target `project/go-ui-v3` (or the PR below them in a stack). They carry no changesets or translation migrations: both are written once on `project/go-ui-v3` before it merges into `develop`.

## Development

- Typecheck, lint, tests and builds use the built library: run `pnpm build:ui` after editing `packages/ui/src`.
- Library checks, in `packages/ui`: `pnpm typecheck`, `pnpm lint:js`, `pnpm lint:css`, `pnpm test`.
- Stories: `pnpm storybook` in `packages/go-ui-storybook`.
