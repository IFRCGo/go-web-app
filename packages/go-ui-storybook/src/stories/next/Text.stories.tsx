import { InformationLineIcon } from '@ifrc-go/icons';
import {
    BooleanDisplay,
    DataDisplay,
    DataDisplayList,
    DateDisplay,
    DateRangeDisplay,
    Description,
    Heading,
    HtmlDisplay,
    KeyFigure,
    LastUpdated,
    Link,
    ListView,
    NumberDisplay,
    ReducedListDisplay,
    SourceDisplay,
    Text,
} from '@ifrc-go/ui/next';
import type {
    Meta,
    StoryObj,
} from '@storybook/react';

const meta = {
    title: 'Next/Components/Text and values',
    component: Text,
    tags: ['autodocs'],
    parameters: { backgrounds: { default: 'Content' } },
    args: { children: 'Funding coverage' },
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    name: 'Text',
};

export const Variants: Story = {
    name: 'Text variants',
    render: () => (
        <ListView layoutOptions={{ wrap: true }}>
            <Text>Default</Text>
            <Text variant="light">Light</Text>
            <Text variant="strong">Strong</Text>
            <Text variant="brand">Brand</Text>
            <Text
                status="negative"
                variant="strong"
            >
                Negative
            </Text>
        </ListView>
    ),
};

export const Headings: Story = {
    name: 'Headings',
    render: () => (
        <ListView layout="block">
            <Heading variant="display">Display</Heading>
            <Heading>Section heading (h2)</Heading>
            <Heading level={3}>Card heading (h3)</Heading>
            <Heading level={4}>Group heading (h4)</Heading>
            <Description variant="light">A light description under a heading.</Description>
        </ListView>
    ),
};

export const Values: Story = {
    name: 'Values',
    render: () => (
        <ListView layoutOptions={{ wrap: true }}>
            <NumberDisplay
                value={1234567}
                format="compact"
            />
            <NumberDisplay
                value={64.27}
                format="percent"
            />
            <NumberDisplay value={null} />
            <DateDisplay value="2026-11-28" />
            <DateRangeDisplay
                startDate="2026-01-01"
                endDate="2026-03-31"
            />
            <BooleanDisplay value />
            <HtmlDisplay value="<p>Rich <strong>text</strong> with a <a href='mailto:a@b.org'>link</a>.</p>" />
            <ReducedListDisplay
                data={['Nepal', 'India', 'Bangladesh', 'Bhutan', 'Sri Lanka']}
                keySelector={(country) => country}
                labelSelector={(country) => country}
                heading="Countries"
            />
        </ListView>
    ),
};

export const Facts: Story = {
    name: 'Data display',
    render: () => (
        <ListView layout="block">
            <DataDisplayList
                layout="grid"
                layoutOptions={{ numPreferredColumns: 3 }}
            >
                <DataDisplay
                    label="Appeal code"
                    value="MDRNP015"
                />
                <DataDisplay
                    label="Budget"
                    valueType="number"
                    value={250000}
                    info="Requested amount in CHF."
                />
                <DataDisplay
                    label="End date"
                    valueType="date"
                    value={null}
                />
            </DataDisplayList>
            <DataDisplay
                label="Description"
                valueType="text"
                value="Floods in the Terai region."
                layout="block"
            />
            <DataDisplay
                label="People targeted"
                valueType="number"
                value={12000}
                withDiffView
                prevValue={9000}
            />
            <KeyFigure
                value={1240000}
                format="compact"
                label="People affected"
            />
        </ListView>
    ),
};

// NOTE: a note leads with a legible icon, a size larger than its text, and its
// lines wrap beside it; a source line credits the data, muting its links
export const NotesAndCredits: Story = {
    name: 'Notes, sources and last updated',
    render: () => (
        <ListView layout="block">
            <Description
                variant="light"
                textSize="sm"
                icon={<InformationLineIcon />}
            >
                These summaries were generated with AI from 65 prioritised extracts. An initial
                assessment of their quality found around 78% relevance and consistency.
            </Description>
            <SourceDisplay>
                <Link
                    href="https://data.worldbank.org/"
                    external
                    variant="underline"
                >
                    The World Bank
                </Link>
            </SourceDisplay>
            <SourceDisplay withMultipleSources>
                <Link
                    href="https://data.worldbank.org/"
                    external
                    variant="underline"
                >
                    The World Bank
                </Link>
                {', '}
                <Link
                    href="https://data.unicef.org/"
                    external
                    variant="underline"
                >
                    UNICEF
                </Link>
            </SourceDisplay>
            <LastUpdated date="2026-11-28" />
        </ListView>
    ),
};
