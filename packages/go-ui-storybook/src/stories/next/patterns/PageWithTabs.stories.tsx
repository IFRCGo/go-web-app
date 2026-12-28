import {
    AppealsIcon,
    FundingIcon,
    InformationLineIcon,
    TargetedPopulationIcon,
} from '@ifrc-go/icons';
import {
    BarChart,
    DataDisplay,
    DataDisplayList,
    Description,
    KeyFigureCard,
    Link,
    ListView,
    NavigationTab,
    NavigationTabList,
    Page,
    Section,
    SourceDisplay,
    TabPage,
} from '@ifrc-go/ui/next';
import type {
    Meta,
    StoryObj,
} from '@storybook/react';

import { sectors } from './data';

const meta = {
    title: 'Next/Patterns/Page with tabs',
    parameters: {
        layout: 'fullscreen',
        docs: {
            description: {
                component: 'A routed page with its header, key figures and its own tabs; each tab is a `TabPage` of sections. Recipes 1 and 2 in `packages/ui/src/next/RECIPES.md`; in the app, `Page` and `NavigationTab` come from `#components/next/*` and take route keys.',
            },
        },
    },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A country page: the header carries the key figures (`info`) and the page's
 * tabs (`navigation`); the current tab is a `TabPage` whose own link goes
 * under the tab row, at its end. App model: `app/src/views/Country/index.tsx`.
 */
export const CountryPage: Story = {
    render: () => (
        <Page
            overline="Country"
            heading="Nepal"
            description="Nepal Red Cross Society, Asia Pacific region."
            lastUpdated="2026-11-28"
            info={(
                <ListView
                    layout="grid"
                    layoutOptions={{ numPreferredColumns: 3 }}
                >
                    <KeyFigureCard
                        icon={<TargetedPopulationIcon />}
                        value={30547580}
                        format="compact"
                        label="Population"
                    />
                    <KeyFigureCard
                        icon={<AppealsIcon />}
                        value={4}
                        label="Active Emergency Appeals"
                    />
                    <KeyFigureCard
                        icon={<FundingIcon />}
                        value={12400000}
                        format="compact"
                        label="Funding requirements (CHF)"
                        progress={{ value: 66, heading: 'Funding coverage' }}
                    />
                </ListView>
            )}
            navigation={(
                <NavigationTabList ariaLabel="Country sections">
                    <NavigationTab
                        href="/profile/"
                        active
                    >
                        Profile
                    </NavigationTab>
                    <NavigationTab href="/operations/">Ongoing activities</NavigationTab>
                    <NavigationTab href="/ns-overview/">National Society</NavigationTab>
                </NavigationTabList>
            )}
        >
            <TabPage
                actions={(
                    <Link
                        href="https://go-wiki.ifrc.org/"
                        external
                    >
                        Wiki
                    </Link>
                )}
            >
                <Section heading="Key indicators">
                    <DataDisplayList
                        layout="grid"
                        layoutOptions={{ numPreferredColumns: 3 }}
                    >
                        <DataDisplay
                            label="Population"
                            valueType="number"
                            value={30547580}
                        />
                        <DataDisplay
                            label="Urban population"
                            valueType="number"
                            value={21.5}
                            formatOptions={{ suffix: '%' }}
                        />
                        <DataDisplay
                            label="Life expectancy"
                            valueType="number"
                            value={70.5}
                        />
                    </DataDisplayList>
                </Section>
                <Section
                    heading="Learning by sector"
                    footerActions={(
                        <SourceDisplay>
                            <Link
                                href="https://data.worldbank.org/"
                                external
                                variant="underline"
                            >
                                The World Bank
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
                </Section>
                <Section surface="contrast">
                    <Description
                        variant="light"
                        textSize="sm"
                        icon={<InformationLineIcon />}
                    >
                        Figures come from the National Society and partners, and are updated
                        each quarter.
                    </Description>
                </Section>
            </TabPage>
        </Page>
    ),
};

/**
 * A tab with its own tabs: the `TabPage` takes a `navigation` of pill tabs, and
 * the sub-tab's content follows. App model: `app/src/views/SurgeOverview/index.tsx`.
 */
export const TabsInsideATab: Story = {
    render: () => (
        <Page
            heading="Surge"
            navigation={(
                <NavigationTabList ariaLabel="Surge sections">
                    <NavigationTab href="/deployments/">Active surge deployments</NavigationTab>
                    <NavigationTab
                        href="/overview/"
                        active
                    >
                        Surge overview
                    </NavigationTab>
                </NavigationTabList>
            )}
        >
            <TabPage
                navigation={(
                    <NavigationTabList
                        ariaLabel="Surge overview sections"
                        variant="pill"
                    >
                        <NavigationTab
                            href="/personnel/"
                            active
                        >
                            Rapid Response Personnel
                        </NavigationTab>
                        <NavigationTab href="/eru/">Emergency Response Unit</NavigationTab>
                    </NavigationTabList>
                )}
            >
                <Section heading="Deployments over the last year">
                    <Description>The sub-tab&apos;s sections.</Description>
                </Section>
            </TabPage>
        </Page>
    ),
};

/**
 * A page shown inside a tab, with its own title and a link back to its parent:
 * Sections under it get the next heading level. App model: the surge catalogue
 * pages, such as `app/src/views/SurgeCatalogueBasecampEruLarge/index.tsx`.
 */
export const PageInsideATab: Story = {
    render: () => (
        <Page
            heading="Surge"
            navigation={(
                <NavigationTabList ariaLabel="Surge sections">
                    <NavigationTab href="/overview/">Surge overview</NavigationTab>
                    <NavigationTab
                        href="/catalogue/"
                        active
                    >
                        Catalogue of surge services
                    </NavigationTab>
                </NavigationTabList>
            )}
        >
            <TabPage
                heading="ERU Basecamp: Large"
                description="Accommodation for up to 60 to 100 people."
                backLink={{ href: '/surge/catalogue/basecamp/', label: 'Basecamp' }}
            >
                <Section heading="Capacity">
                    <Description>Tents, kitchens and sanitation for the team.</Description>
                </Section>
            </TabPage>
        </Page>
    ),
};
