import {
    useMemo,
    useState,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    FilterBar,
    ListView,
    Section,
    SelectInput,
    Tab,
    TabList,
    TabPanel,
    Tabs,
} from '@ifrc-go/ui/next';
import {
    maxSafe,
    minSafe,
    resolveToString,
} from '@ifrc-go/ui/utils';
import {
    compareString,
    isDefined,
    isNotDefined,
    listToGroupList,
    mapToList,
    unique,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import { api } from '#config';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import useAlert from '#hooks/useAlert';
import useFilterState from '#hooks/useFilterState';
import { joinStrings } from '#utils/common';
import { NS_CONTRIBUTION_HOLDS_ERU } from '#utils/constants';
import { resolveUrl } from '#utils/resolveUrl';
import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';

import EmergencyResponseUnitCard, { type ReadinessList } from './EmergencyResponseUnitCard';
import NationalSocietyCard from './NationalSocietyCard';

import i18n from './i18n.json';

type GlobalEnumsResponse = GoApiResponse<'/api/v2/global-enums/'>;
type EruOwnersResponse = GoApiResponse<'/api/v2/eru_owner/mini/'>;
type EruOwnerOption = NonNullable<EruOwnersResponse['results']>[number];
type EruTypeOption = NonNullable<GlobalEnumsResponse['deployments_eru_type']>[number];

function eruOwnerKeySelector(option: EruOwnerOption) {
    return option.id;
}
function eruOwnerLabelSelector(option: EruOwnerOption) {
    return option.national_society_country_details.society_name ?? '';
}
const emergencyResponseUnitTypeKeySelector = (item: EruTypeOption) => item.key;
const emergencyResponseUnitTypeLabelSelector = (item: EruTypeOption) => item.value ?? '?';

function getHoldingNationalSocieties(readinessList: ReadinessList) {
    return joinStrings(unique(
        readinessList
            .filter((v) => v.ns_contribution === NS_CONTRIBUTION_HOLDS_ERU)
            .map((v) => v.eruOwner?.national_society_country_details.society_name),
    ).filter(isDefined));
}

function getLatestUpdate(readinessList: ReadinessList) {
    return maxSafe(readinessList.map((v) => (
        isDefined(v.updatedAt) ? new Date(v.updatedAt).getTime() : undefined
    )));
}

function EmergencyResponseUnitReadiness() {
    const strings = useTranslation(i18n);
    const {
        rawFilter,
        filtered,
        filter,
        setFilterField,
    } = useFilterState<{
        selectEruTypes? : number,
        selectEruOwner? : number,
    }>({
        filter: {},
    });

    const alert = useAlert();

    const {
        response: eruOwnersResponse,
        pending: eruOwnersPending,
    } = useRequest({
        url: '/api/v2/eru_owner/mini/',
        preserveResponse: true,
    });

    const {
        error: eruReadinessError,
        response: eruReadinessResponse,
        pending: eruReadinessPending,
    } = useRequest({
        url: '/api/v2/eru-readiness/',
        preserveResponse: true,
        query: {
            ordering: '-updated-at',
            eru_type: filter.selectEruTypes,
            eru_owner: filter.selectEruOwner,
        },
        onFailure: () => {
            alert.show(
                strings.fetchEruReadinessFailed,
                { variant: 'danger' },
            );
        },
    });

    const {
        error: eruReadinessTypeError,
        response: eruReadinessTypeResponse,
        pending: eruReadinessTypePending,
    } = useRequest({
        url: '/api/v2/eru-readiness-type/',
        preserveResponse: true,
        query: {
            ordering: '-updated-at',
            type: filter.selectEruTypes,
            eru_owner: filter.selectEruOwner,
        },
        onFailure: () => {
            alert.show(
                strings.fetchEruReadinessFailed,
                { variant: 'danger' },
            );
        },
    });

    const {
        deployments_eru_type: deploymentEruType,
    } = useGlobalEnums();

    const [activeTab, setActiveTab] = useState<'eruType' | 'nationalSociety'>('eruType');

    const groupedByEruType = useMemo(() => {
        const eruData = eruReadinessTypeResponse?.results?.map((d) => ({
            ...d,
            eruOwner: d.eru_readiness?.[0]?.eru_owner_details,
            updatedAt: d.eru_readiness?.[0]?.updated_at,
        }));
        return (
            mapToList(
                listToGroupList(
                    eruData,
                    (eru) => eru.type,
                ),
                (readinessList, eruType) => ({
                    key: eruType,
                    readinessList,
                    eruType: readinessList[0]!.type_display,
                }),
            )?.sort((a, b) => (compareString(a.eruType, b.eruType)))
        );
    }, [eruReadinessTypeResponse?.results]);

    const eruTypeTabActive = activeTab === 'eruType';
    const readinessCount = eruTypeTabActive
        ? groupedByEruType?.length
        : eruReadinessResponse?.count;

    return (
        <Tabs
            value={activeTab}
            onChange={setActiveTab}
            variant="view"
        >
            <Section
                heading={resolveToString(
                    strings.eruReadinessCount,
                    { count: readinessCount ?? '-' },
                )}
                actions={(
                    <>
                        <Link
                            href={resolveUrl(api, 'api/v2/export-eru-readiness')}
                            variant="secondary"
                            external
                        >
                            {strings.exportEruReadiness}
                        </Link>
                        <Link
                            to="eruReadinessForm"
                            variant="secondary"
                            withLinkIcon
                        >
                            {strings.eruReadinessUpdateButton}
                        </Link>
                    </>
                )}
                filterBar={(
                    <FilterBar
                        viewSwitch={(
                            <TabList>
                                <Tab name="eruType">{strings.eruType}</Tab>
                                <Tab name="nationalSociety">{strings.eruNationalSociety}</Tab>
                            </TabList>
                        )}
                    >
                        <SelectInput
                            label={strings.eruNationalSociety}
                            name="selectEruOwner"
                            options={eruOwnersResponse?.results}
                            onChange={setFilterField}
                            value={rawFilter.selectEruOwner}
                            keySelector={eruOwnerKeySelector}
                            labelSelector={eruOwnerLabelSelector}
                            disabled={eruOwnersPending}
                        />
                        <SelectInput
                            label={strings.eruType}
                            name="selectEruTypes"
                            value={rawFilter.selectEruTypes}
                            onChange={setFilterField}
                            keySelector={emergencyResponseUnitTypeKeySelector}
                            labelSelector={emergencyResponseUnitTypeLabelSelector}
                            options={deploymentEruType}
                        />
                    </FilterBar>
                )}
                pending={eruTypeTabActive ? eruReadinessTypePending : eruReadinessPending}
                errored={eruTypeTabActive
                    ? isDefined(eruReadinessTypeError)
                    : isDefined(eruReadinessError)}
                filtered={filtered}
                empty={!eruTypeTabActive && (
                    isNotDefined(eruReadinessResponse?.results)
                    || eruReadinessResponse.results.length === 0
                )}
            >
                <TabPanel name="eruType">
                    <ListView
                        layout="grid"
                        layoutOptions={{
                            numPreferredColumns: 3,
                            minColumnSize: 'md',
                        }}
                    >
                        {groupedByEruType?.map((item) => (
                            <EmergencyResponseUnitCard
                                key={item.key}
                                typeDisplay={item.readinessList[0]!.type_display}
                                nationalSocieties={getHoldingNationalSocieties(
                                    item.readinessList,
                                )}
                                fundingReadiness={minSafe(
                                    item.readinessList.map((v) => v.funding_readiness),
                                )}
                                equipmentReadiness={minSafe(
                                    item.readinessList.map((v) => v.equipment_readiness),
                                )}
                                peopleReadiness={minSafe(
                                    item.readinessList.map((v) => v.people_readiness),
                                )}
                                updatedAt={getLatestUpdate(item.readinessList)}
                                readinessList={item.readinessList}
                            />
                        ))}
                    </ListView>
                </TabPanel>
                <TabPanel name="nationalSociety">
                    <ListView
                        layout="grid"
                        layoutOptions={{
                            numPreferredColumns: 3,
                            minColumnSize: 'md',
                        }}
                    >
                        {eruReadinessResponse?.results?.map((item) => (
                            <NationalSocietyCard
                                key={item.id}
                                eruData={item}
                            />
                        ))}
                    </ListView>
                </TabPanel>
            </Section>
        </Tabs>
    );
}

export default EmergencyResponseUnitReadiness;
