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
                    ariaLabel={strings.countryProfileNavigationLabel}
                    variant="pill"
                >
                    <NavigationTab
                        to="countryProfileOverview"
                        urlParams={{ countryId }}
                    >
                        {strings.overviewTabTitle}
                    </NavigationTab>
                    <NavigationTab
                        to="countryProfileSeasonalRisks"
                        urlParams={{ countryId }}
                    >
                        {strings.riskWatchTabTitle}
                    </NavigationTab>
                    <NavigationTab
                        to="countryProfilePreviousEvents"
                        urlParams={{ countryId }}
                    >
                        {strings.previousEventsTabTitle}
                    </NavigationTab>
                </NavigationTabList>
            )}
        >
            <Outlet context={outletContext} />
        </TabPage>
    );
}

Component.displayName = 'CountryProfile';
