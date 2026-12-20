import {
    useCallback,
    useMemo,
    useState,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createDateColumn,
    createLinkColumn,
    createStringColumn,
    DateInput,
    FilterBar,
    Section,
    Table,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    numericIdSelector,
    resolveToComponent,
    toDateTimeString,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';
import { saveAs } from 'file-saver';
import Papa from 'papaparse';

import CountrySelectInput from '#components/next/domain/CountrySelectInput';
import EventSearchSelectInput, { type EventItem } from '#components/next/domain/EventSearchSelectInput';
import ExportButton from '#components/next/domain/ExportButton';
import NationalSocietySelectInput from '#components/next/domain/NationalSocietySelectInput';
import Page from '#components/next/Page';
import useRouteHref from '#hooks/domain/useRouteHref';
import useAlert from '#hooks/useAlert';
import useFilterState, { type UrlParams } from '#hooks/useFilterState';
import useRecursiveCsvExport from '#hooks/useRecursiveCsvRequest';
import { getOrderingWithFallback } from '#utils/common';
import { COUNTRY_RECORD_TYPE_REGION } from '#utils/constants';
import { countryIdToRegionIdMap } from '#utils/domain/country';
import {
    createCountryColumn,
    createEventColumn,
} from '#utils/domain/tableColumns';
import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';
import urlParam from '#utils/urlParam';

import i18n from './i18n.json';

type PersonnelTableItem = NonNullable<GoApiResponse<'/api/v2/personnel/'>['results']>[number];

interface PersonnelFilter {
    startDateAfter?: string;
    startDateBefore?: string;
    type?: string;
    role?: string;
    deployingParty?: number;
    deployedTo?: number;
    event?: number;
}

const personnelUrlParams: UrlParams<PersonnelFilter> = {
    role: urlParam.text('role'),
    deployingParty: urlParam.number('country'),
    deployedTo: urlParam.number('country2'),
    event: urlParam.number('event'),
};

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const filterState = useFilterState<PersonnelFilter>({
        filter: {},
        urlParams: personnelUrlParams,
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

    const [eventOptions, setEventOptions] = useState<
        EventItem[] | undefined | null
    >([]);

    useRequest({
        skip: isNotDefined(rawFilter.event)
            || (!!eventOptions?.find((event) => event.id === rawFilter.event)),
        url: '/api/v2/event/{id}/',
        pathVariables: isDefined(rawFilter.event) ? {
            id: rawFilter.event,
        } : undefined,
        onSuccess: (response) => {
            if (isNotDefined(response)) {
                return;
            }

            const {
                id,
                dtype,
                name,
            } = response;

            if (isNotDefined(id) || isNotDefined(dtype) || isNotDefined(name)) {
                return;
            }

            const newOption = {
                id,
                dtype: {
                    id: dtype,
                    translation_module_original_language: 'en' as const,
                    name: undefined,
                    summary: undefined,
                },
                name,
            } satisfies EventItem;

            setEventOptions((prevOptions) => ([
                ...prevOptions ?? [],
                newOption,
            ]));
        },
    });

    const query = useMemo(() => ({
        limit,
        offset,
        ordering: getOrderingWithFallback(ordering, ['-start_date']),
        // FIXME: The server does not support date string
        start_date__gte: toDateTimeString(filter.startDateAfter),
        start_date__lte: toDateTimeString(filter.startDateBefore),
        type: filter.type,
        // NOTE: the URL keeps the text as typed so that the input can show it
        role__icontains: filter.role?.trim() || undefined,
        country_from: filter.deployingParty,
        country_to: filter.deployedTo,
        event_deployed_to: filter.event,
    }), [
        limit,
        offset,
        ordering,
        filter,
    ]);

    const {
        response: personnelResponse,
        pending: personnelPending,
    } = useRequest({
        url: '/api/v2/personnel/',
        preserveResponse: true,
        query,
    });

    const columns = useMemo(
        () => {
            const getTypeName = (type: PersonnelTableItem['type']) => {
                if (type === 'rr') {
                    return strings.rapidResponse;
                }
                return type.toUpperCase();
            };

            return [
                createDateColumn<PersonnelTableItem, number>(
                    'start_date',
                    strings.personnelTableStartDate,
                    (item) => item.start_date,
                    { sortable: true },
                ),
                createDateColumn<PersonnelTableItem, number>(
                    'end_date',
                    strings.personnelTableEndDate,
                    (item) => item.end_date,
                    { sortable: true },
                ),
                createStringColumn<PersonnelTableItem, number>(
                    'name',
                    strings.personnelTableName,
                    (item) => item.name,
                    {
                        sortable: true,
                        width: 'sm',
                    },
                ),
                createStringColumn<PersonnelTableItem, number>(
                    'role',
                    strings.personnelTablePosition,
                    (item) => item.role,
                    {
                        sortable: true,
                        stretch: true,
                    },
                ),
                createStringColumn<PersonnelTableItem, number>(
                    'type',
                    strings.personnelTableType,
                    (item) => getTypeName(item.type),
                    {
                        sortable: true,
                        width: 'sm',
                    },
                ),
                // NOTE: a deploying party can be a region, which links to the region
                createLinkColumn<PersonnelTableItem, number>(
                    'country_from',
                    strings.personnelTableDeployingParty,
                    (item) => (
                        item.country_from?.society_name
                        || item.country_from?.name
                    ),
                    (item) => {
                        if (isNotDefined(item.country_from)) {
                            return undefined;
                        }

                        const countryId = item.country_from.id;

                        if (item.country_from.record_type === COUNTRY_RECORD_TYPE_REGION) {
                            const regionId = isDefined(countryId)
                                ? countryIdToRegionIdMap[countryId]
                                : undefined;

                            return getRouteHref({
                                to: 'regionsLayout',
                                urlParams: { regionId },
                            });
                        }

                        return getRouteHref({
                            to: 'countriesLayout',
                            urlParams: { countryId },
                        });
                    },
                    { sortable: true },
                ),
                createCountryColumn<PersonnelTableItem, number>(
                    'country_to',
                    strings.personnelTableDeployedTo,
                    (item) => item.country_to,
                    getRouteHref,
                    { sortable: true },
                ),
                createEventColumn<PersonnelTableItem, number>(
                    'deployment__event_deployed_to',
                    strings.personnelTableEmergency,
                    (item) => item.deployment?.event_deployed_to?.name,
                    (item) => item.deployment?.event_deployed_to?.id,
                    getRouteHref,
                    { sortable: true },
                ),
            ];
        },
        [
            getRouteHref,
            strings.rapidResponse,
            strings.personnelTableStartDate,
            strings.personnelTableEndDate,
            strings.personnelTableName,
            strings.personnelTablePosition,
            strings.personnelTableType,
            strings.personnelTableDeployingParty,
            strings.personnelTableDeployedTo,
            strings.personnelTableEmergency,
        ],
    );

    const heading = resolveToComponent(
        strings.containerHeading,
        { count: personnelResponse?.count ?? 0 },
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
            saveAs(blob, 'all-deployed-personnel.csv');
        },
    });

    const handleExportClick = useCallback(
        () => {
            if (!personnelResponse?.count) {
                return;
            }
            triggerExportStart(
                '/api/v2/personnel/',
                personnelResponse.count,
                query,
            );
        },
        [personnelResponse, triggerExportStart, query],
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
                                totalCount={personnelResponse?.count}
                            />
                        )}
                    >
                        <DateInput
                            name="startDateAfter"
                            label={strings.allDeployedPersonnelFilterStartDateAfter}
                            onChange={setFilterField}
                            value={rawFilter.startDateAfter}
                        />
                        <DateInput
                            name="startDateBefore"
                            label={strings.allDeployedPersonnelFilterStartDateBefore}
                            onChange={setFilterField}
                            value={rawFilter.startDateBefore}
                        />
                        <TextInput
                            label={strings.personnelTablePosition}
                            name="role"
                            value={rawFilter.role}
                            onChange={setFilterField}
                        />
                        <NationalSocietySelectInput
                            label={strings.personnelTableDeployingParty}
                            name="deployingParty"
                            value={rawFilter.deployingParty}
                            onChange={setFilterField}
                        />
                        <CountrySelectInput
                            label={strings.personnelTableDeployedTo}
                            name="deployedTo"
                            value={rawFilter.deployedTo}
                            onChange={setFilterField}
                        />
                        <EventSearchSelectInput
                            name="event"
                            label={strings.personnelTableEmergency}
                            value={rawFilter.event}
                            onChange={setFilterField}
                            options={eventOptions}
                            onOptionsChange={setEventOptions}
                        />
                    </FilterBar>
                )}
                list={{
                    state: filterState,
                    response: personnelResponse,
                    pending: personnelPending,
                }}
            >
                <Table
                    caption={heading}
                    data={personnelResponse?.results}
                    keySelector={numericIdSelector}
                    columns={columns}
                    sorting={sortState.sorting}
                    onSortingChange={sortState.setSorting}
                />
            </Section>
        </Page>
    );
}

Component.displayName = 'AllDeployedPersonnel';
