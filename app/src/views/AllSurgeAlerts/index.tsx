import {
    useCallback,
    useMemo,
    useState,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createDateColumn,
    createStringColumn,
    FilterBar,
    NumberDisplay,
    Section,
    Table,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    formatDate,
    getDuration,
    numericIdSelector,
    resolveToComponent,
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
import Page from '#components/next/Page';
import useRouteHref from '#hooks/domain/useRouteHref';
import useAlert from '#hooks/useAlert';
import useFilterState, { type UrlParams } from '#hooks/useFilterState';
import useRecursiveCsvExport from '#hooks/useRecursiveCsvRequest';
import { SURGE_ALERT_STATUS_CLOSED } from '#utils/constants';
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

type SurgeResponse = GoApiResponse<'/api/v2/surge_alert/'>;
type SurgeListItem = NonNullable<SurgeResponse['results']>[number];

type TableKey = number;
const nowTimestamp = new Date().getTime();

function getPositionString(alert: SurgeListItem) {
    if (isNotDefined(alert.molnix_id)) {
        return alert.message;
    }

    return alert.message?.split(',')[0];
}

function getMolnixKeywords(molnixTags: SurgeListItem['molnix_tags']) {
    return molnixTags
        .map((tag) => tag.name)
        .filter((tag) => !tag.startsWith('OP-'))
        .filter((tag) => !['Nosuitable', 'NotSurge', 'OpsChange'].includes(tag))
        .join(', ');
}

interface SurgeAlertFilter {
    country?: number;
    event?: number;
    position?: string;
    keywords?: string;
}

const surgeAlertUrlParams: UrlParams<SurgeAlertFilter> = {
    country: urlParam.number('country'),
    event: urlParam.number('event'),
    position: urlParam.text('position'),
    keywords: urlParam.text('keywords'),
};

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const filterState = useFilterState<SurgeAlertFilter>({
        filter: {},
        urlParams: surgeAlertUrlParams,
        pageSize: 15,
    });
    const {
        limit,
        offset,
        rawFilter,
        filter,
        setFilterField,
    } = filterState;
    const getRouteHref = useRouteHref();

    const [eventOptions, setEventOptions] = useState<
        EventItem[] | undefined | null
    >([]);

    const surgeAlertQuery = useMemo(
        () => ({
            event: filter.event,
            country: filter.country,
            // NOTE: the URL keeps the text as typed so that the input can show it
            message__icontains: filter.position?.trim() || undefined,
            molnix_tag_name: filter.keywords?.trim() || undefined,
            // FIXME: this should come from useFilterState
            ordering: 'molnix_status,-opens',
        }),
        [filter],
    );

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
            };

            setEventOptions((prevOptions) => ([
                ...prevOptions ?? [],
                newOption,
            ]));
        },
    });

    const {
        response: surgeResponse,
        pending: surgeResponsePending,
    } = useRequest({
        url: '/api/v2/surge_alert/',
        preserveResponse: true,
        query: {
            limit,
            offset,
            ...surgeAlertQuery,
        },
    });

    const alert = useAlert();

    const columns = useMemo(
        () => ([
            createDateColumn<SurgeListItem, TableKey>(
                'opens',
                strings.surgeAlertDate,
                (item) => item.opens,
            ),
            createStringColumn<SurgeListItem, TableKey>(
                'duration',
                strings.surgeAlertDuration,
                (item) => {
                    if (isNotDefined(item.start) || isNotDefined(item.end)) {
                        return undefined;
                    }

                    const startDate = new Date(item.start);
                    const endDate = new Date(item.end);
                    const duration = getDuration(startDate, endDate);

                    return duration;
                },
                { width: 'xs' },
            ),
            createStringColumn<SurgeListItem, TableKey>(
                'start',
                strings.surgeAlertStartDate,
                (item) => {
                    const startDate = isDefined(item.start) ? new Date(item.start) : undefined;

                    if (isDefined(startDate)) {
                        if (item.molnix_status === SURGE_ALERT_STATUS_CLOSED) {
                            return formatDate(startDate);
                        }

                        const dateStarted = startDate.getTime() < nowTimestamp
                            ? strings.surgeAlertImmediately
                            : formatDate(startDate);

                        return dateStarted;
                    }
                    return undefined;
                },
                { width: 'xs' },
            ),
            createStringColumn<SurgeListItem, TableKey>(
                'message',
                strings.surgeAlertPosition,
                (item) => getPositionString(item),
                { stretch: true },
            ),
            createStringColumn<SurgeListItem, TableKey>(
                'molnix_tags',
                strings.surgeAlertKeywords,
                (item) => getMolnixKeywords(item.molnix_tags),
                { width: 'md' },
            ),
            createEventColumn<SurgeListItem, TableKey>(
                'event',
                strings.surgeAlertEmergency,
                (item) => item.event?.name,
                (item) => item.event?.id,
                getRouteHref,
            ),
            createCountryColumn<SurgeListItem, TableKey>(
                'country',
                strings.surgeAlertCountry,
                (item) => item.country,
                getRouteHref,
            ),
            createStringColumn<SurgeListItem, TableKey>(
                'molnix_status',
                strings.surgeAlertStatus,
                (item) => item.molnix_status_display,
                { width: 'xs' },
            ),
        ]),
        [
            getRouteHref,
            strings.surgeAlertImmediately,
            strings.surgeAlertDate,
            strings.surgeAlertDuration,
            strings.surgeAlertStartDate,
            strings.surgeAlertPosition,
            strings.surgeAlertKeywords,
            strings.surgeAlertEmergency,
            strings.surgeAlertCountry,
            strings.surgeAlertStatus,
        ],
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
            saveAs(blob, 'surge-alerts.csv');
        },
    });

    const handleExportClick = useCallback(
        () => {
            if (!surgeResponse?.count) {
                return;
            }
            triggerExportStart(
                '/api/v2/surge_alert/',
                surgeResponse.count,
                surgeAlertQuery,
            );
        },
        [surgeResponse, triggerExportStart, surgeAlertQuery],
    );

    const heading = resolveToComponent(
        strings.allSurgeAlertsHeading,
        { numSurgeAlerts: <NumberDisplay value={surgeResponse?.count} /> },
    );

    return (
        <Page
            title={strings.allSurgeAlertsTitle}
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
                                totalCount={surgeResponse?.count}
                            />
                        )}
                    >
                        <CountrySelectInput
                            name="country"
                            label={strings.countryFilterLabel}
                            value={rawFilter.country}
                            onChange={setFilterField}
                        />
                        <EventSearchSelectInput
                            name="event"
                            label={strings.eventFilterLabel}
                            value={rawFilter.event}
                            onChange={setFilterField}
                            options={eventOptions}
                            onOptionsChange={setEventOptions}
                            countryId={rawFilter.country}
                        />
                        <TextInput
                            name="position"
                            label={strings.positionFilterLabel}
                            value={rawFilter.position}
                            onChange={setFilterField}
                        />
                        <TextInput
                            name="keywords"
                            label={strings.keywordsFilterLabel}
                            value={rawFilter.keywords}
                            onChange={setFilterField}
                        />
                    </FilterBar>
                )}
                list={{
                    state: filterState,
                    response: surgeResponse,
                    pending: surgeResponsePending,
                }}
            >
                <Table
                    caption={strings.allSurgeAlertsTitle}
                    data={surgeResponse?.results}
                    columns={columns}
                    keySelector={numericIdSelector}
                />
            </Section>
        </Page>
    );
}

Component.displayName = 'AllSurgeAlerts';
