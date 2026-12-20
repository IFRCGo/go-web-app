import { useContext } from 'react';
import { Outlet } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { NavigationTabList } from '@ifrc-go/ui/next';

import NavigationTab from '#components/next/NavigationTab';
import Page from '#components/next/Page';
import WikiLink from '#components/next/WikiLink';
import UserContext from '#contexts/user';
import useUserMe from '#hooks/domain/useUserMe';
import { getUserName } from '#utils/domain/user';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const { userAuth: userDetails } = useContext(UserContext);
    const userMe = useUserMe();

    return (
        <Page
            title={strings.accountPageTitle}
            actions={(
                <WikiLink
                    pathName="user_guide/account"
                />
            )}
            heading={
                userMe
                    ? getUserName(userMe)
                    : userDetails?.displayName ?? '--'
            }
            navigation={(
                <NavigationTabList ariaLabel={strings.accountNavigationLabel}>
                    <NavigationTab
                        to="accountDetails"
                    >
                        {strings.accountDetailsTabTitle}
                    </NavigationTab>
                    <NavigationTab
                        to="accountMyFormsLayout"
                        parentRoute
                    >
                        {strings.accountMyFormTabTitle}
                    </NavigationTab>
                    <NavigationTab
                        to="accountNotifications"
                    >
                        {strings.accountNotificationTabTitle}
                    </NavigationTab>
                </NavigationTabList>
            )}
        >
            <Outlet />
        </Page>
    );
}

Component.displayName = 'Account';
