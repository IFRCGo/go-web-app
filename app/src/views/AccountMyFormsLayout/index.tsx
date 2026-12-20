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
                    ariaLabel={strings.tabListLabel}
                    variant="pill"
                >
                    <NavigationTab to="accountMyFormsFieldReport">
                        {strings.fieldReportTabTitle}
                    </NavigationTab>
                    <NavigationTab to="accountMyFormsPer">
                        {strings.perTabTitle}
                    </NavigationTab>
                    <NavigationTab to="accountMyFormsDref">
                        {strings.drefTabTitle}
                    </NavigationTab>
                    <NavigationTab to="accountMyFormsThreeW">
                        {strings.threeWTabTitle}
                    </NavigationTab>
                    <NavigationTab to="accountMyFormsEap">
                        {strings.eapApplications}
                    </NavigationTab>
                </NavigationTabList>
            )}
        >
            <Outlet />
        </TabPage>
    );
}

Component.displayName = 'AccountMyFormsLayout';
