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
import WikiLink from '#components/next/WikiLink';
import { type CountryOutletContext } from '#utils/outletContext';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const outletContext = useOutletContext<CountryOutletContext>();
    const { countryId } = outletContext;
    const strings = useTranslation(i18n);

    return (
        <TabPage
            actions={<WikiLink pathName="user_guide/Country_Pages#on-going-activities" />}
            navigation={(
                <NavigationTabList
                    ariaLabel={strings.countryOngoingActivitiesNavigationLabel}
                    variant="pill"
                >
                    <NavigationTab
                        to="countryOngoingActivitiesEmergencies"
                        urlParams={{ countryId }}
                    >
                        {strings.ongoingEmergenciesTabTitle}
                    </NavigationTab>
                    <NavigationTab
                        to="countryOngoingActivitiesThreeWProjects"
                        urlParams={{ countryId }}
                    >
                        {strings.threeWProjectsTabTitle}
                    </NavigationTab>
                </NavigationTabList>
            )}
        >
            <Outlet context={outletContext} />
        </TabPage>
    );
}

Component.displayName = 'CountryOngoingActivities';
