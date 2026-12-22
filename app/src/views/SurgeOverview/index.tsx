import { Outlet } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    NavigationTabList,
    TabPage,
} from '@ifrc-go/ui/next';

import NavigationTab from '#components/next/NavigationTab';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    return (
        <TabPage
            navigation={(
                <NavigationTabList
                    ariaLabel={strings.surgeOverviewNavigationLabel}
                    variant="pill"
                >
                    <NavigationTab to="rapidResponsePersonnel">
                        {strings.rapidResponsePersonnelTitle}
                    </NavigationTab>
                    <NavigationTab to="emergencyResponseUnit">
                        {strings.emergencyResponseUnitTitle}
                    </NavigationTab>
                </NavigationTabList>
            )}
        >
            <Outlet />
        </TabPage>
    );
}

Component.displayName = 'SurgeOverview';
