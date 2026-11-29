import {
    useCallback,
    useMemo,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DataDisplay,
    ListView,
    Section,
    Text,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    listToGroupList,
} from '@togglecorp/fujs';

import CountryPointsMap, {
    type CountryPoint,
    type MapLegendOption,
} from '#components/next/domain/CountryPointsMap';
import DisasterTypeSelectInput from '#components/next/domain/DisasterTypeSelectInput';
import useAuth from '#hooks/domain/useAuth';
import useFilterState from '#hooks/useFilterState';
import {
    COLOR_BLUE,
    DREF_TYPE_IMMINENT,
} from '#utils/constants';
import { useRequest } from '#utils/restRequest';

import i18n from './i18n.json';

const MAP_LIMIT = 1000;

function ImminentDrefMap() {
    const strings = useTranslation(i18n);
    // Public page, private endpoint: without the skip an empty map reads as
    // "no imminent DREFs".
    const { isAuthenticated } = useAuth();

    const {
        filter,
        rawFilter,
        setFilterField,
    } = useFilterState<{
        disasterType?: number;
    }>({
        filter: {},
    });

    const {
        pending,
        error,
        response,
    } = useRequest({
        skip: !isAuthenticated,
        url: '/api/v2/active-dref/',
        preserveResponse: true,
        query: {
            type_of_dref: [DREF_TYPE_IMMINENT],
            disaster_type: filter.disasterType,
            limit: MAP_LIMIT,
        },
    });

    const drefsByIso3 = useMemo(
        () => listToGroupList(
            (response?.results ?? []).filter((dref) => isDefined(dref.country_details?.iso3)),
            (dref) => dref.country_details?.iso3 as string,
        ),
        [response],
    );

    const points = useMemo<CountryPoint[]>(
        () => Object.keys(drefsByIso3).map((iso3) => ({ iso3, color: COLOR_BLUE })),
        [drefsByIso3],
    );

    const legendOptions = useMemo<MapLegendOption[]>(
        () => [{ value: 'imminent', label: strings.imminentMapLegend, color: COLOR_BLUE }],
        [strings.imminentMapLegend],
    );

    const renderPopup = useCallback(
        (iso3: string) => {
            const drefs = drefsByIso3[iso3] ?? [];
            return (
                <ListView layout="block" spacing="sm">
                    {drefs.map((dref) => (
                        <ListView key={dref.id} layout="block" spacing="2xs">
                            <Text variant="strong">{dref.title}</Text>
                            <DataDisplay
                                label={strings.imminentMapStatus}
                                valueType="text"
                                value={dref.status_display}
                                variant="plain"
                                textSize="sm"
                            />
                        </ListView>
                    ))}
                </ListView>
            );
        },
        [drefsByIso3, strings.imminentMapStatus],
    );

    return (
        <Section
            heading={strings.imminentMapTitle}
            // NOTE: while pending, the map stays mounted under the spinner, otherwise
            // every filter change would tear down and re-initialise the map canvas
            pending={pending}
            errored={isDefined(error)}
            empty={!isAuthenticated}
            messages={{ empty: strings.imminentMapLoginRequired }}
            filters={isAuthenticated && (
                <DisasterTypeSelectInput
                    name="disasterType"
                    ariaLabel={strings.imminentMapDisasterTypeLabel}
                    placeholder={strings.imminentMapDisasterTypePlaceholder}
                    value={rawFilter.disasterType}
                    onChange={setFilterField}
                />
            )}
        >
            <CountryPointsMap
                mapTitle={strings.imminentMapTitle}
                points={points}
                legendOptions={legendOptions}
                renderPopup={renderPopup}
            />
        </Section>
    );
}

export default ImminentDrefMap;
