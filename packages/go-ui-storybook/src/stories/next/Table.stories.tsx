import {
    useEffect,
    useState,
} from 'react';
import {
    Button,
    createActionColumn,
    createDateColumn,
    createElementColumn,
    createLinkColumn,
    createNumberColumn,
    createTagColumn,
    createTimelineColumn,
    FilterBar,
    MenuItem,
    ProgressBar,
    type ProgressBarProps,
    Section,
    SelectInput,
    type Sorting,
    Table,
    useListState,
} from '@ifrc-go/ui/next';
import type {
    Meta,
    StoryObj,
} from '@storybook/react';
import { fn } from '@storybook/test';

interface Operation {
    id: number;
    title: string;
    people: number | null;
    date: string;
    status: string;
    updates?: Operation[];
}

const operations: Operation[] = [
    {
        id: 1,
        title: 'Nepal Floods',
        people: 1240000,
        date: '2026-01-05',
        status: 'Active',
        updates: [
            {
                id: 11,
                title: 'Operational update 1',
                people: 1300000,
                date: '2026-01-20',
                status: 'Active',
            },
            {
                id: 12,
                title: 'Final report',
                people: 1350000,
                date: '2026-03-01',
                status: 'Closed',
            },
        ],
    },
    {
        id: 2,
        title: 'Cyclone Freddy',
        people: null,
        date: '2026-02-01',
        status: 'Closed',
    },
    {
        id: 3,
        title: 'Kenya Drought',
        people: 52000,
        date: '2026-02-14',
        status: 'Active',
    },
];

function keySelector(operation: Operation) {
    return operation.id;
}

const columns = [
    createLinkColumn<Operation, number>('title', 'Title', (row) => row.title, (row) => `/operations/${row.id}/`, { sortable: true, stretch: true }),
    createNumberColumn<Operation, number>('people', 'People affected', (row) => row.people, { sortable: true, info: 'Estimated by the National Society.' }),
    createDateColumn<Operation, number>('date', 'Start date', (row) => row.date),
    createTagColumn<Operation, number>('status', 'Status', (row) => row.status, (row) => (row.status === 'Active' ? 'positive' : undefined)),
    createActionColumn<Operation, number>('actions', {
        itemsSelector: () => (
            <MenuItem
                name="export"
                onClick={fn()}
            >
                Export
            </MenuItem>
        ),
        actionsSelector: (row) => (row.status === 'Active' ? (
            <Button
                name={row.id}
                onClick={fn()}
            >
                Edit
            </Button>
        ) : undefined),
    }),
];

// NOTE: the generic table, fixed to this story's rows
const OperationTable = Table<Operation, number>;

const meta = {
    title: 'Next/Components/Table',
    component: OperationTable,
    tags: ['autodocs'],
    parameters: { backgrounds: { default: 'Content' } },
} satisfies Meta<typeof OperationTable>;

export default meta;
type Story = StoryObj<typeof meta>;

function TableExample() {
    const [sorting, setSorting] = useState<Sorting | undefined>({ name: 'people', direction: 'dsc' });
    const [expandedKeys, setExpandedKeys] = useState<number[]>([1]);
    return (
        <Section heading="Operations">
            <Table
                caption="Operations"
                data={operations}
                keySelector={keySelector}
                columns={columns}
                sorting={sorting}
                onSortingChange={setSorting}
                getSubRows={(row) => row.updates}
                expandedKeys={expandedKeys}
                onExpandedKeysChange={setExpandedKeys}
            />
        </Section>
    );
}

export const Default: Story = {
    name: 'Table',
    args: {
        data: operations,
        keySelector,
        columns,
    },
    render: () => <TableExample />,
};

function PagedExample() {
    const listState = useListState<{ title?: string }>({ filter: {}, pageSize: 2 });
    const search = listState.filter.title?.toLowerCase();
    const matches = operations.filter(
        (operation) => !search || operation.title.toLowerCase().includes(search),
    );
    const response = {
        count: matches.length,
        results: matches.slice(listState.offset, listState.offset + listState.limit),
    };

    return (
        <Section
            heading="Operations"
            filterBar={(
                <FilterBar
                    searchLabel="Search titles"
                    searchText={listState.rawFilter.title}
                    onSearchTextChange={(value) => listState.setFilterField(value, 'title')}
                />
            )}
            list={{ state: listState, response, pending: false }}
        >
            <Table
                caption="Operations"
                data={response.results}
                keySelector={keySelector}
                columns={columns}
            />
        </Section>
    );
}

export const PagedList: Story = {
    name: 'Paged list',
    args: {
        data: operations,
        keySelector,
        columns,
    },
    render: () => <PagedExample />,
};

// NOTE: sub-rows fetched when a row first expands; a loading row shows meanwhile
function LazySubRowsExample() {
    const [expandedKeys, setExpandedKeys] = useState<number[]>([]);
    const [loadedUpdates, setLoadedUpdates] = useState<Record<number, Operation[]>>({});

    useEffect(() => {
        const pendingKeys = expandedKeys.filter((key) => !loadedUpdates[key]);
        if (pendingKeys.length === 0) {
            return undefined;
        }
        const timeout = window.setTimeout(() => {
            setLoadedUpdates((prev) => ({
                ...prev,
                ...Object.fromEntries(pendingKeys.map((key) => [
                    key,
                    operations.find((operation) => operation.id === key)?.updates ?? [],
                ])),
            }));
        }, 1500);
        return () => window.clearTimeout(timeout);
    }, [expandedKeys, loadedUpdates]);

    return (
        <Section heading="Operations">
            <Table
                caption="Operations"
                data={operations}
                keySelector={keySelector}
                columns={[
                    ...columns.slice(0, 1),
                    createNumberColumn<Operation, number>('people', 'People affected', (row) => row.people, { invalidText: '' }),
                ]}
                hasSubRows={(row) => (row.updates?.length ?? 0) > 0}
                getSubRows={(row) => loadedUpdates[row.id]}
                expandedKeys={expandedKeys}
                onExpandedKeysChange={setExpandedKeys}
            />
        </Section>
    );
}

export const LazySubRows: Story = {
    name: 'Lazy sub-rows',
    args: {
        data: operations,
        keySelector,
        columns,
    },
    render: () => <LazySubRowsExample />,
};

export const FilteredEmpty: Story = {
    name: 'Filtered and empty',
    args: {
        data: [],
        keySelector,
        columns,
        filtered: true,
    },
};

interface Appeal {
    id: number;
    name: string;
    funded: number;
}

const appeals: Appeal[] = [
    { id: 1, name: 'Nepal Floods', funded: 100 },
    { id: 2, name: 'Cyclone Freddy', funded: 0 },
    { id: 3, name: 'Kenya Drought', funded: 42.5 },
];

// NOTE: the percentage after each bar keeps one width, so the bars of a
// column have one length whatever their numbers
export const ProgressColumn: Story = {
    name: 'Progress bar column',
    args: {
        data: operations,
        keySelector,
        columns,
    },
    render: () => (
        <Table
            caption="Funding"
            data={appeals}
            keySelector={(appeal) => appeal.id}
            columns={[
                createLinkColumn<Appeal, number>('name', 'Operation', (row) => row.name, (row) => `/appeals/${row.id}/`, { stretch: true }),
                createElementColumn<Appeal, number, ProgressBarProps>(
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
            ]}
        />
    ),
};

interface Deployment {
    id: number;
    name: string;
    start: string;
    end: string;
    emergencyStart: string;
    emergencyEnd: string;
}

const deployments: Deployment[] = [
    {
        id: 1,
        name: 'Nepal Floods',
        start: '2026-02-10',
        end: '2026-04-20',
        emergencyStart: '2026-01-15',
        emergencyEnd: '2026-07-31',
    },
    {
        id: 2,
        name: 'Cyclone Freddy',
        start: '2026-03-01',
        end: '2026-03-31',
        emergencyStart: '2026-02-20',
        emergencyEnd: '2026-05-15',
    },
    {
        id: 3,
        name: 'Kenya Drought',
        start: '2026-05-05',
        end: '2026-08-30',
        emergencyStart: '2026-04-01',
        emergencyEnd: '2026-09-30',
    },
];

// NOTE: the rows share the timeline, from the first to the last date of the
// periods; the grey bar is the emergency around each deployment
export const TimelineColumn: Story = {
    name: 'Timeline column',
    args: {
        data: operations,
        keySelector,
        columns,
    },
    render: () => (
        <Table
            caption="Deployments"
            data={deployments}
            keySelector={(deployment) => deployment.id}
            columns={[
                createLinkColumn<Deployment, number>('name', 'Emergency', (row) => row.name, (row) => `/emergencies/${row.id}/`, { stretch: true }),
                createTimelineColumn<Deployment, number>(
                    'timeline',
                    'Deployment',
                    { start: new Date('2026-01-15'), end: new Date('2026-09-30') },
                    (row) => ({
                        startDate: row.start,
                        endDate: row.end,
                        contextStartDate: row.emergencyStart,
                        contextEndDate: row.emergencyEnd,
                    }),
                    { contextLabel: 'Emergency' },
                ),
            ]}
        />
    ),
};

// NOTE: while it reloads, the rows stay in place, dimmed under the loading
// message, so a page change does not move the page
export const Reloading: Story = {
    name: 'Reloading',
    args: {
        data: operations,
        keySelector,
        columns,
        pending: true,
    },
};

interface StatusOption {
    key: string;
    label: string;
}

const statusOptions: StatusOption[] = [
    { key: 'Active', label: 'Active' },
    { key: 'Closed', label: 'Closed' },
];

// NOTE: with onApply, the inputs wait for Apply Filters; the applied filters
// show as removable tags, and actions such as an export end the second row
function AppliedFiltersExample() {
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
                    selectedFilters={status ? [{
                        key: 'status',
                        label: status,
                        onRemove: clearFilters,
                    }] : undefined}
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
                        name="status"
                        label="Status"
                        options={statusOptions}
                        keySelector={(option) => option.key}
                        labelSelector={(option) => option.label}
                        value={draftStatus}
                        onChange={setDraftStatus}
                    />
                </FilterBar>
            )}
        >
            <Table
                caption="Operations"
                data={rows}
                keySelector={keySelector}
                columns={columns}
            />
        </Section>
    );
}

export const AppliedFilters: Story = {
    name: 'Filter bar applied by hand',
    args: {
        data: operations,
        keySelector,
        columns,
    },
    render: () => <AppliedFiltersExample />,
};
