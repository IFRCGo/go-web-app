import { useState } from 'react';
import {
    Button,
    createDateColumn,
    createElementColumn,
    createLinkColumn,
    createNumberColumn,
    createStringColumn,
    createTagColumn,
    DateInput,
    FilterBar,
    ProgressBar,
    type ProgressBarProps,
    Section,
    SelectInput,
    Table,
    useListState,
} from '@ifrc-go/ui/next';
import type {
    Meta,
    StoryObj,
} from '@storybook/react';
import { fn } from '@storybook/test';

import {
    type Operation,
    operations,
    optionKeySelector,
    optionLabelSelector,
    statusOptions,
    typeOptions,
} from './data';

const meta = {
    title: 'Next/Patterns/Filtered list',
    parameters: {
        backgrounds: { default: 'Content' },
        docs: {
            description: {
                component: 'A list of records with its filters, search, export and pages: a `Section` with a `FilterBar` and a `list`, holding a `Table`. Recipes 3 and 4 in `packages/ui/src/next/RECIPES.md`; app model: `app/src/views/AllAppeals/index.tsx`.',
            },
        },
    },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function operationKeySelector(operation: Operation) {
    return operation.id;
}

const columns = [
    createLinkColumn<Operation, number>('name', 'Operation', (row) => row.name, (row) => `/operations/${row.id}/`, { stretch: true }),
    createStringColumn<Operation, number>('type', 'Type', (row) => row.type),
    createDateColumn<Operation, number>('startDate', 'Start date', (row) => row.startDate, { sortable: true }),
    createNumberColumn<Operation, number>('people', 'People', (row) => row.people),
    createElementColumn<Operation, number, ProgressBarProps>(
        'funded',
        'Funding coverage',
        ProgressBar,
        (_, row) => ({
            value: row.funded,
            totalValue: 100,
            variant: 'primary',
            withPercentage: true,
        }),
        { width: 'sm' },
    ),
    createTagColumn<Operation, number>('status', 'Status', (row) => row.status, (row) => (row.status === 'Active' ? 'positive' : undefined)),
];

interface OperationFilter {
    search?: string;
    type?: string;
    startDateAfter?: string;
}

function matches(operation: Operation, filter: OperationFilter) {
    return (!filter.search || operation.name.toLowerCase().includes(filter.search.toLowerCase()))
        && (!filter.type || operation.type === filter.type)
        && (!filter.startDateAfter || operation.startDate >= filter.startDateAfter);
}

function LiveFiltersExample(props: { initialFilter?: OperationFilter }) {
    const { initialFilter = {} } = props;
    // NOTE: in the app, useFilterState (#hooks/useFilterState) adds the URL and the request
    const listState = useListState<OperationFilter>({ filter: initialFilter, pageSize: 4 });
    const {
        rawFilter,
        filter,
        setFilterField,
        offset,
        limit,
    } = listState;

    const matching = operations.filter((operation) => matches(operation, filter));
    const response = {
        count: matching.length,
        results: matching.slice(offset, offset + limit),
    };

    return (
        <Section
            heading="Operations"
            filterBar={(
                <FilterBar
                    searchLabel="Search operations"
                    searchText={rawFilter.search}
                    onSearchTextChange={(value) => setFilterField(value, 'search')}
                    actions={(
                        <Button
                            name="export"
                            onClick={fn()}
                        >
                            Export
                        </Button>
                    )}
                >
                    <SelectInput
                        name="type"
                        label="Type"
                        options={typeOptions}
                        keySelector={optionKeySelector}
                        labelSelector={optionLabelSelector}
                        value={rawFilter.type}
                        onChange={setFilterField}
                    />
                    <DateInput
                        name="startDateAfter"
                        label="Started after"
                        value={rawFilter.startDateAfter}
                        onChange={setFilterField}
                    />
                </FilterBar>
            )}
            list={{ state: listState, response, pending: false }}
        >
            <Table
                caption="Operations"
                data={response.results}
                keySelector={operationKeySelector}
                columns={columns}
            />
        </Section>
    );
}

/**
 * Filters apply as they change. The labels of the inputs become their
 * placeholders; Clear Filters shows once a filter is set, and the export ends
 * the second row. The section adds the pages.
 */
export const AppliedAsTheyChange: Story = {
    render: () => <LiveFiltersExample />,
};

/**
 * A filter that matches nothing: the section says so and offers to clear the
 * filters, instead of an empty table.
 */
export const NothingMatches: Story = {
    render: () => <LiveFiltersExample initialFilter={{ search: 'volcano' }} />,
};

function AppliedByHandExample() {
    const [draftStatus, setDraftStatus] = useState<string | undefined>();
    const [status, setStatus] = useState<string | undefined>();
    const rows = operations.filter((operation) => !status || operation.status === status);

    const clearFilters = () => {
        setDraftStatus(undefined);
        setStatus(undefined);
    };

    return (
        <Section
            heading="Operations"
            filtered={!!status}
            onFiltersClear={clearFilters}
            filterBar={(
                <FilterBar
                    onApply={() => setStatus(draftStatus)}
                    withUnappliedChanges={draftStatus !== status}
                    selectedFilters={status ? [{ key: 'status', label: status, onRemove: clearFilters }] : undefined}
                >
                    <SelectInput
                        name="status"
                        label="Status"
                        options={statusOptions}
                        keySelector={optionKeySelector}
                        labelSelector={optionLabelSelector}
                        value={draftStatus}
                        onChange={setDraftStatus}
                    />
                </FilterBar>
            )}
        >
            <Table
                caption="Operations"
                data={rows}
                keySelector={operationKeySelector}
                columns={columns}
            />
        </Section>
    );
}

/**
 * Filters applied by hand, for content that is slow to load (a dashboard): the
 * inputs wait for Apply Filters, and the applied filters show as tags that
 * each remove their filter. App model:
 * `app/src/views/PERDashboard/PERSummaryDashboard/index.tsx`.
 */
export const AppliedByHand: Story = {
    render: () => <AppliedByHandExample />,
};
