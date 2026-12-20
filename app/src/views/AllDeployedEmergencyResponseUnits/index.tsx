import {
    useCallback,
    useMemo,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createNumberColumn,
    createStringColumn,
    FilterBar,
    Section,
    SelectInput,
    Table,
} from '@ifrc-go/ui/next';
import {
    numericIdSelector,
    resolveToComponent,
} from '@ifrc-go/ui/utils';
import {
    isNotDefined,
    listToMap,
} from '@togglecorp/fujs';
import { saveAs } from 'file-saver';
import Papa from 'papaparse';

import ExportButton from '#components/next/domain/ExportButton';
import Page from '#components/next/Page';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import useRouteHref from '#hooks/domain/useRouteHref';
import useAlert from '#hooks/useAlert';
import useFilterState from '#hooks/useFilterState';
import useRecursiveCsvExport from '#hooks/useRecursiveCsvRequest';
import {
    createCountryColumn,
    createEventColumn,
} from '#utils/domain/tableColumns';
import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';

import i18n from './i18n.json';

type EruTableItem = NonNullable<GoApiResponse<'/api/v2/eru/'>['results']>[number];
type GlobalEnumsResponse = GoApiResponse<'/api/v2/global-enums/'>;
type EruTypeOption = NonNullable<GlobalEnumsResponse['deployments_eru_type']>[number];

function eruTypeKeySelector(option: EruTypeOption) {
    return option.key;
}
function eruTypeLabelSelector(option: EruTypeOption) {
    return option.value;
}

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const filterState = useFilterState<{
        eruType?: EruTypeOption['key']
    }>({
        filter: {},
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

    const alert = useAlert();
    const getRouteHref = useRouteHref();
    const {
        deployments_eru_type: eruTypeOptions,
    } = useGlobalEnums();

    // FIXME: Add types
    const query = useMemo(() => ({
        limit,
        offset,
        ordering,
        deployed_to__isnull: false,
        type: filter.eruType,
    }), [
        limit,
        offset,
        ordering,
        filter,
    ]);

    const {
        response: eruResponse,
        pending: eruPending,
    } = useRequest({
        url: '/api/v2/eru/',
        preserveResponse: true,
        query,
    });

    const columns = useMemo(
        () => {
            const eruTypes = listToMap(
                eruTypeOptions,
                (item) => item.key,
                (item) => item.value,
            );
            const getEruType = (id: EruTableItem['type']) => {
                if (isNotDefined(id) || isNotDefined(eruTypes)) {
                    return undefined;
                }
                return eruTypes[id];
            };

            return [
                createStringColumn<EruTableItem, number>(
                    'eru_owner__national_society_country__society_name',
                    strings.eruTableName,
                    (item) => item.eru_owner.national_society_country.society_name
                        ?? item.eru_owner.national_society_country.name,
                    { sortable: true },
                ),
                createStringColumn<EruTableItem, number>(
                    'type',
                    strings.eruTableType,
                    (item) => getEruType(item.type),
                    { sortable: true },
                ),
                createNumberColumn<EruTableItem, number>(
                    'units',
                    strings.eruTablePersonnel,
                    (item) => item.units,
                    { sortable: true },
                ),
                createNumberColumn<EruTableItem, number>(
                    'equipment_units',
                    strings.eruTableEquipment,
                    (item) => item.equipment_units,
                    { sortable: true },
                ),
                createCountryColumn<EruTableItem, number>(
                    'deployed_to__society_name',
                    strings.eruTableCountry,
                    (item) => item.deployed_to,
                    getRouteHref,
                    { sortable: true },
                ),
                createEventColumn<EruTableItem, number>(
                    'event__name',
                    strings.eruTableEmergency,
                    (item) => item.event?.name,
                    (item) => item.event?.id,
                    getRouteHref,
                    { sortable: true },
                ),
            ];
        },
        [
            eruTypeOptions,
            getRouteHref,
            strings.eruTableName,
            strings.eruTableType,
            strings.eruTablePersonnel,
            strings.eruTableEquipment,
            strings.eruTableCountry,
            strings.eruTableEmergency,
        ],
    );

    const heading = resolveToComponent(
        strings.containerHeading,
        { count: eruResponse?.count ?? 0 },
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
            saveAs(blob, 'deployed-erus.csv');
        },
    });

    const handleExportClick = useCallback(
        () => {
            if (!eruResponse?.count) {
                return;
            }
            triggerExportStart(
                '/api/v2/eru/',
                eruResponse.count,
                query,
            );
        },
        [eruResponse, triggerExportStart, query],
    );

    return (
        <Page>
            <Section
                heading={heading}
                filterBar={(
                    <FilterBar
                        actions={(
                            <ExportButton
                                onClick={handleExportClick}
                                progress={progress}
                                pendingExport={pendingExport}
                                totalCount={eruResponse?.count}
                            />
                        )}
                    >
                        <SelectInput
                            placeholder={strings.eruTableFilterTypePlaceholder}
                            label={strings.eruFilterType}
                            name="eruType"
                            value={rawFilter.eruType}
                            onChange={setFilterField}
                            keySelector={eruTypeKeySelector}
                            labelSelector={eruTypeLabelSelector}
                            options={eruTypeOptions}
                        />
                    </FilterBar>
                )}
                list={{
                    state: filterState,
                    response: eruResponse,
                    pending: eruPending,
                }}
            >
                <Table
                    caption={heading}
                    data={eruResponse?.results}
                    keySelector={numericIdSelector}
                    columns={columns}
                    sorting={sortState.sorting}
                    onSortingChange={sortState.setSorting}
                />
            </Section>
        </Page>
    );
}

Component.displayName = 'AllDeployedEmergencyResponseUnits';
