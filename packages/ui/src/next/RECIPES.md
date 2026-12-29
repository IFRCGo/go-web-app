# GO UI next recipes

How to build the common GO screens with `@ifrc-go/ui/next`, for people and coding agents. The rules behind them are in [README.md](./README.md); read both before building a view.

Each recipe gives the shape in code, a real view to model (the source of truth when the two differ) and the Storybook pattern that shows it working (`pnpm storybook` in `packages/go-ui-storybook`; Next, then Patterns, with the sources in `packages/go-ui-storybook/src/stories/next/patterns/`). Each component on its own is under Next, then Components. In the snippets, `strings` comes from `useTranslation(i18n)` and every key lives in the view's `i18n.json`.

## Pick a component

| Need | Use | Not |
|---|---|---|
| A routed page | `Page` from `#components/next/Page` (`title`, `heading`, `description`, `navigation`, `actions`) | a raw `div` or the v2 `Page` |
| The content of a routed tab | `TabPage` as the root of the tab's view | `Page` again |
| A titled block of a page | `Section` (`heading`, `actions`, `filterBar`, `footer`, `footerActions`) | `Card`, which is for an item among items |
| An item in a grid of items | `Card` in a grid `Section` or `ListView` | a `Section` with `surface` |
| Records in a panel or a card | `ListItem`s in a block `ListView` with `withSeparators` | cards in cards |
| A row that opens into its details | `DrillDownItem`s in a `DrillDownList` | a custom accordion |
| Something shown on demand | `ExpandableSection`, or a `ListItem`'s `details` | local open state with CSS |
| Items side by side, stacked or in a grid | `ListView` (`layout="inline" | "block" | "grid"`, `layoutOptions`) | margins or flex CSS |
| A main item with a panel beside it | grid `ListView` with `layoutOptions={{ sidebar: { position: 'end' } }}` | a two-column CSS grid |
| A thing with something before or after it | `InlineView` (`before`, `after`) | a flex row in CSS |
| A label and its value | `DataDisplay` (in a `DataDisplayList` for several) | text with a colon |
| A headline number | `KeyFigureCard` (or `KeyFigure`) | a large `Text` |
| Filters for a list, map or chart | `FilterBar` in the `Section`'s `filterBar` | inputs in the heading row |
| Rows of data | `Table` with the `create*Column` helpers | a list of `InlineView`s |
| A bar, line, pie or season chart | `BarChart`, `TimeSeriesChart`, `PieChart`, `MonthRangeChart`, with `Legend` | a chart library |
| Where data comes from | `SourceDisplay` in `footerActions` | a plain "Source:" text |
| A note or disclaimer | `Description` with `icon`, in a `Section` with `surface="contrast"` | an icon beside small text |
| A link to a GO page | `Link` from `#components/next/Link` with `to` (a route key) | `<a>` or react-router's `Link` |
| A form block | `FormSection` with `FieldGroup`s of inputs | a `Section` of inputs |
| A dialog | `Dialog` with `useDialogState` | a custom overlay |

## 1. A page with its own navigation

A page whose tabs are routes; each tab's view renders in the `Outlet`.

```tsx
import { Outlet } from 'react-router-dom';
import { NavigationTabList } from '@ifrc-go/ui/next';

import NavigationTab from '#components/next/NavigationTab';
import Page from '#components/next/Page';

<Page
    title={strings.countryTitle}
    heading={strings.countryHeading}
    navigation={(
        <NavigationTabList ariaLabel={strings.countryNavigationLabel}>
            <NavigationTab to="countryProfileLayout">{strings.profileTab}</NavigationTab>
            <NavigationTab to="countryOngoingActivitiesLayout">{strings.activitiesTab}</NavigationTab>
        </NavigationTabList>
    )}
>
    <Outlet />
</Page>
```

- Model: `app/src/views/Country/index.tsx`; tabs inside a tab: `app/src/views/SurgeOverview/index.tsx` (`TabPage` with `navigation` and `variant="pill"` tabs).
- Pattern: Next/Patterns/Page with tabs, Country page.
- Avoid: building tab links from paths; `to` takes a route key.

## 2. A tab's content

```tsx
import {
    Description,
    Section,
    TabPage,
} from '@ifrc-go/ui/next';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    return (
        <TabPage>
            <Section heading={strings.overviewHeading}>
                <Description>{strings.overviewDescription}</Description>
            </Section>
        </TabPage>
    );
}
```

- `TabPage` spaces its sections; a tab's own `actions` go to the page's tab row. Its `disabled` and `readOnly` reach every input inside.
- Model: `app/src/views/ActiveSurgeDeployments/index.tsx`.
- Pattern: Next/Patterns/Page with tabs, Tabs inside a tab and Page inside a tab.

## 3. A filtered, paged table

```tsx
import {
    createStringColumn,
    DateInput,
    FilterBar,
    Section,
    Table,
} from '@ifrc-go/ui/next';

import useRouteHref from '#hooks/domain/useRouteHref';
import useFilterState from '#hooks/useFilterState';
import {
    createAppealCodeColumn,
    createCountryColumn,
} from '#utils/domain/tableColumns';
import { useRequest } from '#utils/restRequest';

const filterState = useFilterState<AppealFilter>({
    filter: {},
    ordering: { name: 'start_date', direction: 'dsc' },
    pageSize: 10,
});
const { rawFilter, filter, setFilterField, limit, offset, sortState } = filterState;

const { pending, response } = useRequest({
    url: '/api/v2/appeal/',
    preserveResponse: true,
    query: { limit, offset, start_date__gte: filter.startDateAfter },
});

const getRouteHref = useRouteHref();
const columns = useMemo(() => [
    createAppealCodeColumn<AppealListItem, string>('code', strings.code, (item) => item.code),
    createStringColumn<AppealListItem, string>('name', strings.name, (item) => item.name, { sortable: true }),
    createCountryColumn<AppealListItem, string>('country', strings.country, (item) => item.country, getRouteHref),
], [getRouteHref]);

<Section
    heading={strings.appealsHeading}
    filterBar={(
        <FilterBar>
            <DateInput
                name="startDateAfter"
                label={strings.startDateAfter}
                value={rawFilter.startDateAfter}
                onChange={setFilterField}
            />
        </FilterBar>
    )}
    list={{ state: filterState, response, pending }}
>
    <Table
        caption={strings.appealsHeading}
        columns={columns}
        keySelector={appealKeySelector}
        data={response?.results?.filter(isDefined)}
        sorting={sortState.sorting}
        onSortingChange={sortState.setSorting}
    />
</Section>
```

- `list` gives the section its pagination, its loading, empty and filtered messages, and Clear Filters. `preserveResponse: true` keeps the rows on screen, dimmed, while the next page loads.
- Filter inputs take a `label`; in a FilterBar it becomes the placeholder. A search field is `searchText` and `onSearchTextChange` on the FilterBar. An export goes in its `actions`.
- Columns for GO records (country, appeal code, emergency, disaster type, budget) come from `#utils/domain/tableColumns`; do not set their width.
- Model: `app/src/views/AllAppeals/index.tsx`.
- Pattern: Next/Patterns/Filtered list, Applied as they change and Nothing matches.
- Avoid: a `Pagination` in `footerActions` next to a `list`; the section adds it.

## 4. Filters applied by hand

When each change is expensive (a dashboard), filters wait for Apply Filters.

```tsx
<Section
    heading={strings.heading}
    filtered={isDefined(applied)}
    onFiltersClear={handleClear}
    filterBar={(
        <FilterBar
            onApply={handleApply}
            withUnappliedChanges={draft !== applied}
            selectedFilters={isDefined(applied)
                ? [{ key: 'status', label: applied, onRemove: handleClear }]
                : undefined}
        >
            <SelectInput
                name="status"
                label={strings.status}
                options={statusOptions}
                keySelector={statusKeySelector}
                labelSelector={statusLabelSelector}
                value={draft}
                onChange={setDraft}
            />
        </FilterBar>
    )}
>
    {/* the filtered content */}
</Section>
```

- Model: `app/src/views/PERDashboard/PERSummaryDashboard/index.tsx`.
- Pattern: Next/Patterns/Filtered list, Applied by hand.

## 5. Key figures

```tsx
<ListView layout="grid" layoutOptions={{ numPreferredColumns: 4 }}>
    <KeyFigureCard
        pending={pending}
        icon={<DeployedIcon />}
        value={response?.active_rapid_response_personnel}
        label={strings.activePersonnel}
    />
</ListView>
```

- `pending` holds the value's place with a spinner, so the figure keeps its size. A page's key figures go in the `Page`'s `info`.
- Model: `app/src/views/Surge/index.tsx`.
- Pattern: Next/Patterns/Dashboard.

## 6. Facts about a record

```tsx
<DataDisplayList layout="grid" layoutOptions={{ numPreferredColumns: 3 }}>
    <DataDisplay label={strings.code} value={appeal.code} />
    <DataDisplay label={strings.budget} valueType="number" value={appeal.amount_requested} />
    <DataDisplay label={strings.startDate} valueType="date" value={appeal.start_date} />
</DataDisplayList>

<FactGroup heading={strings.health}>
    <DataDisplay
        label={strings.peopleReached}
        valueType="number"
        value={reached}
        variant="strong-value"
        withValueFirst
    />
</FactGroup>
```

- `valueType` formats the value (`number`, `date`, `text`, `boolean`); a missing value shows `--`. `FactGroup` holds the facts of one part of a record, such as one activity.
- Model: `app/src/views/FieldReportDetails/index.tsx`; facts in groups: `app/src/views/EmergencyActivities/`.
- Pattern: Next/Patterns/Record details.

## 7. Cards and records

```tsx
<Section heading={strings.resources} layout="grid" layoutOptions={{ numPreferredColumns: 3 }}>
    <Card heading={strings.guidance} footerActions={<Link to="resources" withLinkIcon>{strings.open}</Link>}>
        <Description>{strings.guidanceDescription}</Description>
    </Card>
</Section>

<Section heading={strings.reports}>
    <ListView layout="block" layoutOptions={{ withSeparators: true }}>
        <ListItem heading={report.name} footer={report.date}>
            <Description>{report.summary}</Description>
        </ListItem>
    </ListView>
</Section>
```

- Cards for items that stand on their own in a grid; `ListItem`s for records in a list inside a panel or card. A list of documents uses `#components/next/DocumentListItem`.
- Model: `app/src/components/next/domain/DrefKeyResources/index.tsx` (cards from a data array); `app/src/views/EmergencyDocuments/index.tsx` (records).
- Pattern: Next/Patterns/Record details; the cards: Next/Patterns/Dashboard.

## 8. A chart with its legend and source

```tsx
<Section
    heading={strings.bySector}
    footer={(
        <Legend
            layout="inline"
            label={strings.sectorLegend}
            items={sectors}
            keySelector={sectorKeySelector}
            labelSelector={sectorLabelSelector}
            colorSelector={sectorColorSelector}
        />
    )}
    footerActions={(
        <SourceDisplay>
            <Link href="https://data.worldbank.org/" external variant="underline">
                {strings.worldBank}
            </Link>
        </SourceDisplay>
    )}
>
    <BarChart
        ariaLabel={strings.bySector}
        data={sectors}
        keySelector={sectorKeySelector}
        valueSelector={sectorValueSelector}
        labelSelector={sectorLabelSelector}
    />
</Section>
```

- The selected point of a chart (a year on a `TimeSeriesChart`) shows its figures in a panel beside the chart: a grid `ListView` with a `sidebar`, holding the chart and a `Section` with `surface="contrast"`.
- A chart in a `Section` takes its loading and empty states from the section.
- Model: `app/src/views/OperationalLearning/Stats/index.tsx`; seasons: `app/src/components/next/domain/CountrySeasonalCalendar/index.tsx`.
- Pattern: Next/Patterns/Dashboard; each chart: Next/Components/Charts.

## 9. A map with a panel beside it

```tsx
<ListView layout="grid" layoutOptions={{ sidebar: { position: 'end', size: 'lg' } }}>
    <GlobalMap>
        <GoMapContainer title={strings.mapTitle} size="sm" />
    </GlobalMap>
    <Section heading={strings.events}>
        <DrillDownList>
            {(openEvent ? [openEvent] : events).map((event) => (
                <DrillDownItem
                    key={event.id}
                    name={event.id}
                    heading={event.name}
                    open={event.id === openEventId}
                    onOpen={setOpenEventId}
                    onBack={handleBack}
                >
                    {/* the event's details */}
                </DrillDownItem>
            ))}
        </DrillDownList>
    </Section>
</ListView>
```

- Maps live in the app (`#components/domain/GlobalMap`, `#components/GoMapContainer`, whose `size` sets the height). `withMatchedHeight` on the sidebar keeps the panel as tall as the map.
- Model: `app/src/components/domain/RiskImminentEventMap/index.tsx`; `app/src/views/OperationalLearning/Stats/index.tsx`.
- Pattern: Next/Patterns/Map with a panel.

## 10. A choropleth, and the country a map is about

```tsx
<GlobalMap
    adminZeroFillPaint={{
        'fill-color': ['match', ['get', 'country_id'], ...countryColors, COLOR_MAP_LAND],
    }}
>
    <GoMapContainer
        title={strings.mapTitle}
        footer={(
            <Legend
                layout="inline"
                label={strings.learningCount}
                items={groups}
                keySelector={groupKeySelector}
                labelSelector={groupLabelSelector}
                colorSelector={groupColorSelector}
            />
        )}
    />
</GlobalMap>
```

- Shade by a few fixed groups (`COLOR_CHOROPLETH_LOW`, `_MEDIUM`, `_HIGH` from `#utils/constants`), with land grey for no data and an inline legend of the groups. When values differ too much between countries, split the data in thirds and round the breaks.
- The country a map is about: `getCountryMatchColor` for its fill and label colour, `mutedCountryBoundaryLayerOptions` for the other borders, `getCountryAdminOneBoundaryLayerOptions` and `getCountryAdminOneLabelLayerOptions` for its districts (all from `#utils/map`, passed as `baseLayers`), and `<CountryOutline countryIso3List={[iso3]} />` before the map's points.
- Model: `app/src/views/OperationalLearning/Stats/OperationalLearningMap/index.tsx` (fixed groups); `app/src/views/CountryProfileOverview/PopulationMap/index.tsx` (thirds); `app/src/views/CountryOngoingActivitiesEmergencies/index.tsx` (country focus).

## 11. A form

```tsx
<TabPage>
    <FormErrorAlert error={formError} />
    <FormSection heading={strings.contacts}>
        <FieldGroup
            heading={strings.focalPoint}
            description={strings.focalPointDescription}
            layoutOptions={{ numPreferredColumns: 2 }}
        >
            <TextInput
                name="name"
                label={strings.name}
                value={value.name}
                onChange={onValueChange}
                error={getErrorString(error?.name)}
                required
            />
        </FieldGroup>
    </FormSection>
</TabPage>
```

- `FormErrorAlert` (`#components/next/FormErrorAlert`) shows the form's server error, or a prompt to fix the fields. Read-only and disabled come from the `Page` or `TabPage`, not from each input.
- A form in steps wraps its `Page` in `Tabs` with `variant="step"`: the `TabList` goes in `headerTabs`, each step is a `TabPanel`, and a centred `ListView` after them holds Back and Continue, with Submit in place of Continue on the last step (`app/src/views/FlashUpdateForm/index.tsx`).
- Form state, schema and submit follow the root `AGENTS.md` (section 3); the model for a multi-tab form is `app/src/views/EapFullForm/`.
- Model: `app/src/views/FlashUpdateForm/FocalPointsTab/index.tsx`.
- Pattern: Next/Patterns/Form; each input: Next/Components/Inputs.

## 12. Loading, empty and failed states

```tsx
<Section
    heading={strings.documents}
    pending={pending}
    errored={isDefined(error)}
    empty={isNotDefined(documents) || documents.length === 0}
    messages={{ empty: strings.noDocuments }}
>
    {/* the documents */}
</Section>
```

- `empty` follows the data alone, not `pending`: with no data yet, the loading message takes the content's place; with data, it overlays the content, which stays in place for a reload.
- Tables and charts inside take these states from the section. `messages` words them for this section; the defaults come from the app.
- Pattern: Next/Patterns/Loading, empty and errors.

## 13. A note and a credit

```tsx
<Section surface="contrast">
    <Description variant="light" textSize="sm" icon={<InformationLineIcon />}>
        {strings.aiDisclaimer}
    </Description>
</Section>
```

- Model: `app/src/components/next/domain/DrefSummaryDisclaimer/index.tsx`.
- Pattern: Next/Patterns/Record details; the component: Next/Components/Text and values, Notes, sources and last updated.

## 14. A dialog

```tsx
const dialog = useDialogState();

<Card
    heading={strings.cardHeading}
    footerActions={(
        <Button name={undefined} variant="tertiary" onClick={dialog.open}>
            {strings.seeDetails}
        </Button>
    )}
>
    {dialog.isOpen && (
        <Dialog heading={strings.details} onClose={dialog.close}>
            {/* the details */}
        </Dialog>
    )}
</Card>
```

- Escape closes a dialog. A dialog with fields sets `withoutCloseOnEscape`, so a stray Escape does not throw away what was entered.
- Model: `app/src/views/SurgeOverview/EmergencyResponseUnit/EmergencyResponseUnitReadiness/NationalSocietyCard/index.tsx`.
- Pattern: Next/Patterns/Record details; the component: Next/Components/Containers, Dialog.

## Exports

PDF exports use the print family (`@ifrc-go/ui/next/print`), not these components; see [Exports: the print family](./README.md#exports-the-print-family). Model: `app/src/views/EapFullExport/`.

## Before you finish a view

- No `className` or `style` on next components, and no new CSS module: a missing variation goes into the library (see README, Using next in the app).
- Every string in the view's `i18n.json`; sentences with values use `resolveToString` or `resolveToComponent`, never template literals.
- Links through `#components/next/Link` with a route key; no raw `<a>` or `<button>`.
- Icon-only controls have an `ariaLabel`; charts have an `ariaLabel`; tables have a `caption`.
- Run the checks in the root `AGENTS.md` (Verification), with `pnpm build:ui` first if `packages/ui` changed.
