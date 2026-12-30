import { useState } from 'react';
import {
    DataDisplay,
    DrillDownItem,
    DrillDownList,
    FactGroup,
    ListItem,
    ListView,
    ProgressBar,
    Section,
    Tag,
    Text,
} from '@ifrc-go/ui/next';
import type {
    Meta,
    StoryObj,
} from '@storybook/react';

const meta = {
    title: 'Next/Components/Lists',
    component: ListItem,
    tags: ['autodocs'],
    parameters: { backgrounds: { default: 'Content' } },
    args: {
        heading: 'Nepal Floods 2026',
        actions: <Tag
            label="Active"
            status="positive"
        />,
        children: <Text>Monsoon floods displaced families in six districts of the Terai.</Text>,
        footer: '05-01-2026 to 05-04-2026',
        details: (
            <ListView
                layout="block"
                spacing="sm"
            >
                <DataDisplay
                    label="People targeted"
                    valueType="number"
                    value={12000}
                />
                <DataDisplay
                    label="Budget"
                    valueType="number"
                    value={250000}
                />
            </ListView>
        ),
    },
} satisfies Meta<typeof ListItem>;

export default meta;
type Story = StoryObj<typeof meta>;

// NOTE: its details open under the More toggle at its end
export const Default: Story = {
    name: 'List item',
};

// NOTE: records inside a panel or a card, flat and apart by separators
export const Records: Story = {
    name: 'List items in a list',
    render: () => (
        <Section heading="Field reports">
            <ListView
                layout="block"
                layoutOptions={{ withSeparators: true }}
            >
                <ListItem
                    heading="Nepal - Floods"
                    actions={<Tag label="Event" />}
                    footer="Reported on 06-01-2026"
                >
                    <Text>Rapid assessment of the first week of the response.</Text>
                </ListItem>
                <ListItem
                    heading="Bangladesh - Cyclone"
                    actions={<Tag label="Early warning" />}
                    footer="Reported on 02-01-2026"
                >
                    <Text>Pre-positioning of relief items ahead of landfall.</Text>
                </ListItem>
            </ListView>
        </Section>
    ),
};

// NOTE: the facts about one part of a record, such as one activity of a project
export const Facts: Story = {
    name: 'Fact group',
    render: () => (
        <ListView
            layout="grid"
            layoutOptions={{ numPreferredColumns: 2 }}
        >
            <FactGroup heading="Health">
                <DataDisplay
                    label="People reached"
                    valueType="number"
                    value={4200}
                    variant="strong-value"
                    withValueFirst
                />
                <Text variant="light">Mobile clinics in the three most affected districts.</Text>
            </FactGroup>
            <FactGroup heading="Shelter">
                <DataDisplay
                    label="Households reached"
                    valueType="number"
                    value={860}
                    variant="strong-value"
                    withValueFirst
                />
                <Text variant="light">Tarpaulins and shelter kits.</Text>
            </FactGroup>
        </ListView>
    ),
};

interface Event {
    id: number;
    name: string;
    hazard: string;
    people: number;
}

const events: Event[] = [
    {
        id: 1,
        name: 'Cyclone Remal',
        hazard: 'Cyclone',
        people: 820000,
    },
    {
        id: 2,
        name: 'Flooding in the Terai region of southern Nepal',
        hazard: 'Flood',
        people: 410000,
    },
    {
        id: 3,
        name: 'Earthquake in western Afghanistan',
        hazard: 'Earthquake',
        people: 120000,
    },
];

const totalPeopleExposed = events.reduce((total, event) => total + event.people, 0);

// NOTE: an open item takes the place of the list; its back button brings the list back
function DrillDownExample() {
    const [openEventId, setOpenEventId] = useState<number>();
    const openEvent = events.find((event) => event.id === openEventId);

    return (
        <Section
            heading="Imminent events"
            description="Each event's share of all people exposed"
        >
            <DrillDownList>
                {(openEvent ? [openEvent] : events).map((event) => (
                    <DrillDownItem
                        key={event.id}
                        name={event.id}
                        heading={event.name}
                        headingSuffix={event.hazard}
                        summary={(
                            <ProgressBar
                                value={event.people}
                                totalValue={totalPeopleExposed}
                                withPercentage
                            />
                        )}
                        open={event.id === openEventId}
                        onOpen={setOpenEventId}
                        onBack={() => setOpenEventId(undefined)}
                    >
                        <DataDisplay
                            label="People exposed"
                            valueType="number"
                            value={event.people}
                        />
                    </DrillDownItem>
                ))}
            </DrillDownList>
        </Section>
    );
}

export const DrillDown: Story = {
    name: 'Drill-down list',
    render: () => <DrillDownExample />,
};
