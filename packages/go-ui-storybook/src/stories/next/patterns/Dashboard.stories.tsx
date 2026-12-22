import { useState } from 'react';
import {
    BarChart,
    Card,
    ColorPreview,
    DataDisplay,
    KeyFigureCard,
    Legend,
    Link,
    ListView,
    Section,
    SourceDisplay,
    TimeSeriesChart,
} from '@ifrc-go/ui/next';
import { getFormattedDateKey } from '@ifrc-go/ui/utils';
import type {
    Meta,
    StoryObj,
} from '@storybook/react';

import {
    getSourceCount,
    sectors,
    sourceTypes,
    years,
} from './data';

const meta = {
    title: 'Next/Patterns/Dashboard',
    parameters: {
        backgrounds: { default: 'Content' },
        docs: {
            description: {
                component: 'Key figures and charts about a topic: `KeyFigureCard`s in a grid, charts in `Card`s with their legend and source, and a selected point shown in a panel beside its chart. Recipes 5 and 8 in `packages/ui/src/next/RECIPES.md`; app model: `app/src/views/OperationalLearning/Stats/index.tsx`.',
            },
        },
    },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function DashboardExample(props: { pending?: boolean }) {
    const { pending = false } = props;
    const [activePointKey, setActivePointKey] = useState<string>();
    // NOTE: the latest year shows until another one is picked
    const latestYear = years[years.length - 1];
    const selectedPointKey = activePointKey
        ?? (latestYear ? getFormattedDateKey(latestYear) : undefined);
    const selectedYear = years.find((year) => getFormattedDateKey(year) === selectedPointKey);

    return (
        <Section pending={pending}>
            <ListView
                layout="grid"
                layoutOptions={{ numPreferredColumns: 4 }}
            >
                <KeyFigureCard
                    pending={pending}
                    value={765}
                    label="Operations included"
                />
                <KeyFigureCard
                    pending={pending}
                    value={763}
                    label="Sources used"
                />
                <KeyFigureCard
                    pending={pending}
                    value={12619}
                    label="Learning extracts"
                />
                <KeyFigureCard
                    pending={pending}
                    value={14}
                    label="Sectors covered"
                />
            </ListView>
            <ListView
                layout="grid"
                layoutOptions={{ numPreferredColumns: 2 }}
            >
                <Card
                    heading="Learning by sector"
                    footerActions={(
                        <SourceDisplay>
                            <Link
                                href="https://go.ifrc.org/"
                                external
                                variant="underline"
                            >
                                IFRC GO
                            </Link>
                        </SourceDisplay>
                    )}
                >
                    <BarChart
                        ariaLabel="Learning by sector"
                        data={sectors}
                        keySelector={(sector) => sector.key}
                        valueSelector={(sector) => sector.value}
                        labelSelector={(sector) => sector.label}
                    />
                </Card>
                <Card
                    heading="Learning by region"
                    footerActions={(
                        <SourceDisplay>
                            <Link
                                href="https://go.ifrc.org/"
                                external
                                variant="underline"
                            >
                                IFRC GO
                            </Link>
                        </SourceDisplay>
                    )}
                >
                    <BarChart
                        ariaLabel="Learning by region"
                        data={[
                            { key: 'africa', label: 'Africa', value: 4266 },
                            { key: 'asia', label: 'Asia Pacific', value: 4174 },
                            { key: 'americas', label: 'Americas', value: 2491 },
                            { key: 'mena', label: 'Middle East and North Africa', value: 1012 },
                            { key: 'europe', label: 'Europe', value: 676 },
                        ]}
                        keySelector={(region) => region.key}
                        valueSelector={(region) => region.value}
                        labelSelector={(region) => region.label}
                    />
                </Card>
            </ListView>
            <Card
                heading="Sources over time"
                footer={(
                    <Legend
                        layout="inline"
                        label="Type of source"
                        items={sourceTypes}
                        keySelector={(type) => type.key}
                        labelSelector={(type) => type.label}
                        colorSelector={(type) => type.color}
                    />
                )}
            >
                <ListView
                    layout="grid"
                    layoutOptions={{ sidebar: { position: 'end', size: 'md' } }}
                >
                    <TimeSeriesChart
                        ariaLabel="Sources over time"
                        timePoints={years}
                        dataKeys={sourceTypes.map((type) => type.key)}
                        valueSelector={getSourceCount}
                        colorSelector={(key) => sourceTypes.find((type) => type.key === key)?.color ?? 'gray'}
                        activePointKey={selectedPointKey}
                        onTimePointClick={setActivePointKey}
                        xAxisFormatter={(date) => String(date.getFullYear())}
                    />
                    {selectedYear && (
                        <Section
                            surface="contrast"
                            heading={selectedYear.getFullYear()}
                        >
                            {sourceTypes.map((type) => (
                                <DataDisplay
                                    key={type.key}
                                    icon={<ColorPreview value={type.color} />}
                                    label={type.label}
                                    valueType="number"
                                    value={getSourceCount(type.key, selectedYear)}
                                    variant="strong-value"
                                />
                            ))}
                        </Section>
                    )}
                </ListView>
            </Card>
        </Section>
    );
}

/**
 * Key figures, then charts side by side, then a time series whose selected year
 * shows its figures in a panel beside it (click a point to pick another year).
 * Every chart has an `ariaLabel`; a chart's source goes in `footerActions`.
 */
export const KeyFiguresAndCharts: Story = {
    render: () => <DashboardExample />,
};

/**
 * A reload (another filter): the charts stay in place, dimmed under the
 * section's loading message, and the key figures keep their size with a
 * spinner in place of the value. The first load has no data yet, so the
 * section also gets `empty` (see Loading, empty and errors).
 */
export const Reloading: Story = {
    render: () => <DashboardExample pending />,
};
