import { Outlet } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { NavigationTabList } from '@ifrc-go/ui/next';

import NavigationTab from '#components/next/NavigationTab';
import Page from '#components/next/Page';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    return (
        <Page
            title={strings.riskPageTitle}
            heading={strings.riskPageHeading}
            description={strings.riskPageDescription}
            navigation={(
                <NavigationTabList ariaLabel={strings.riskWatchNavigationLabel}>
                    <NavigationTab to="riskWatchImminent">
                        {strings.imminentTabLabel}
                    </NavigationTab>
                    <NavigationTab to="riskWatchSeasonal">
                        {strings.seasonalTabLabel}
                    </NavigationTab>
                </NavigationTabList>
            )}
        >
            <Outlet />
        </Page>
    );
}

Component.displayName = 'RiskWatch';
