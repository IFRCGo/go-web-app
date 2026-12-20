import {
    Outlet,
    useOutletContext,
    useParams,
} from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    NavigationTabList,
    TabPage,
} from '@ifrc-go/ui/next';
import { isFalsyString } from '@togglecorp/fujs';

import NavigationTab from '#components/next/NavigationTab';
import WikiLink from '#components/next/WikiLink';
import { type RegionOutletContext } from '#utils/outletContext';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const { regionId } = useParams<{ regionId: string }>();
    const regionOutletContext = useOutletContext<RegionOutletContext>();

    // FIXME: show proper error message
    if (isFalsyString(regionId)) {
        return null;
    }

    const numericRegionId = Number(regionId);

    return (
        <TabPage
            actions={<WikiLink pathName="user_guide/risk_module" />}
            navigation={(
                <NavigationTabList
                    variant="pill"
                    ariaLabel={strings.regionRiskWatchNavigationLabel}
                >
                    <NavigationTab
                        to="regionImminentRiskWatch"
                        urlParams={{ regionId: numericRegionId }}
                    >
                        {strings.regionRiskWatchImminent}
                    </NavigationTab>
                    <NavigationTab
                        to="regionSeasonalRiskWatch"
                        urlParams={{ regionId: numericRegionId }}
                    >
                        {strings.regionRiskWatchSeasonal}
                    </NavigationTab>
                </NavigationTabList>
            )}
        >
            <Outlet context={regionOutletContext} />
        </TabPage>
    );
}

Component.displayName = 'RegionRiskWatch';
