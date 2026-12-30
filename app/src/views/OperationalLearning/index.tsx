import {
    useCallback,
    useMemo,
    useState,
} from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    FilterBar,
    ListView,
    Section,
    Tab,
    TabList,
    TabPanel,
    Tabs,
    Tag,
    Text,
} from '@ifrc-go/ui/next';
import {
    hasSomeDefinedValue,
    resolveToComponent,
    resolveToString,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isTruthyString,
    sum,
} from '@togglecorp/fujs';
import { type EntriesAsList } from '@togglecorp/toggle-form';
import { saveAs } from 'file-saver';
import Papa from 'papaparse';

import ExportButton from '#components/next/domain/ExportButton';
import OpsLearningKeyInsights from '#components/next/domain/OpsLearningKeyInsights';
import Link from '#components/next/Link';
import Page from '#components/next/Page';
import useCountry from '#hooks/domain/useCountry';
import useDisasterTypes from '#hooks/domain/useDisasterType';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import useSecondarySector from '#hooks/domain/useSecondarySector';
import useAlert from '#hooks/useAlert';
import useFilterState from '#hooks/useFilterState';
import useRecursiveCsvExport from '#hooks/useRecursiveCsvRequest';
import {
    type OpsLearningRouteState,
    SUMMARY_NO_EXTRACT_AVAILABLE,
    SUMMARY_STATUS_FAILED,
    SUMMARY_STATUS_PENDING,
    SUMMARY_STATUS_STARTED,
    SUMMARY_STATUS_SUCCESS,
} from '#utils/domain/opsLearning';
import {
    type GoApiUrlQuery,
    useRequest,
} from '#utils/restRequest';

import Filters, { type FilterValue } from './Filters';
import getSelectedFilters from './selectedFilters';
import Stats from './Stats';
import Summary from './Summary';

import i18n from './i18n.json';

const opsLearningDashboardURL = 'https://app.powerbi.com/view?r=eyJrIjoiMTM4Y2ZhZGEtNGZmMS00ODZhLWFjZjQtMTE2ZTIyYTI0ODc4IiwidCI6ImEyYjUzYmU1LTczNGUtNGU2Yy1hYjBkLWQxODRmNjBmZDkxNyIsImMiOjh9&pageName=ReportSectionfa0be9512521e929ae4a';
type OpsLearningQuery = GoApiUrlQuery<'/api/v2/ops-learning/'>;

type QueryType = Pick<
    OpsLearningQuery,
    | 'appeal_code__region'
    | 'appeal_code__country__in'
    | 'appeal_code__dtype__in'
    | 'appeal_code__start_date__gte'
    | 'appeal_code__start_date__lte'
    | 'sector_validated__in'
    | 'per_component_validated__in'
    | 'search_extracts'
    | 'type_validated__in'
    | 'organization_validated__in'
>;

function getQuery(filter: FilterValue): QueryType {
    return {
        appeal_code__region: hasSomeDefinedValue(filter.region) ? filter.region : undefined,
        appeal_code__country__in: hasSomeDefinedValue(filter.countries)
            ? filter.countries : undefined,
        appeal_code__dtype__in: hasSomeDefinedValue(filter.disasterTypes)
            ? filter.disasterTypes : undefined,
        appeal_code__start_date__gte: hasSomeDefinedValue(filter.appealStartDateAfter)
            ? filter.appealStartDateAfter : undefined,
        appeal_code__start_date__lte: hasSomeDefinedValue(filter.appealStartDateBefore)
            ? filter.appealStartDateBefore : undefined,
        sector_validated__in: hasSomeDefinedValue(filter.secondarySectors)
            ? filter.secondarySectors : undefined,
        per_component_validated__in: hasSomeDefinedValue(filter.perComponents)
            ? filter.perComponents : undefined,
        search_extracts: isTruthyString(filter.appealSearchText)
            ? (filter.appealSearchText) : undefined,
        type_validated__in: hasSomeDefinedValue(filter.perLearningTypes)
            ? filter.perLearningTypes : undefined,
        organization_validated__in: hasSomeDefinedValue(filter.organizationTypes)
            ? filter.organizationTypes : undefined,
    };
}

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const [activeTab, setActiveTab] = useState<'sector' | 'component'>('sector');

    const { state } = useLocation();
    const routeState = state as OpsLearningRouteState | null;
    const initialFilter = useMemo<FilterValue>(
        () => ({
            countries: routeState?.countries,
            disasterTypes: routeState?.disasterTypes,
        }),
        [routeState],
    );

    const [query, setQuery] = useState<QueryType | undefined>(() => getQuery(initialFilter));
    const [filterPristine, setFilterPristine] = useState(true);

    const {
        rawFilter,
        filter,
        rawFiltered,
        filtered,
        setFilterField,
        resetFilter,
    } = useFilterState<FilterValue>({
        debounceTime: 300,
        filter: {},
        initialFilter,
    });

    const onFilterChange = useCallback((...args: EntriesAsList<FilterValue>) => {
        setFilterPristine(false);
        setFilterField(...args);
    }, [setFilterField]);

    const handleSearchTextChange = useCallback(
        (value: string | undefined) => {
            onFilterChange(value, 'appealSearchText');
        },
        [onFilterChange],
    );

    const alert = useAlert();

    const {
        api_region_name: regionList,
        per_learning_type: perLearningTypeOptions,
    } = useGlobalEnums();
    const countryList = useCountry({ region: rawFilter.region });
    const disasterTypeOptions = useDisasterTypes();
    const secondarySectorOptions = useSecondarySector();
    const {
        response: perComponentsResponse,
    } = useRequest({
        url: '/api/v2/per-formcomponent/',
        query: {
            exclude_subcomponents: true,
        },
        preserveResponse: true,
        onFailure: () => {
            alert.show(
                strings.failedToFetchPerComponents,
                { variant: 'danger' },
            );
        },
    });

    const {
        pending: opsLearningSummaryPending,
        response: opsLearningSummaryResponse,
        error: opsLearningSummaryError,
    } = useRequest({
        url: '/api/v2/ops-learning/summary/',
        query,
        shouldPoll: (poll) => {
            const { errored, value } = poll;

            const stopPolling = errored
                || value?.status === SUMMARY_STATUS_FAILED
                || value?.status === SUMMARY_STATUS_SUCCESS
                || value?.status === SUMMARY_NO_EXTRACT_AVAILABLE;

            if (stopPolling) {
                return -1;
            }

            return 5000;
        },
        preserveResponse: true,
        onFailure: () => {
            alert.show(
                strings.failedToFetchSummary,
                { variant: 'danger' },
            );
        },
    });

    const showKeyInsights = !opsLearningSummaryPending
        && isDefined(opsLearningSummaryResponse)
        && (
            isDefined(opsLearningSummaryResponse?.insights1_title)
            || isDefined(opsLearningSummaryResponse?.insights2_title)
            || isDefined(opsLearningSummaryResponse?.insights3_title)
        );

    const pendingMessage = opsLearningSummaryPending
        || (opsLearningSummaryResponse?.status === SUMMARY_STATUS_PENDING)
        ? strings.pendingMessage : strings.startedMessage;

    const extractsCount = useMemo(() => {
        if (activeTab === 'sector') {
            return sum(
                opsLearningSummaryResponse?.sectors.map((summary) => summary.extracts_count)
                ?? [],
            );
        }
        return sum(
            opsLearningSummaryResponse?.components.map((summary) => summary.extracts_count)
            ?? [],
        );
    }, [opsLearningSummaryResponse?.sectors, opsLearningSummaryResponse?.components, activeTab]);

    const {
        pending: opsLearningPending,
        response: opsLearningResponse,
    } = useRequest({
        url: '/api/v2/ops-learning/',
        query: {
            ...query,
            format: 'json',
            is_validated: true,
        },
        preserveResponse: true,
        onFailure: () => {
            alert.show(
                strings.failedToFetchLearning,
                { variant: 'danger' },
            );
        },
    });

    const {
        pending: opsLearningOrganizationTypePending,
        response: opsLearningOrganizationTypes,
    } = useRequest({
        url: '/api/v2/ops-learning/organization-type/',
        preserveResponse: true,
    });

    const [
        pendingExport, ,
        triggerExportStart,
    ] = useRecursiveCsvExport({
        disableProgress: true,
        onFailure: () => {
            alert.show(
                strings.failedToCreateExport,
                { variant: 'danger' },
            );
        },
        onSuccess: (data) => {
            const unparseData = Papa.unparse(data);
            const blob = new Blob(
                [unparseData],
                { type: 'text/csv' },
            );
            saveAs(blob, 'operational-learning.csv');
        },
    });

    const handleExportClick = useCallback(() => {
        if (!opsLearningResponse?.count) {
            return;
        }
        triggerExportStart(
            '/api/v2/ops-learning/',
            opsLearningResponse?.count,
            {
                ...query,
                format: 'json',
                is_validated: true,
            },
        );
    }, [
        triggerExportStart,
        opsLearningResponse?.count,
        query,
    ]);

    const handleApplyFilters = useCallback(() => {
        setFilterPristine(true);
        setQuery(getQuery(filter));
    }, [filter]);

    const handleResetFilters = useCallback(() => {
        resetFilter();
        setFilterPristine(true);
        setQuery(undefined);
    }, [resetFilter]);

    const sectorSummaries = opsLearningSummaryResponse?.sectors ?? [];
    const componentSummaries = opsLearningSummaryResponse?.components ?? [];

    return (
        <Page
            heading={strings.operationalLearningHeading}
            actions={<Tag label={strings.beta} />}
            description={(
                <ListView layout="block">
                    {strings.operationalLearningHeadingDescription}
                    <Text
                        variant="light"
                        textSize="sm"
                    >
                        {resolveToComponent(
                            strings.disclaimerMessage,
                            {
                                link: (
                                    <Link
                                        href={opsLearningDashboardURL}
                                        external
                                        variant="underline"
                                    >
                                        {strings.here}
                                    </Link>
                                ),
                            },
                        )}
                    </Text>
                </ListView>
            )}
        >
            <FilterBar
                searchText={rawFilter.appealSearchText}
                onSearchTextChange={handleSearchTextChange}
                filtered={rawFiltered}
                onClear={handleResetFilters}
                onApply={handleApplyFilters}
                withUnappliedChanges={!filterPristine}
                actions={(
                    <ExportButton
                        onClick={handleExportClick}
                        pendingExport={pendingExport}
                        totalCount={opsLearningResponse?.count}
                        disabled={(
                            opsLearningSummaryResponse?.status !== SUMMARY_STATUS_SUCCESS
                            || opsLearningPending
                        )}
                    />
                )}
                selectedFilters={getSelectedFilters({
                    value: rawFilter,
                    onChange: onFilterChange,
                    regionOptions: regionList,
                    countryOptions: countryList,
                    disasterTypeOptions,
                    secondarySectorOptions,
                    perComponentOptions: perComponentsResponse?.results,
                    organizationTypeOptions: opsLearningOrganizationTypes?.results,
                    perLearningTypeOptions,
                })}
            >
                <Filters
                    value={rawFilter}
                    onChange={onFilterChange}
                    secondarySectorOptions={secondarySectorOptions}
                    perComponentOptions={perComponentsResponse?.results}
                    organizationTypeOptions={opsLearningOrganizationTypes?.results}
                    perLearningTypeOptions={perLearningTypeOptions}
                    organizationTypePending={opsLearningOrganizationTypePending}
                />
            </FilterBar>
            <Stats query={query} />
            {showKeyInsights && (
                <Section
                    heading={strings.opsLearningSummariesHeading}
                    surface="contrast"
                >
                    <OpsLearningKeyInsights
                        opsLearningSummaryResponse={opsLearningSummaryResponse}
                    />
                </Section>
            )}
            <Section
                pending={opsLearningSummaryPending
                    || opsLearningSummaryResponse?.status === SUMMARY_STATUS_PENDING
                    || opsLearningSummaryResponse?.status === SUMMARY_STATUS_STARTED}
                errored={isDefined(opsLearningSummaryError)
                    || opsLearningSummaryResponse?.status === SUMMARY_STATUS_FAILED}
                filtered={filtered}
                empty={isDefined(opsLearningSummaryResponse) && ((
                    opsLearningSummaryResponse?.components.length < 1
                    && opsLearningSummaryResponse?.sectors.length < 1
                ) || opsLearningSummaryResponse?.status === SUMMARY_NO_EXTRACT_AVAILABLE)}
                messages={{
                    pending: pendingMessage,
                    errored: resolveToComponent(
                        strings.errorMessage,
                        {
                            link: (
                                <Link
                                    href="mailto:im@ifrc.org"
                                    external
                                >
                                    im@ifrc.org
                                </Link>
                            ),
                        },
                    ),
                    empty: strings.emptyMessage,
                    filtered: strings.filteredEmptyMessage,
                }}
            >
                <Tabs
                    value={activeTab}
                    onChange={setActiveTab}
                    variant="view"
                >
                    <ListView
                        layoutOptions={{
                            wrap: true,
                            alignItems: 'center',
                        }}
                    >
                        <TabList>
                            <Tab name="sector">{strings.bySectorTitle}</Tab>
                            <Tab name="component">{strings.byComponentTitle}</Tab>
                        </TabList>
                        {extractsCount > 0 && (
                            <Tag
                                label={resolveToString(
                                    extractsCount > 1
                                        ? strings.extractsCount
                                        : strings.extractCount,
                                    { count: extractsCount },
                                )}
                            />
                        )}
                    </ListView>
                    <TabPanel name="sector">
                        <Section
                            empty={sectorSummaries.length === 0}
                            messages={{ empty: strings.noSummariesAvailableForSector }}
                        >
                            {sectorSummaries.map((summary) => (
                                <Summary
                                    key={summary.id}
                                    id={summary.id}
                                    summaryType="sector"
                                    summaryTitle={summary.title}
                                    extractsCount={summary.extracts_count}
                                    summaryContent={summary.content}
                                />
                            ))}
                        </Section>
                    </TabPanel>
                    <TabPanel name="component">
                        <Section
                            empty={componentSummaries.length === 0}
                            messages={{ empty: strings.noSummariesAvailableForComponent }}
                        >
                            {componentSummaries.map((summary) => (
                                <Summary
                                    key={summary.id}
                                    id={summary.id}
                                    summaryType="component"
                                    summaryTitle={summary.title}
                                    extractsCount={summary.extracts_count}
                                    summaryContent={summary.content}
                                />
                            ))}
                        </Section>
                    </TabPanel>
                </Tabs>
            </Section>
        </Page>
    );
}

Component.displayName = 'OperationalLearning';
