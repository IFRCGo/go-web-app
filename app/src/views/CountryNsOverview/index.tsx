import {
    Outlet,
    useOutletContext,
} from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    NavigationTabList,
    TabPage,
} from '@ifrc-go/ui/next';

import NavigationTab from '#components/next/NavigationTab';
import { type CountryOutletContext } from '#utils/outletContext';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const outletContext = useOutletContext<CountryOutletContext>();
    const { countryId } = outletContext;
    const strings = useTranslation(i18n);

    return (
        <TabPage
            navigation={(
                <NavigationTabList
                    ariaLabel={strings.countryNsOverviewNavigationLabel}
                    variant="pill"
                >
                    <NavigationTab
                        to="countryNsOverviewActivities"
                        urlParams={{ countryId }}
                    >
                        {strings.nsActivitiesTabTitle}
                    </NavigationTab>
                    <NavigationTab
                        to="countryNsOverviewContextAndStructure"
                        urlParams={{ countryId }}
                    >
                        {strings.contextAndStructureTabTitle}
                    </NavigationTab>
                    <NavigationTab
                        to="countryNsOverviewStrategicPriorities"
                        urlParams={{ countryId }}
                    >
                        {strings.strategicPrioritiesTabTitle}
                    </NavigationTab>
                    <NavigationTab
                        to="countryNsOverviewCapacity"
                        urlParams={{ countryId }}
                    >
                        {strings.capacityTabTitle}
                    </NavigationTab>
                    <NavigationTab
                        to="countryNsOverviewSupportingPartners"
                        urlParams={{ countryId }}
                    >
                        {strings.partnersTabTitle}
                    </NavigationTab>
                </NavigationTabList>
            )}
        >
            <Outlet context={outletContext} />
        </TabPage>
    );
}

Component.displayName = 'CountryNsOverview';
