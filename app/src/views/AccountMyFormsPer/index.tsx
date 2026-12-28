import {
    useCallback,
    useMemo,
    useState,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createActionColumn,
    createDateColumn,
    createNumberColumn,
    createStringColumn,
    FilterBar,
    Section,
    Table,
} from '@ifrc-go/ui/next';
import { numericIdSelector } from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import CountrySelectInput from '#components/next/domain/CountrySelectInput';
import RegionSelectInput, { type RegionOption } from '#components/next/domain/RegionSelectInput';
import Link from '#components/next/Link';
import WikiLink from '#components/next/WikiLink';
import useRouteHref from '#hooks/domain/useRouteHref';
import useFilterState from '#hooks/useFilterState';
import { createCountryColumn } from '#utils/domain/tableColumns';
import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';

import PerTableActions, { type Props as PerTableActionsProps } from './PerTableActions';

import i18n from './i18n.json';

type AggregatedPerProcessStatusResponse = GoApiResponse<'/api/v2/aggregated-per-process-status/'>;
type PerProcessStatusItem = NonNullable<AggregatedPerProcessStatusResponse['results']>[number];

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const filterState = useFilterState<{
        region?: RegionOption['key'],
        country?: number,
    }>({
        filter: {},
        ordering: { name: 'date_of_assessment', direction: 'dsc' },
        pageSize: 10,
    });
    const {
        sortState,
        ordering,
        rawFilter,
        filter,
        setFilterField,
        limit,
        offset,
    } = filterState;

    const {
        pending: aggregatedStatusPending,
        response: aggregatedStatusResponse,
    } = useRequest({
        url: '/api/v2/aggregated-per-process-status/',
        preserveResponse: true,
        query: {
            ordering,
            country: isDefined(filter.country) ? [filter.country] : undefined,
            region: filter.region,
            limit,
            offset,
        },
    });

    const [expandedKey, setExpandedKey] = useState<number | undefined>();
    const expandedRow = aggregatedStatusResponse?.results?.find(
        (row) => row.id === expandedKey,
    );

    const { response: countryStatusResponse } = useRequest({
        skip: isNotDefined(expandedRow),
        url: '/api/v2/per-process-status/',
        query: {
            country: expandedRow?.country
                ? [expandedRow.country]
                : undefined,
            limit: 9999,
        },
    });

    // NOTE: one row at a time, since its earlier processes are requested by its country
    const handleExpandedKeysChange = useCallback(
        (keys: number[]) => {
            setExpandedKey(keys.find((key) => key !== expandedKey));
        },
        [setExpandedKey, expandedKey],
    );

    const hasEarlierProcesses = useCallback(
        (row: PerProcessStatusItem) => (row.assessment_number ?? 0) > 1,
        [],
    );

    // NOTE: a country's earlier processes load when its row is expanded; right
    // after a switch, the response is still that of the previous country
    const getSubRows = useCallback(
        (row: PerProcessStatusItem) => {
            if (row.id !== expandedKey) {
                return undefined;
            }
            return countryStatusResponse?.results?.filter(
                (subRow) => subRow.country === row.country && subRow.id !== row.id,
            );
        },
        [expandedKey, countryStatusResponse],
    );

    const getRouteHref = useRouteHref();

    const columns = useMemo(
        () => ([
            createCountryColumn<PerProcessStatusItem, number>(
                'country',
                strings.tableCountryTitle,
                (item) => item.country_details,
                getRouteHref,
                {
                    countryPage: {
                        to: 'countryPreparedness',
                        urlParamsSelector: (item) => ({ perId: item.id }),
                    },
                },
            ),
            createDateColumn<PerProcessStatusItem, number>(
                'date_of_assessment',
                strings.tableStartDateTitle,
                (item) => item.date_of_assessment,
                { sortable: true },
            ),
            createNumberColumn<PerProcessStatusItem, number>(
                'assessment_number',
                strings.tablePerCycleTitle,
                (item) => item.assessment_number,
            ),
            createStringColumn<PerProcessStatusItem, number>(
                'phase',
                strings.tablePerPhaseTitle,
                (item) => (isDefined(item.phase) ? `${item.phase} - ${item.phase_display}` : undefined),
                { sortable: true },
            ),
            createActionColumn<PerProcessStatusItem, number, PerTableActionsProps>(
                'actions',
                {
                    renderer: PerTableActions,
                    rendererParams: (perId, statusItem) => ({
                        perId,
                        phase: statusItem.phase,
                        phaseDisplay: statusItem.phase_display,
                        country: statusItem.country_details.name ?? '--',
                    }),
                },
            ),
        ]),
        [
            getRouteHref,
            strings.tableCountryTitle,
            strings.tableStartDateTitle,
            strings.tablePerCycleTitle,
            strings.tablePerPhaseTitle,
        ],
    );

    return (
        <Section
            heading={strings.processStatusTitle}
            actions={(
                <>
                    <Link
                        to="newPerOverviewForm"
                        variant="primary"
                    >
                        {strings.newProcessButtonLabel}
                    </Link>
                    <WikiLink
                        pathName="user_guide/Preparedness#register-or-update-a-per-process"
                    />
                </>
            )}
            filterBar={(
                <FilterBar>
                    <RegionSelectInput
                        name="region"
                        ariaLabel={strings.filterRegionLabel}
                        placeholder={strings.allRegions}
                        value={rawFilter.region}
                        onChange={setFilterField}
                        disabled={isDefined(rawFilter.country)}
                    />
                    <CountrySelectInput
                        name="country"
                        ariaLabel={strings.filterCountryLabel}
                        placeholder={strings.allCountries}
                        value={rawFilter.country}
                        onChange={setFilterField}
                        disabled={isDefined(rawFilter.region)}
                    />
                </FilterBar>
            )}
            list={{
                state: filterState,
                response: aggregatedStatusResponse,
                pending: aggregatedStatusPending,
            }}
        >
            <Table
                caption={strings.processStatusTitle}
                columns={columns}
                keySelector={numericIdSelector}
                data={aggregatedStatusResponse?.results}
                sorting={sortState.sorting}
                onSortingChange={sortState.setSorting}
                getSubRows={getSubRows}
                hasSubRows={hasEarlierProcesses}
                expandedKeys={isDefined(expandedKey) ? [expandedKey] : []}
                onExpandedKeysChange={handleExpandedKeysChange}
            />
        </Section>
    );
}

Component.displayName = 'AccountPerForms';
