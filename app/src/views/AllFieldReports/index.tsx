import {
    useCallback,
    useMemo,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createDateColumn,
    DateInput,
    FilterBar,
    NumberDisplay,
    Section,
    Table,
} from '@ifrc-go/ui/next';
import {
    numericIdSelector,
    resolveToComponent,
} from '@ifrc-go/ui/utils';
import { saveAs } from 'file-saver';
import Papa from 'papaparse';

import CountrySelectInput from '#components/next/domain/CountrySelectInput';
import DisasterTypeSelectInput from '#components/next/domain/DisasterTypeSelectInput';
import ExportButton from '#components/next/domain/ExportButton';
import RegionSelectInput from '#components/next/domain/RegionSelectInput';
import Page from '#components/next/Page';
import { type components } from '#generated/types';
import useRouteHref from '#hooks/domain/useRouteHref';
import useAlert from '#hooks/useAlert';
import useFilterState, { type UrlParams } from '#hooks/useFilterState';
import useRecursiveCsvExport from '#hooks/useRecursiveCsvRequest';
import { regionKeyList } from '#utils/constants';
import {
    createCountryListColumn,
    createDisasterTypeColumn,
    createEventColumn,
    createTitleLinkColumn,
} from '#utils/domain/tableColumns';
import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';
import urlParam from '#utils/urlParam';

import i18n from './i18n.json';

type FieldReportResponse = GoApiResponse<'/api/v2/field-report/'>;
type FieldReportListItem = NonNullable<FieldReportResponse['results']>[number];

type RegionOption = components<'read'>['schemas']['ApiRegionNameEnum'];

interface FieldReportFilter {
    createdDateAfter?: string;
    createdDateBefore?: string;
    disasterType?: number;
    country?: number;
    region?: RegionOption['key'];
}

const fieldReportUrlParams: UrlParams<FieldReportFilter> = {
    disasterType: urlParam.number('dtype'),
    country: urlParam.number('country'),
    region: urlParam.oneOf('region', regionKeyList),
};

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const filterState = useFilterState<FieldReportFilter>({
        filter: {},
        urlParams: fieldReportUrlParams,
        pageSize: 15,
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

    const columns = useMemo(
        () => ([
            createDateColumn<FieldReportListItem, number>(
                'created_at',
                strings.allFieldReportsCreatedAt,
                (item) => item.start_date,
                { sortable: true },
            ),
            createTitleLinkColumn<FieldReportListItem, number>(
                'summary',
                strings.allFieldReportsName,
                (item) => item.summary,
                (item) => getRouteHref({
                    to: 'fieldReportDetails',
                    urlParams: { fieldReportId: item.id },
                }),
                { sortable: true },
            ),
            createEventColumn<FieldReportListItem, number>(
                'event_name',
                strings.allFieldReportsEmergency,
                (item) => item.event_details?.name,
                (item) => item.event,
                getRouteHref,
            ),
            createDisasterTypeColumn<FieldReportListItem, number>(
                'dtype',
                strings.allFieldReportsDisasterType,
                (item) => item.dtype_details?.name,
                { sortable: true },
            ),
            createCountryListColumn<FieldReportListItem, number>(
                'countries',
                strings.allFieldReportsCountries,
                (item) => item.countries_details,
            ),
        ]),
        [
            getRouteHref,
            strings.allFieldReportsCreatedAt,
            strings.allFieldReportsName,
            strings.allFieldReportsEmergency,
            strings.allFieldReportsDisasterType,
            strings.allFieldReportsCountries,
        ],
    );

    const query = useMemo(() => ({
        limit,
        offset,
        ordering,
        dtype: filter.disasterType,
        countries__in: filter.country,
        regions__in: filter.region,
        created_at__gte: filter.createdDateAfter,
        created_at__lte: filter.createdDateBefore,
    }), [
        limit,
        offset,
        ordering,
        filter,
    ]);

    const {
        pending: fieldReportPending,
        response: fieldReportResponse,
    } = useRequest({
        url: '/api/v2/field-report/',
        preserveResponse: true,
        query,
    });

    const heading = resolveToComponent(
        strings.allFieldReportsHeading,
        { numFieldReports: <NumberDisplay value={fieldReportResponse?.count} /> },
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
            saveAs(blob, 'field-reports.csv');
        },
    });

    const handleExportClick = useCallback(
        () => {
            if (!fieldReportResponse?.count) {
                return;
            }
            triggerExportStart(
                '/api/v2/field-report/',
                fieldReportResponse.count,
                query,
            );
        },
        [fieldReportResponse, triggerExportStart, query],
    );

    return (
        <Page
            title={strings.allFieldReportsTitle}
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
                                totalCount={fieldReportResponse?.count}
                            />
                        )}
                    >
                        <DateInput
                            name="createdDateAfter"
                            label={strings.allFieldReportsFilterCreatedDateAfter}
                            onChange={setFilterField}
                            value={rawFilter.createdDateAfter}
                        />
                        <DateInput
                            name="createdDateBefore"
                            label={strings.allFieldReportsFilterCreatedDateBefore}
                            onChange={setFilterField}
                            value={rawFilter.createdDateBefore}
                        />
                        <DisasterTypeSelectInput
                            placeholder={strings.allFieldReportsFilterDisastersPlaceholder}
                            label={strings.allFieldReportsDisasterType}
                            name="disasterType"
                            value={rawFilter.disasterType}
                            onChange={setFilterField}
                        />
                        <CountrySelectInput
                            placeholder={strings.allFieldReportsFilterCountryPlaceholder}
                            label={strings.allFieldReportsCountry}
                            name="country"
                            value={rawFilter.country}
                            onChange={setFilterField}
                        />
                        <RegionSelectInput
                            placeholder={strings.allFieldReportsFilterRegionPlaceholder}
                            label={strings.allFieldReportsRegions}
                            name="region"
                            value={rawFilter.region}
                            onChange={setFilterField}
                        />
                    </FilterBar>
                )}
                list={{
                    state: filterState,
                    response: fieldReportResponse,
                    pending: fieldReportPending,
                }}
            >
                <Table
                    caption={strings.allFieldReportsTitle}
                    columns={columns}
                    keySelector={numericIdSelector}
                    data={fieldReportResponse?.results}
                    sorting={sortState.sorting}
                    onSortingChange={sortState.setSorting}
                />
            </Section>
        </Page>
    );
}

Component.displayName = 'AllFieldReports';
