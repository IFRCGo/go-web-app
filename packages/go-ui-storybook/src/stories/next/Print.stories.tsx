import {
    PrintCell,
    PrintDataDisplay,
    PrintDescription,
    type PrintDiffSegment,
    PrintDiffText,
    PrintGrid,
    PrintHeading,
    PrintLink,
    PrintPage,
    PrintSection,
    PrintSignature,
    PrintTableOfContents,
} from '@ifrc-go/ui/next/print';
import type {
    Meta,
    StoryObj,
} from '@storybook/react';

const meta = {
    title: 'Next/Print',
    component: PrintPage,
    tags: ['autodocs'],
    args: {
        heading: 'DREF Operation',
        description: 'Nepal: Monsoon Floods 2026',
        readyMarkerId: 'pdf-preview-ready',
        ready: true,
    },
} satisfies Meta<typeof PrintPage>;

export default meta;
type Story = StoryObj<typeof meta>;

const logo = (
    <svg
        viewBox="0 0 10 10"
        role="img"
        aria-label="Logo"
    >
        <rect
            width="10"
            height="10"
            fill="#f5333f"
        />
    </svg>
);

export const ExportPage: Story = {
    args: {
        logo,
        children: (
            <>
                <PrintSection breakAfter>
                    <PrintGrid
                        columns={4}
                        spacing="sm"
                    >
                        <PrintDataDisplay
                            label="Appeal"
                            value="MDRNP015"
                            layout="block"
                            variant="strong-value"
                        />
                        <PrintDataDisplay
                            label="Hazard"
                            value="Flood"
                            layout="block"
                            variant="strong-value"
                        />
                        <PrintDataDisplay
                            label="Country"
                            value="Nepal"
                            layout="block"
                            variant="strong-value"
                        />
                        <PrintDataDisplay
                            label="Crisis Category"
                            value="Orange"
                            layout="block"
                            variant="strong-value"
                            severity="orange"
                        />
                        <PrintDataDisplay
                            label="DREF Allocation"
                            valueType="number"
                            value={250000}
                            formatOptions={{ prefix: 'CHF ' }}
                            layout="block"
                            variant="strong-value"
                            span={2}
                        />
                        <PrintDataDisplay
                            label="Operation Start Date"
                            valueType="date"
                            value="2026-07-01"
                            layout="block"
                            variant="strong-value"
                        />
                        <PrintCell />
                    </PrintGrid>
                </PrintSection>
                <PrintSection heading="Description of the Event">
                    <PrintSection heading="What happened, where and when?">
                        <PrintDescription value={'Heavy monsoon rains since 28 June caused floods in the Terai.\nRivers crossed their danger levels in six districts.'} />
                    </PrintSection>
                    <PrintSection>
                        <PrintLink href="https://example.org/situation-report.pdf">
                            Supporting Documentation
                        </PrintLink>
                    </PrintSection>
                </PrintSection>
                <PrintSection heading="Total Targeted Population">
                    <PrintGrid columns={[2, 1, 2, 1]}>
                        <PrintDataDisplay
                            label="Women"
                            valueType="number"
                            value={4200}
                            layout="cells"
                            variant="strong-value"
                        />
                        <PrintDataDisplay
                            label="Rural"
                            valueType="number"
                            value={80}
                            formatOptions={{ suffix: '%' }}
                            layout="cells"
                            variant="strong-value"
                        />
                        <PrintDataDisplay
                            label="Men"
                            valueType="number"
                            value={3900}
                            layout="cells"
                            variant="strong-value"
                        />
                        <PrintDataDisplay
                            label="Urban"
                            valueType="number"
                            value={20}
                            formatOptions={{ suffix: '%' }}
                            layout="cells"
                            variant="strong-value"
                        />
                        <PrintDataDisplay
                            label="Total targeted population"
                            valueType="number"
                            value={8100}
                            layout="cells"
                            span={4}
                            variant="brand-value"
                        />
                    </PrintGrid>
                </PrintSection>
                <PrintSection heading="Risk and Security Considerations">
                    <PrintGrid columns={2}>
                        <PrintCell
                            span={2}
                            variant="strong"
                            spacing={{ block: 'sm', inline: 'xs' }}
                        >
                            Potential risks and their mitigation
                        </PrintCell>
                        <PrintCell variant="heading">Risk</PrintCell>
                        <PrintCell variant="heading">Mitigation action</PrintCell>
                        <PrintDescription value="Roads cut off by landslides" />
                        <PrintDescription value="Pre-position stock in district warehouses" />
                    </PrintGrid>
                </PrintSection>
                <PrintSection
                    heading="Signed on behalf of"
                    breakBefore
                >
                    <PrintGrid
                        columns={2}
                        variant="plain"
                        spacing="xl"
                    >
                        <PrintCell
                            variant="strong"
                            textAlign="center"
                        >
                            National Society
                        </PrintCell>
                        <PrintCell
                            variant="strong"
                            textAlign="center"
                        >
                            IFRC
                        </PrintCell>
                        <PrintSignature label="Signature" />
                        <PrintSignature label="Signature" />
                    </PrintGrid>
                </PrintSection>
            </>
        ),
    },
};

const sectorIcon = (
    <svg
        viewBox="0 0 10 10"
        role="img"
        aria-label="Shelter"
    >
        <circle
            cx="5"
            cy="5"
            r="5"
            fill="#f5333f"
        />
    </svg>
);

export const DenseTables: Story = {
    args: {
        logo,
        heading: 'DREF Final Report',
        children: (
            <>
                <PrintSection
                    heading="Activities by sector"
                    headingLevel={3}
                >
                    <PrintGrid
                        columns={[4, 4, 11, 3]}
                        withGapAbove
                    >
                        <PrintCell />
                        <PrintCell textSize="xs">Sector</PrintCell>
                        <PrintCell textSize="xs">Activities</PrintCell>
                        <PrintCell textSize="xs">Budget</PrintCell>
                        <PrintCell
                            icon={sectorIcon}
                            textSize="sm"
                        >
                            Early Actions
                        </PrintCell>
                        <PrintDataDisplay value="Shelter" />
                        <PrintCell textSize="xs">Distribute shelter toolkits</PrintCell>
                        <PrintDataDisplay
                            valueType="number"
                            value={42000}
                            formatOptions={{ prefix: 'CHF ' }}
                        />
                        <PrintCell withoutGapAbove />
                        <PrintDataDisplay value="WASH" />
                        <PrintCell textSize="xs">Distribute water purification tablets</PrintCell>
                        <PrintCell withoutGapAbove />
                    </PrintGrid>
                </PrintSection>
                <PrintSection heading="Implementation">
                    <PrintHeading
                        icon={sectorIcon}
                        spacing="xs"
                    >
                        Shelter Housing And Settlements
                    </PrintHeading>
                    <PrintSection
                        heading="Indicators"
                        headingLevel={5}
                    >
                        <PrintGrid
                            columns={[5, 2, 2]}
                            variant="dark-cells"
                            withThinGap
                        >
                            <PrintCell
                                variant="heading"
                                spacing="xs"
                            >
                                Title
                            </PrintCell>
                            <PrintCell
                                variant="heading"
                                spacing="xs"
                            >
                                Target
                            </PrintCell>
                            <PrintCell
                                variant="heading"
                                spacing="xs"
                            >
                                Actual
                            </PrintCell>
                            <PrintDataDisplay
                                label="Households reached"
                                valueType="number"
                                value={2400}
                                layout="cells"
                            />
                            <PrintDataDisplay
                                valueType="number"
                                value={1800}
                            />
                        </PrintGrid>
                    </PrintSection>
                    <PrintSection>
                        <PrintGrid columns={2}>
                            <PrintCell spacing="2xs">Risk</PrintCell>
                            <PrintCell spacing="2xs">Mitigation action</PrintCell>
                            <PrintDescription
                                value="Roads cut off by landslides"
                                spacing="2xs"
                            />
                            <PrintDescription
                                value="Pre-position stock in district warehouses"
                                spacing="2xs"
                            />
                        </PrintGrid>
                    </PrintSection>
                </PrintSection>
            </>
        ),
    },
};

export const ChangeHighlighting: Story = {
    args: {
        heading: 'EAP Summary',
        description: 'Changes since the previous version',
        children: (
            <PrintSection>
                <PrintGrid columns={[1, 2]}>
                    <PrintDataDisplay
                        label="People targeted"
                        valueType="number"
                        value={12000}
                        layout="cells"
                        withDiffView
                        prevValue={9000}
                    />
                    <PrintDataDisplay
                        label="Lead time"
                        valueType="text"
                        value="7 days"
                        layout="cells"
                        withDiffView
                        prevValue={undefined}
                    />
                    <PrintDataDisplay
                        label="Trigger"
                        valueType="text"
                        value=""
                        layout="cells"
                        withDiffView
                        prevValue="River level above 6 m"
                    />
                </PrintGrid>
            </PrintSection>
        ),
    },
};

// NOTE: the app computes segments with diff-match-patch; a story writes them out
const objectiveDiff: PrintDiffSegment[] = [
    { type: 'same', text: 'Reduce flood losses in the Koshi' },
    { type: 'added', text: ' and Narayani' },
    { type: 'same', text: ' basins by acting ' },
    { type: 'removed', text: 'early' },
    { type: 'added', text: 'three days before the peak' },
    { type: 'same', text: '.' },
];

const actionDiff: PrintDiffSegment[] = [
    { type: 'same', text: 'Early warning dissemination' },
    { type: 'added', text: ' through SMS and radio' },
];

export const CompactCellsAndWordLevelChanges: Story = {
    args: {
        logo,
        heading: 'Full Early Action Protocol',
        description: 'Nepal | Flood',
        children: (
            <>
                <PrintSection
                    heading="Summary"
                    headingLevel={3}
                    breakAfter
                >
                    <PrintGrid
                        columns={[3, 7]}
                        spacing="2xs"
                        withSpacingOpticalCorrection
                    >
                        <PrintDataDisplay
                            label="Hazard"
                            value="Flood"
                            layout="cells"
                            withLabelColon
                            variant="strong-label"
                        />
                        <PrintDataDisplay
                            label="Objective"
                            value={<PrintDescription segments={objectiveDiff} />}
                            layout="cells"
                            withLabelColon
                            variant="strong-label"
                        />
                        <PrintDataDisplay
                            label="Early actions"
                            value={(
                                <ol>
                                    <li><PrintDiffText segments={actionDiff} /></li>
                                </ol>
                            )}
                            layout="cells"
                            withLabelColon
                            variant="strong-label"
                        />
                    </PrintGrid>
                </PrintSection>
                <PrintSection breakAfter>
                    <PrintTableOfContents />
                </PrintSection>
                <PrintSection heading="Trigger Model">
                    <PrintSection heading="Trigger Statement">
                        <PrintDescription segments={objectiveDiff} />
                    </PrintSection>
                    <PrintSection heading="Sources of Forecast">
                        <PrintGrid
                            columns={2}
                            spacing="2xs"
                            gap={{ block: 'xs', inline: '2xs' }}
                            withSpacingOpticalCorrection
                        >
                            <PrintDataDisplay
                                label="Name"
                                value="GloFAS"
                                variant="strong-label"
                            />
                            <PrintDataDisplay
                                label="Link"
                                value="https://www.globalfloods.eu"
                                variant="strong-label"
                            />
                        </PrintGrid>
                    </PrintSection>
                </PrintSection>
                <PrintSection heading="Planned Operations">
                    <PrintSection heading="Shelter">
                        <PrintSection heading="Indicators">
                            <PrintGrid
                                columns={[2, 1]}
                                spacing="2xs"
                                withSpacingOpticalCorrection
                            >
                                <PrintCell variant="plain">Title</PrintCell>
                                <PrintCell variant="plain">Target</PrintCell>
                                <PrintDataDisplay
                                    label={<PrintDiffText segments={actionDiff} />}
                                    valueType="number"
                                    value={3000}
                                    layout="cells"
                                    withDiffView
                                    prevValue={2500}
                                />
                            </PrintGrid>
                        </PrintSection>
                    </PrintSection>
                </PrintSection>
            </>
        ),
    },
};
