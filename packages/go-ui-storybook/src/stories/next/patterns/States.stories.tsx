import {
    BarChart,
    Card,
    createNumberColumn,
    createStringColumn,
    FilterBar,
    KeyFigureCard,
    ListView,
    Section,
    Table,
} from '@ifrc-go/ui/next';
import type {
    Meta,
    StoryObj,
} from '@storybook/react';
import { fn } from '@storybook/test';

import {
    type Operation,
    operations,
    sectors,
} from './data';

const meta = {
    title: 'Next/Patterns/Loading, empty and errors',
    parameters: {
        backgrounds: { default: 'Content' },
        docs: {
            description: {
                component: 'How content looks before it is ready, when there is none and when it fails. A `Section` takes `pending`, `empty`, `errored` and `filtered`, and the tables and charts inside follow it; `messages` words them for one section. Recipe 12 in `packages/ui/src/next/RECIPES.md`.',
            },
        },
    },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const columns = [
    createStringColumn<Operation, number>('name', 'Operation', (row) => row.name, { stretch: true }),
    createNumberColumn<Operation, number>('people', 'People targeted', (row) => row.people),
];

function operationKeySelector(operation: Operation) {
    return operation.id;
}

/**
 * The first load: no data yet, so the section is `empty` as well as `pending`
 * and shows its loading message in place of the content; the key figures keep
 * their size.
 */
export const Loading: Story = {
    render: () => (
        <ListView layout="block">
            <ListView
                layout="grid"
                layoutOptions={{ numPreferredColumns: 3 }}
            >
                <KeyFigureCard
                    pending
                    value={undefined}
                    label="Operations"
                />
                <KeyFigureCard
                    pending
                    value={undefined}
                    label="People targeted"
                />
            </ListView>
            <Section
                heading="Operations"
                pending
                empty
            >
                <Table
                    caption="Operations"
                    data={undefined}
                    keySelector={operationKeySelector}
                    columns={columns}
                />
            </Section>
        </ListView>
    ),
};

/** A reload (another page, a new sort): the rows stay in place, dimmed under the message. */
export const Reloading: Story = {
    render: () => (
        <Section
            heading="Operations"
            pending
        >
            <Table
                caption="Operations"
                data={operations}
                keySelector={operationKeySelector}
                columns={columns}
            />
        </Section>
    ),
};

/** Nothing to show: the default message, or one worded for the section with `messages`. */
export const Empty: Story = {
    render: () => (
        <ListView
            layout="grid"
            layoutOptions={{ numPreferredColumns: 2 }}
        >
            <Section
                heading="Field reports"
                empty
            >
                <Table
                    caption="Field reports"
                    data={[]}
                    keySelector={operationKeySelector}
                    columns={columns}
                />
            </Section>
            <Section
                heading="Documents"
                empty
                messages={{ empty: 'No documents have been shared for this emergency yet.' }}
            />
            <Card
                heading="Learning by sector"
                empty
            >
                <BarChart
                    ariaLabel="Learning by sector"
                    data={[]}
                    keySelector={(sector: typeof sectors[number]) => sector.key}
                    valueSelector={(sector) => sector.value}
                    labelSelector={(sector) => sector.label}
                />
            </Card>
        </ListView>
    ),
};

/** Filters that match nothing: the message says so, and Clear Filters resets them. */
export const NothingMatchesTheFilters: Story = {
    render: () => (
        <Section
            heading="Operations"
            empty
            filtered
            onFiltersClear={fn()}
            filterBar={(
                <FilterBar
                    searchLabel="Search operations"
                    searchText="volcano"
                    onSearchTextChange={fn()}
                />
            )}
        >
            <Table
                caption="Operations"
                data={[]}
                keySelector={operationKeySelector}
                columns={columns}
            />
        </Section>
    ),
};

/** A failed request: the error message in place of the content, worded with `messages`. */
export const Failed: Story = {
    render: () => (
        <Section
            heading="Operations"
            errored
            messages={{ errored: 'Operations could not be loaded. Please try again.' }}
        >
            <Table
                caption="Operations"
                data={undefined}
                keySelector={operationKeySelector}
                columns={columns}
            />
        </Section>
    ),
};
