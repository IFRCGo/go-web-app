import { Outlet } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Description,
    ListView,
    NavigationTabList,
    Section,
} from '@ifrc-go/ui/next';
import { resolveToComponent } from '@ifrc-go/ui/utils';

import Link from '#components/next/Link';
import NavigationTab from '#components/next/NavigationTab';
import Page from '#components/next/Page';
import WikiLink from '#components/next/WikiLink';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    return (
        <Page
            title={strings.preparednessTitle}
            heading={strings.preparednessHeading}
            description={strings.preparednessDescription}
            intro={(
                <Section
                    heading={strings.preparednessApproachSection}
                    actions={(
                        <ListView>
                            <Link
                                href="mailto:PER.Team@ifrc.org"
                                external
                                variant="primary"
                            >
                                {strings.contactPerTeam}
                            </Link>
                            <WikiLink pathName="user_guide/Preparedness" />
                        </ListView>
                    )}
                >
                    <Description textSize="lg">
                        {resolveToComponent(
                            strings.perApproachDescription,
                            {
                                link: (
                                    <Link
                                        href="https://www.ifrc.org/our-work/disasters-climate-and-crises/disaster-preparedness"
                                        external
                                    >
                                        {strings.approachDescriptionLinkLabel}
                                    </Link>
                                ),
                            },
                        )}
                    </Description>
                </Section>
            )}
            navigation={(
                <NavigationTabList ariaLabel={strings.preparednessNavigationLabel}>
                    <NavigationTab to="preparednessGlobalSummary">
                        {strings.globalSummary}
                    </NavigationTab>
                    <NavigationTab to="preparednessGlobalPerformance">
                        {strings.globalPerformance}
                    </NavigationTab>
                    <NavigationTab to="preparednessGlobalCatalogue">
                        {strings.catalogueOfResources}
                    </NavigationTab>
                </NavigationTabList>
            )}
        >
            <Outlet />
        </Page>
    );
}

Component.displayName = 'Preparedness';
