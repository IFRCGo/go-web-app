import {
    useCallback,
    useMemo,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createDateColumn,
    createElementColumn,
    createStringColumn,
    DateInput,
    FilterBar,
    NumberDisplay,
    ProgressBar,
    type ProgressBarProps,
    Section,
    SelectInput,
    Table,
} from '@ifrc-go/ui/next';
import {
    getPercentage,
    resolveToComponent,
} from '@ifrc-go/ui/utils';
import { isDefined } from '@togglecorp/fujs';
import { saveAs } from 'file-saver';
import Papa from 'papaparse';

import CountrySelectInput from '#components/next/domain/CountrySelectInput';
import DisasterTypeSelectInput from '#components/next/domain/DisasterTypeSelectInput';
import ExportButton from '#components/next/domain/ExportButton';
import RegionSelectInput from '#components/next/domain/RegionSelectInput';
import Page from '#components/next/Page';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import useRouteHref from '#hooks/domain/useRouteHref';
import useAlert from '#hooks/useAlert';
import useFilterState, { type UrlParams } from '#hooks/useFilterState';
import useRecursiveCsvExport from '#hooks/useRecursiveCsvRequest';
import { getOrderingWithFallback } from '#utils/common';
import {
    appealTypeKeyList,
    type Region,
    regionKeyList,
} from '#utils/constants';
import {
    createAppealCodeColumn,
    createBudgetColumn,
    createCountryColumn,
    createDisasterTypeColumn,
    createEventColumn,
} from '#utils/domain/tableColumns';
import {
    type GoApiResponse,
    type GoApiUrlQuery,
    useRequest,
} from '#utils/restRequest';
import urlParam from '#utils/urlParam';

import i18n from './i18n.json';

type AppealResponse = GoApiResponse<'/api/v2/appeal/'>;
type AppealQueryParams = GoApiUrlQuery<'/api/v2/appeal/'>;
type AppealListItem = NonNullable<AppealResponse['results']>[number];

type GlobalEnumsResponse = GoApiResponse<'/api/v2/global-enums/'>;
type AppealTypeOption = NonNullable<GlobalEnumsResponse['api_appeal_type']>[number];

const appealKeySelector = (appeal: AppealListItem) => appeal.id;
const appealTypeKeySelector = (option: AppealTypeOption) => option.key;
const appealTypeLabelSelector = (option: AppealTypeOption) => option.value;

interface AppealFilter {
    startDateAfter?: string;
    startDateBefore?: string;
    appealType?: AppealTypeOption['key'];
    disasterType?: number;
    region?: Region;
    country?: number;
    hasEvent?: boolean;
}

const appealUrlParams: UrlParams<AppealFilter> = {
    appealType: urlParam.oneOf('atype', appealTypeKeyList),
    disasterType: urlParam.number('dtype'),
    region: urlParam.oneOf('region', regionKeyList),
    country: urlParam.number('country'),
    hasEvent: urlParam.flag('has_event'),
};

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const filterState = useFilterState<AppealFilter>({
        filter: {},
        urlParams: appealUrlParams,
        ordering: { name: 'start_date', direction: 'dsc' },
        pageSize: 10,
    });
    const {
        sortState,
        ordering,
        limit,
        offset,
        rawFilter,
        filter,
        setFilterField,
    } = filterState;
    const alert = useAlert();
    const getRouteHref = useRouteHref();

    const { api_appeal_type: appealTypeOptions } = useGlobalEnums();

    const query = useMemo<AppealQueryParams>(
        () => ({
            limit,
            offset,
            ordering: getOrderingWithFallback(ordering, ['-start_date', '-id']),
            atype: filter.appealType,
            dtype: filter.disasterType,
            country: isDefined(filter.country) ? [filter.country] : undefined,
            region: isDefined(filter.region) ? [filter.region] : undefined,
            start_date__gte: filter.startDateAfter,
            start_date__lte: filter.startDateBefore,
            has_event: filter.hasEvent,
            needs_confirmation: filter.hasEvent ? false : undefined,
        }),
        [
            limit,
            offset,
            ordering,
            filter,
        ],
    );
    const {
        pending: appealsPending,
        response: appealsResponse,
    } = useRequest({
        url: '/api/v2/appeal/',
        preserveResponse: true,
        query,
    });

    const columns = useMemo(
        () => ([
            createDateColumn<AppealListItem, string>(
                'start_date',
                strings.allAppealsStartDate,
                (item) => item.start_date,
                { sortable: true },
            ),
            createStringColumn<AppealListItem, string>(
                'atype',
                strings.allAppealsType,
                (item) => item.atype_display,
                {
                    sortable: true,
                    width: 'sm',
                },
            ),
            createAppealCodeColumn<AppealListItem, string>(
                'code',
                strings.allAppealsCode,
                (item) => item.code,
            ),
            createEventColumn<AppealListItem, string>(
                'operation',
                strings.allAppealsOperation,
                (item) => item.name,
                (item) => item.event,
                getRouteHref,
                { sortable: true },
            ),
            createDisasterTypeColumn<AppealListItem, string>(
                'dtype',
                strings.allAppealsDisasterType,
                (item) => item.dtype?.name,
                { sortable: true },
            ),
            createBudgetColumn<AppealListItem, string>(
                'amount_requested',
                strings.allAppealsRequestedAmount,
                (item) => item.amount_requested,
                { sortable: true },
            ),
            createElementColumn<AppealListItem, string, ProgressBarProps>(
                'amount_funded',
                strings.allAppealsFundedAmount,
                ProgressBar,
                (_, item) => ({
                    value: getPercentage(item.amount_funded, item.amount_requested),
                    totalValue: 100,
                    variant: 'primary',
                    withPercentage: true,
                }),
                {
                    sortable: true,
                    width: 'sm',
                },
            ),
            createCountryColumn<AppealListItem, string>(
                'country',
                strings.allAppealsCountry,
                (item) => item.country,
                getRouteHref,
            ),
        ]),
        [
            getRouteHref,
            strings.allAppealsStartDate,
            strings.allAppealsType,
            strings.allAppealsCode,
            strings.allAppealsOperation,
            strings.allAppealsDisasterType,
            strings.allAppealsRequestedAmount,
            strings.allAppealsFundedAmount,
            strings.allAppealsCountry,
        ],
    );

    const heading = resolveToComponent(
        strings.allAppealsHeading,
        { numAppeals: <NumberDisplay value={appealsResponse?.count} /> },
    );

    const [
        pendingExport,
        progress,
        triggerExportStart,
    ] = useRecursiveCsvExport({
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
            saveAs(blob, 'all-appeals.csv');
        },
    });

    const handleExportClick = useCallback(
        () => {
            if (!appealsResponse?.count) {
                return;
            }
            triggerExportStart(
                '/api/v2/appeal/',
                appealsResponse.count,
                query,
            );
        },
        [appealsResponse, triggerExportStart, query],
    );

    return (
        <Page
            title={strings.allAppealsTitle}
            heading={heading}
        >
            <Section
                filterBar={(
                    <FilterBar
                        actions={(
                            <ExportButton
                                onClick={handleExportClick}
                                progress={progress}
                                pendingExport={pendingExport}
                                totalCount={appealsResponse?.count}
                            />
                        )}
                    >
                        <DateInput
                            name="startDateAfter"
                            label={strings.allAppealsFilterStartDateAfter}
                            onChange={setFilterField}
                            value={rawFilter.startDateAfter}
                        />
                        <DateInput
                            name="startDateBefore"
                            label={strings.allAppealsFilterStartDateBefore}
                            onChange={setFilterField}
                            value={rawFilter.startDateBefore}
                        />
                        <SelectInput
                            placeholder={strings.allAppealsFilterAppealsPlaceholder}
                            label={strings.allAppealsType}
                            name="appealType"
                            value={rawFilter.appealType}
                            onChange={setFilterField}
                            keySelector={appealTypeKeySelector}
                            labelSelector={appealTypeLabelSelector}
                            options={appealTypeOptions}
                        />
                        <DisasterTypeSelectInput
                            placeholder={strings.allAppealsFilterDisastersPlaceholder}
                            label={strings.allAppealsDisasterType}
                            name="disasterType"
                            value={rawFilter.disasterType}
                            onChange={setFilterField}
                        />
                        <RegionSelectInput
                            placeholder={strings.allAppealsFilterRegionPlaceholder}
                            label={strings.allAppealsRegion}
                            name="region"
                            value={rawFilter.region}
                            onChange={setFilterField}
                        />
                        <CountrySelectInput
                            placeholder={strings.allAppealsFilterCountryPlaceholder}
                            label={strings.allAppealsCountry}
                            name="country"
                            value={rawFilter.country}
                            onChange={setFilterField}
                        />
                    </FilterBar>
                )}
                list={{
                    state: filterState,
                    response: appealsResponse,
                    pending: appealsPending,
                }}
            >
                <Table
                    caption={strings.allAppealsTitle}
                    columns={columns}
                    keySelector={appealKeySelector}
                    data={appealsResponse?.results?.filter(isDefined)}
                    sorting={sortState.sorting}
                    onSortingChange={sortState.setSorting}
                />
            </Section>
        </Page>
    );
}

Component.displayName = 'AllAppeals';
