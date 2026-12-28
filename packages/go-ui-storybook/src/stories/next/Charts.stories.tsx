import {
    BarChart,
    Image,
    Legend,
    ListView,
    MonthRangeChart,
    PieChart,
    TimeSeriesChart,
} from '@ifrc-go/ui/next';
import type {
    Meta,
    StoryObj,
} from '@storybook/react';

interface Country {
    key: string;
    label: string;
    value: number;
}

const countries: Country[] = [
    { key: 'np', label: 'Nepal', value: 1240000 },
    { key: 'bd', label: 'Bangladesh', value: 980000 },
    { key: 'ke', label: 'Kenya', value: 410000 },
];

const months = Array.from({ length: 8 }, (_, index) => new Date(2026, index, 1));

const series = [
    { key: 'appeals', label: 'Appeals', color: 'var(--go-ui-color-primary-red)' },
    { key: 'drefs', label: 'DREFs', color: 'var(--go-ui-color-primary-blue)' },
];

const meta = {
    title: 'Next/Components/Charts',
    component: BarChart,
    tags: ['autodocs'],
    parameters: { backgrounds: { default: 'Content' } },
} satisfies Meta<typeof BarChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    name: 'Bar chart',
    args: {
        ariaLabel: 'People affected by country',
        data: countries,
        keySelector: (datum) => (datum as Country).key,
        valueSelector: (datum) => (datum as Country).value,
        labelSelector: (datum) => (datum as Country).label,
        format: 'compact',
    },
};

export const DataOrderAndColours: Story = {
    name: 'Bar chart, data order and colours',
    args: {
        ...Default.args,
        colorSelector: (datum) => ((datum as Country).key === 'np'
            ? 'var(--go-ui-color-primary-blue)'
            : 'var(--go-ui-color-primary-red)'),
        withoutSorting: true,
    },
};

const sectors: Country[] = [
    { key: 'health', label: 'Health (public)', value: 2370 },
    { key: 'livelihoods', label: 'Livelihoods and basic needs', value: 1651 },
    { key: 'ns', label: 'National Society strengthening', value: 975 },
];

// NOTE: a long label keeps to one line, cut short with its full text on hover,
// so every row has the same height (shown here in a narrow column)
export const LongLabels: Story = {
    name: 'Bar chart, long labels',
    args: Default.args,
    render: () => (
        <ListView
            layout="grid"
            layoutOptions={{ numPreferredColumns: 3 }}
        >
            <BarChart
                ariaLabel="Learning by sector"
                data={sectors}
                keySelector={(datum) => datum.key}
                valueSelector={(datum) => datum.value}
                labelSelector={(datum) => datum.label}
            />
        </ListView>
    ),
};

export const Pie: Story = {
    name: 'Pie chart',
    args: Default.args,
    render: () => (
        <PieChart
            ariaLabel="People affected by country"
            data={countries}
            keySelector={(datum) => datum.key}
            valueSelector={(datum) => datum.value}
            labelSelector={(datum) => datum.label}
            colors={['#c02c2c', '#011e41', '#f5a623']}
            withPercentage
        />
    ),
};

export const TimeSeries: Story = {
    name: 'Time series chart',
    args: Default.args,
    render: () => (
        <ListView layout="block">
            <TimeSeriesChart
                ariaLabel="Requested amount over time"
                dataKeys={series.map((item) => item.key)}
                timePoints={months}
                valueSelector={(key, date) => (key === 'appeals' ? date.getMonth() * 130000 : date.getMonth() * 60000)}
                colorSelector={(key) => series.find((item) => item.key === key)?.color ?? 'gray'}
                xAxisFormatter={(date) => date.toLocaleString('en', { month: 'short' })}
            />
            <Legend
                items={series}
                keySelector={(item) => item.key}
                labelSelector={(item) => item.label}
                colorSelector={(item) => item.color}
            />
        </ListView>
    ),
};

export const ImageStory: Story = {
    name: 'Image',
    args: Default.args,
    render: () => (
        <Image
            src="https://picsum.photos/640/320"
            alt="A sample photo"
            caption="A caption"
            size="md"
            expandable
        />
    ),
};

// NOTE: block puts the label above the items; inline puts it before them, on one line
export const Legends: Story = {
    name: 'Legend',
    args: Default.args,
    render: () => (
        <ListView layout="block">
            <Legend
                label="Type of source"
                items={series}
                keySelector={(item) => item.key}
                labelSelector={(item) => item.label}
                colorSelector={(item) => item.color}
            />
            <Legend
                layout="inline"
                label="Type of source"
                items={series}
                keySelector={(item) => item.key}
                labelSelector={(item) => item.label}
                colorSelector={(item) => item.color}
            />
        </ListView>
    ),
};

interface Season {
    key: string;
    label: string;
    months: number[];
    group: string;
    color?: string;
}

const seasons: Season[] = [
    {
        key: 'maize',
        label: 'Maize',
        months: [2, 3, 4, 5],
        group: 'Planting and growing',
        color: 'var(--go-ui-color-green)',
    },
    {
        key: 'rice',
        label: 'Rice',
        months: [5, 6, 7, 8],
        group: 'Planting and growing',
        color: 'var(--go-ui-color-green)',
    },
    {
        key: 'harvest',
        label: 'Wheat',
        months: [3, 4, 5],
        group: 'Harvest',
    },
    {
        key: 'cold',
        label: 'Cold season',
        months: [12, 1],
        group: 'Seasonal hazard',
        color: 'var(--go-ui-color-blue-20)',
    },
    {
        key: 'monsoon',
        label: 'Monsoon season',
        months: [6, 7, 8, 9],
        group: 'Seasonal hazard',
        color: 'var(--go-ui-color-blue-20)',
    },
];

// NOTE: periods that recur each year, grouped in bands; a period over the turn
// of the year (cold season) shows as two bars
export const MonthRange: Story = {
    name: 'Month range chart',
    args: Default.args,
    render: () => (
        <MonthRangeChart
            ariaLabel="Seasonal calendar"
            data={seasons}
            keySelector={(season) => season.key}
            labelSelector={(season) => season.label}
            monthsSelector={(season) => season.months}
            groupSelector={(season) => season.group}
            colorSelector={(season) => season.color}
        />
    ),
};
