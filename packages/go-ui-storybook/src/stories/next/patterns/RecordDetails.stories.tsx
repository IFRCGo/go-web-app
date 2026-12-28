import { InformationLineIcon } from '@ifrc-go/icons';
import {
    Button,
    Card,
    DataDisplay,
    DataDisplayList,
    Description,
    Dialog,
    ExpandableSection,
    FactGroup,
    Link,
    ListItem,
    ListView,
    NavigationTab,
    NavigationTabList,
    Page,
    Section,
    TabPage,
    Tag,
    useDialogState,
} from '@ifrc-go/ui/next';
import type {
    Meta,
    StoryObj,
} from '@storybook/react';
import { fn } from '@storybook/test';

const meta = {
    title: 'Next/Patterns/Record details',
    parameters: {
        layout: 'fullscreen',
        docs: {
            description: {
                component: 'The page of one record, such as an emergency: its facts, the facts of its parts, its documents and what opens on demand. Recipes 6, 7, 13 and 14 in `packages/ui/src/next/RECIPES.md`; app models: `app/src/views/EmergencyOverview/index.tsx` and `app/src/views/FieldReportDetails/index.tsx`.',
            },
        },
    },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const documents = [
    { id: 1, name: 'DREF Application', date: '02-08-2026' },
    { id: 2, name: 'Operational Update 1', date: '20-08-2026' },
];

function ReadinessCard() {
    const dialog = useDialogState();
    return (
        <Card
            heading="Logistics ERU"
            withSeparatedFooter
            footerActions={(
                <Button
                    name={undefined}
                    variant="tertiary"
                    onClick={dialog.open}
                >
                    See readiness
                </Button>
            )}
        >
            <DataDisplay
                label="National Society"
                value="Swiss Red Cross"
                variant="strong-value"
            />
            {dialog.isOpen && (
                <Dialog
                    heading="Logistics ERU"
                    description="Readiness by National Society"
                    onClose={dialog.close}
                >
                    <DataDisplayList>
                        <DataDisplay
                            label="Equipment"
                            value="Ready"
                        />
                        <DataDisplay
                            label="People"
                            value="Partly ready"
                        />
                    </DataDisplayList>
                </Dialog>
            )}
        </Card>
    );
}

/**
 * An emergency: the header names it and links back; its facts are a
 * `DataDisplayList`; the facts of each sector are `FactGroup`s; its documents
 * are `ListItem`s apart by separators; a card opens a `Dialog`; an AI note is a
 * `Description` with an icon on the contrast surface; answers open on demand
 * in `ExpandableSection`s.
 */
export const Emergency: Story = {
    render: () => (
        <Page
            overline="Emergency"
            heading="Nepal Floods 2026"
            description="Monsoon floods across the Terai region."
            backLink={{ href: '/emergencies/', label: 'All emergencies' }}
            lastUpdated="2026-08-20"
            actions={(
                <Button
                    name="follow"
                    onClick={fn()}
                >
                    Follow
                </Button>
            )}
            navigation={(
                <NavigationTabList ariaLabel="Emergency sections">
                    <NavigationTab
                        href="/details/"
                        active
                    >
                        Details
                    </NavigationTab>
                    <NavigationTab href="/reports/">Reports</NavigationTab>
                    <NavigationTab href="/activities/">Activities</NavigationTab>
                </NavigationTabList>
            )}
        >
            <TabPage>
                <Section heading="Key facts">
                    <DataDisplayList
                        layout="grid"
                        layoutOptions={{ numPreferredColumns: 3 }}
                    >
                        <DataDisplay
                            label="Appeal code"
                            value="MDRNP015"
                        />
                        <DataDisplay
                            label="Disaster type"
                            value="Flood"
                        />
                        <DataDisplay
                            label="Start date"
                            valueType="date"
                            value="2026-08-02"
                        />
                        <DataDisplay
                            label="People targeted"
                            valueType="number"
                            value={75000}
                        />
                        <DataDisplay
                            label="Funding requirements"
                            valueType="number"
                            value={500000}
                            formatOptions={{ suffix: ' CHF' }}
                        />
                        <DataDisplay
                            label="End date"
                            valueType="date"
                            value={null}
                        />
                    </DataDisplayList>
                </Section>
                <Section
                    heading="Response by sector"
                    layout="grid"
                    layoutOptions={{ numPreferredColumns: 3 }}
                >
                    <FactGroup heading="Health">
                        <DataDisplay
                            label="People reached"
                            valueType="number"
                            value={4200}
                            variant="strong-value"
                            withValueFirst
                        />
                        <Description variant="light">Mobile clinics in three districts.</Description>
                    </FactGroup>
                    <FactGroup heading="Shelter">
                        <DataDisplay
                            label="Households reached"
                            valueType="number"
                            value={860}
                            variant="strong-value"
                            withValueFirst
                        />
                        <Description variant="light">Tarpaulins and shelter kits.</Description>
                    </FactGroup>
                    <FactGroup heading="WASH">
                        <DataDisplay
                            label="People reached"
                            valueType="number"
                            value={12500}
                            variant="strong-value"
                            withValueFirst
                        />
                        <Description variant="light">Water purification tablets.</Description>
                    </FactGroup>
                </Section>
                <ListView
                    layout="grid"
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <Section heading="Documents">
                        <ListView
                            layout="block"
                            layoutOptions={{ withSeparators: true }}
                        >
                            {documents.map((document) => (
                                <ListItem
                                    key={document.id}
                                    heading={document.name}
                                    actions={<Tag label="PDF" />}
                                    footer={document.date}
                                >
                                    <Link
                                        href={`/documents/${document.id}.pdf`}
                                        external
                                        variant="underline"
                                    >
                                        Download
                                    </Link>
                                </ListItem>
                            ))}
                        </ListView>
                    </Section>
                    <Section
                        heading="Surge"
                        layout="grid"
                    >
                        <ReadinessCard />
                    </Section>
                </ListView>
                <Section heading="Lessons learned">
                    <Description>
                        Early cash transfers reached families before the second flood peak.
                    </Description>
                    <Section surface="contrast">
                        <Description
                            variant="light"
                            textSize="sm"
                            icon={<InformationLineIcon />}
                        >
                            This summary was generated with AI from the operation&apos;s documents.
                        </Description>
                    </Section>
                </Section>
                <Section heading="Questions">
                    <ExpandableSection
                        heading="Who can apply for a DREF?"
                        name="faq"
                        initiallyExpanded
                    >
                        National Societies, through the IFRC.
                    </ExpandableSection>
                    <ExpandableSection
                        heading="How long does an operation last?"
                        name="faq"
                    >
                        Up to six months, extended when needed.
                    </ExpandableSection>
                </Section>
            </TabPage>
        </Page>
    ),
};
