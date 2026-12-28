import { useState } from 'react';
import { MapIcon } from '@ifrc-go/icons';
import {
    Card,
    DataDisplay,
    DataDisplayList,
    DrillDownItem,
    DrillDownList,
    Legend,
    ListView,
    Message,
    Section,
} from '@ifrc-go/ui/next';
import type {
    Meta,
    StoryObj,
} from '@storybook/react';

import { events } from './data';

const meta = {
    title: 'Next/Patterns/Map with a panel',
    parameters: {
        backgrounds: { default: 'Content' },
        docs: {
            description: {
                component: 'A map with a panel beside it that lists what the map shows; an item opens into its details in place of the list. Maps stay in the app (`GlobalMap` with `GoMapContainer`), so the story marks where the map goes. Recipes 9 and 10 in `packages/ui/src/next/RECIPES.md`; app models: `app/src/components/domain/RiskImminentEventMap/index.tsx` and `app/src/views/OperationalLearning/Stats/index.tsx`.',
            },
        },
    },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const groups = [
    { key: 'low', label: '1–100K', color: 'var(--go-ui-color-blue-40)' },
    { key: 'medium', label: '100K–500K', color: 'var(--go-ui-color-blue-70)' },
    { key: 'high', label: '500K+', color: 'var(--go-ui-color-blue-90)' },
];

function MapPlaceholder() {
    return (
        <Card
            footer={(
                <Legend
                    layout="inline"
                    label="People exposed"
                    items={groups}
                    keySelector={(group) => group.key}
                    labelSelector={(group) => group.label}
                    colorSelector={(group) => group.color}
                />
            )}
        >
            {/* NOTE: a stand-in as tall as a small map, in the map's land colour */}
            <div
                style={{
                    display: 'grid',
                    placeItems: 'center',
                    backgroundColor: 'var(--go-ui-color-background)',
                    height: 'var(--go-ui-height-map-sm)',
                }}
            >
                <Message
                    icon={<MapIcon />}
                    heading="The map"
                    description="In the app: GlobalMap with GoMapContainer (size sm), shaded by fixed groups"
                />
            </div>
        </Card>
    );
}

function MapWithPanelExample() {
    const [openEventId, setOpenEventId] = useState<number>();
    const openEvent = events.find((event) => event.id === openEventId);

    return (
        <ListView
            layout="grid"
            layoutOptions={{ sidebar: { position: 'end', size: 'lg', withMatchedHeight: true } }}
        >
            <MapPlaceholder />
            <Section heading="Imminent events">
                <DrillDownList>
                    {/* NOTE: an open event takes the panel; going back shows the list */}
                    {(openEvent ? [openEvent] : events).map((event) => (
                        <DrillDownItem
                            key={event.id}
                            name={event.id}
                            heading={event.name}
                            headingSuffix={event.hazard}
                            description={(
                                <ListView
                                    spacing="sm"
                                    layoutOptions={{ wrap: true }}
                                >
                                    <DataDisplay
                                        label="People exposed"
                                        valueType="number"
                                        format="compact"
                                        value={event.people}
                                        textSize="sm"
                                    />
                                    <DataDisplay
                                        label="Countries"
                                        value={event.countries}
                                        textSize="sm"
                                    />
                                </ListView>
                            )}
                            open={event.id === openEventId}
                            onOpen={setOpenEventId}
                            onBack={() => setOpenEventId(undefined)}
                        >
                            <DataDisplayList>
                                <DataDisplay
                                    label="Source"
                                    value="GDACS"
                                />
                                <DataDisplay
                                    label="Forecast date"
                                    valueType="date"
                                    value="2026-08-02"
                                />
                            </DataDisplayList>
                        </DrillDownItem>
                    ))}
                </DrillDownList>
            </Section>
        </ListView>
    );
}

/**
 * The panel is a sidebar of a grid `ListView`, as tall as the map
 * (`withMatchedHeight`); its events are `DrillDownItem`s that open in place
 * (click one, then go back), with their facts under the name. The map's legend
 * sits on one line under it.
 */
export const EventsBesideAMap: Story = {
    render: () => <MapWithPanelExample />,
};
