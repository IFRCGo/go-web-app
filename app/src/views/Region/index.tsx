import { useMemo } from 'react';
import {
    Outlet,
    useParams,
} from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { NavigationTabList } from '@ifrc-go/ui/next';
import {
    isNotDefined,
    isTruthyString,
} from '@togglecorp/fujs';

import RegionKeyFigures from '#components/next/domain/RegionKeyFigures';
import NavigationTab from '#components/next/NavigationTab';
import Page from '#components/next/Page';
import useRegion from '#hooks/domain/useRegion';
import { type RegionOutletContext } from '#utils/outletContext';
import { useRequest } from '#utils/restRequest';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const { regionId } = useParams<{ regionId: string }>();
    const strings = useTranslation(i18n);

    const region = useRegion({ id: Number(regionId) });

    const {
        response: regionResponse,
    } = useRequest({
        skip: isNotDefined(regionId),
        url: '/api/v2/region/{id}/',
        pathVariables: {
            id: Number(regionId),
        },
    });

    const {
        response: regionKeyFigureResponse,
    } = useRequest({
        skip: isNotDefined(regionId),
        url: '/api/v2/region_key_figure/',
        query: { region: Number(regionId) },
    });

    const outletContext: RegionOutletContext = useMemo(
        () => ({
            regionResponse,
            regionKeyFigureResponse,
        }),
        [regionResponse, regionKeyFigureResponse],
    );

    const additionalInfoTabName = regionResponse?.additional_tab_name
        || strings.regionAdditionalInfoTab;
    const hasPreparednessSnippet = (
        regionResponse
        && regionResponse.preparedness_snippets.length > 0
    );
    const hasAdditionalInfoSnippet = (
        isTruthyString(regionResponse?.additional_tab_name)
        || (regionKeyFigureResponse?.results
            && regionKeyFigureResponse.results.length > 0)
    );

    return (
        <Page
            title={strings.regionTitle}
            heading={region?.region_name ?? '--'}
            info={(
                <RegionKeyFigures
                    regionResponse={regionResponse}
                    regionId={Number(regionId)}
                />
            )}
            navigation={(
                <NavigationTabList ariaLabel={strings.regionNavigationLabel}>
                    <NavigationTab
                        to="regionOperations"
                        urlParams={{ regionId }}
                    >
                        {strings.regionOperationsTab}
                    </NavigationTab>
                    <NavigationTab
                        to="regionThreeW"
                        urlParams={{ regionId }}
                    >
                        {strings.region3WTab}
                    </NavigationTab>
                    <NavigationTab
                        to="regionRiskWatchLayout"
                        urlParams={{ regionId }}
                        parentRoute
                    >
                        {strings.regionRiskTab}
                    </NavigationTab>
                    {hasPreparednessSnippet && (
                        <NavigationTab
                            to="regionPreparedness"
                            urlParams={{ regionId }}
                        >
                            {strings.regionPreparednessTab}
                        </NavigationTab>
                    )}
                    <NavigationTab
                        to="regionProfile"
                        urlParams={{ regionId }}
                    >
                        {strings.regionProfileTab}
                    </NavigationTab>
                    {hasAdditionalInfoSnippet && (
                        <NavigationTab
                            to="regionAdditionalInfo"
                            urlParams={{ regionId }}
                        >
                            {additionalInfoTabName}
                        </NavigationTab>
                    )}
                </NavigationTabList>
            )}
        >
            <Outlet
                context={outletContext}
            />
        </Page>
    );
}

Component.displayName = 'Region';
