import {
    useCallback,
    useMemo,
    useState,
} from 'react';
import { useParams } from 'react-router-dom';
import { DownloadFillIcon } from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    createActionColumn,
    createDateColumn,
    createStringColumn,
    DateDisplay,
    DateInput,
    Description,
    FilterBar,
    Image,
    InlineView,
    ListView,
    Pagination,
    Section,
    Table,
    TableActions,
    TabPage,
} from '@ifrc-go/ui/next';
import {
    numericIdSelector,
    resolveToString,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
    isTruthyString,
    listToGroupList,
    listToMap,
} from '@togglecorp/fujs';

import DocumentListItem from '#components/next/DocumentListItem';
import Link from '#components/next/Link';
import { adminUrl } from '#config';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import useRouteHref from '#hooks/domain/useRouteHref';
import useFilterState from '#hooks/useFilterState';
import { getOrderingWithFallback } from '#utils/common';
import {
    createCountryListColumn,
    createTitleColumn,
    createTitleLinkColumn,
} from '#utils/domain/tableColumns';
import { resolveUrl } from '#utils/resolveUrl';
import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';

import i18n from './i18n.json';

type EventResponse = GoApiResponse<'/api/v2/event/{id}/'>;
type FieldReportListItem = NonNullable<EventResponse['field_reports']>[number];
type AppealDocumentType = NonNullable<NonNullable<GoApiResponse<'/api/v2/appeal_document/'>>['results']>[number];

const PAGE_SIZE = 10;

interface DocumentActionsProps {
    href: string | null | undefined;
    downloadLabel: string;
}

function DocumentActions(props: DocumentActionsProps) {
    const {
        href,
        downloadLabel,
    } = props;

    return (
        <TableActions
            actions={(
                <Link
                    external
                    href={href}
                    variant="icon"
                    ariaLabel={downloadLabel}
                >
                    <DownloadFillIcon />
                </Link>
            )}
        />
    );
}

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const { emergencyId } = useParams<{ emergencyId: string }>();
    const getRouteHref = useRouteHref();

    const {
        pending: emergencyPending,
        response: emergencyResponse,
    } = useRequest({
        skip: isNotDefined(emergencyId),
        url: '/api/v2/event/{id}/',
        pathVariables: {
            id: Number(emergencyId),
        },
    });

    const {
        page: appealDocumentsPage,
        offset: appealDocumentsOffset,
        setPage: setAppealDocumentsPage,
        limit: appealDocumentsLimit,
        ordering: orderingAppealDocuments,
        sortState: sortStateAppealDocuments,
    } = useFilterState<object>({
        filter: {},
        ordering: { name: 'created_at', direction: 'dsc' },
        pageSize: PAGE_SIZE,
    });

    const {
        page: fieldReportsPage,
        setPage: setFieldReportsPage,
    } = useFilterState<object>({
        filter: {},
    });

    const { api_field_report_status: fieldReportStatusOptions } = useGlobalEnums();

    const {
        pending: situationReportsPending,
        response: situationReportsResponse,
    } = useRequest({
        skip: isNotDefined(emergencyResponse),
        url: '/api/v2/situation_report/',
        query: isDefined(emergencyResponse) ? {
            event: emergencyResponse.id,
            limit: 9999,
            ordering: '-is_pinned,-created_at',
        } : undefined, // TODO: we need to add search filter in server
    });

    // filtering by event means this no longer waits on the emergency response;
    // the section below is still gated on the emergency's appeals, so an event
    // without one never renders the result
    const {
        pending: appealDocumentsPending,
        response: appealDocumentsResponse,
    } = useRequest({
        skip: isNotDefined(emergencyId),
        url: '/api/v2/appeal_document/',
        query: {
            event_id: Number(emergencyId),
            limit: appealDocumentsLimit,
            offset: appealDocumentsOffset,
            ordering: getOrderingWithFallback(orderingAppealDocuments, ['-created_at']),
        },
    });

    const fieldReportsSliceStart = PAGE_SIZE * (fieldReportsPage - 1);
    const fieldReports = useMemo(
        () => emergencyResponse?.field_reports.slice(
            fieldReportsSliceStart,
            fieldReportsSliceStart + PAGE_SIZE,
        ),
        [emergencyResponse, fieldReportsSliceStart],
    );

    // NOTE: the header already names the country when the emergency and all
    // its reports are about the same one
    const emergencyCountryIds = emergencyResponse?.countries.map((country) => country.id) ?? [];
    const showFieldReportCountries = emergencyCountryIds.length !== 1
        || !!emergencyResponse?.field_reports.some((fieldReport) => (
            fieldReport.countries.some((country) => country.id !== emergencyCountryIds[0])
        ));

    const columns = useMemo(() => {
        const fieldReportStatusMap = listToMap(
            fieldReportStatusOptions ?? [],
            (option) => option.key,
            (option) => option.value,
        );

        return [
            createDateColumn<FieldReportListItem, number>(
                'created_at',
                strings.fieldReportsTableDate,
                (item) => item.created_at,
            ),
            createStringColumn<FieldReportListItem, number>(
                'status',
                strings.fieldReportsTableType,
                (item) => (isDefined(item.status) ? fieldReportStatusMap[item.status] : undefined),
                { width: 'xs' },
            ),
            createTitleLinkColumn<FieldReportListItem, number>(
                'summary',
                strings.fieldReportsTableTitle,
                (item) => item.summary,
                (item) => getRouteHref({
                    to: 'fieldReportDetails',
                    urlParams: { fieldReportId: item.id },
                }),
            ),
            ...(showFieldReportCountries ? [
                createCountryListColumn<FieldReportListItem, number>(
                    'countries',
                    strings.fieldReportsTableCountry,
                    (item) => item.countries,
                ),
            ] : []),
        ];
    }, [
        fieldReportStatusOptions,
        getRouteHref,
        showFieldReportCountries,
        strings.fieldReportsTableDate,
        strings.fieldReportsTableType,
        strings.fieldReportsTableTitle,
        strings.fieldReportsTableCountry,
    ]);

    const appealColumns = useMemo(
        () => ([
            createDateColumn<AppealDocumentType, number>(
                'created_at',
                strings.appealDocumentDate,
                (item) => item.created_at,
                { sortable: true },
            ),
            createStringColumn<AppealDocumentType, number>(
                'type',
                strings.appealDocumentType,
                (item) => item.type,
                {
                    sortable: true,
                    width: 'sm',
                },
            ),
            // NOTE: a document's name is its appeal's name and code, and its
            // description an internal file code, so neither is shown on its own
            createTitleColumn<AppealDocumentType, number>(
                'name',
                strings.appealDocumentAppeal,
                (item) => item.name,
                { sortable: true },
            ),
            createActionColumn<AppealDocumentType, number, DocumentActionsProps>(
                'action',
                {
                    renderer: DocumentActions,
                    rendererParams: (_, item) => ({
                        href: item.document ?? item.document_url,
                        downloadLabel: strings.appealDocumentDownload,
                    }),
                },
            ),
        ]),
        [
            strings.appealDocumentDate,
            strings.appealDocumentType,
            strings.appealDocumentAppeal,
            strings.appealDocumentDownload,
        ],
    );

    const [documentSearch, setDocumentSearch] = useState<string | undefined>();
    const [documentDateFrom, setDocumentDateFrom] = useState<string | undefined>();
    const [documentDateTo, setDocumentDateTo] = useState<string | undefined>();
    const searchText = documentSearch?.trim().toLowerCase();
    const documentsFiltered = isTruthyString(searchText)
        || isTruthyString(documentDateFrom)
        || isTruthyString(documentDateTo);
    const clearDocumentFilters = useCallback(
        () => {
            setDocumentSearch(undefined);
            setDocumentDateFrom(undefined);
            setDocumentDateTo(undefined);
        },
        [setDocumentSearch, setDocumentDateFrom, setDocumentDateTo],
    );

    // NOTE: the dates are ISO, so the day part compares as text
    const groupedSituationReports = listToGroupList(
        situationReportsResponse?.results?.filter((situationReport) => {
            const day = situationReport.created_at.slice(0, 10);
            return isDefined(situationReport.type.type)
                && (!searchText || situationReport.name.toLowerCase().includes(searchText))
                && (!documentDateFrom || day >= documentDateFrom)
                && (!documentDateTo || day <= documentDateTo);
        }) ?? [],
        (situationReport) => situationReport.type.type,
    );

    const hasFeaturedDocuments = isDefined(emergencyResponse?.featured_documents)
        && emergencyResponse.featured_documents.length > 0;
    const hasSituationReport = isDefined(situationReportsResponse?.results)
        && situationReportsResponse.results?.length > 0;
    const hasFieldReports = isDefined(emergencyResponse?.field_reports)
        && emergencyResponse.field_reports.length > 0;
    // NOTE: the appeal documents load with the section, which shows its own empty state
    const hasAppeals = isDefined(emergencyResponse?.appeals)
        && emergencyResponse.appeals.length > 0;
    const hasNoDocuments = !situationReportsPending
        && !hasFeaturedDocuments
        && !hasSituationReport
        && !hasFieldReports
        && !hasAppeals;

    const fieldReportsHeading = resolveToString(
        strings.fieldReports,
        { count: emergencyResponse?.field_reports.length ?? '--' },
    );
    const appealDocumentsHeading = resolveToString(
        strings.appealDocuments,
        { count: appealDocumentsResponse?.count ?? '--' },
    );

    return (
        // NOTE: every section waits on the emergency; the response documents load after it
        <TabPage
            pending={emergencyPending}
            empty={hasNoDocuments}
        >
            {hasFeaturedDocuments && (
                <Section
                    heading={strings.featuredDocuments}
                    layout="grid"
                    layoutOptions={{ numPreferredColumns: 3, minColumnSize: 'md' }}
                >
                    {emergencyResponse.featured_documents.map((featuredDocument) => (
                        <Card key={featuredDocument.id}>
                            <InlineView
                                before={(
                                    <Image
                                        size="xs"
                                        src={featuredDocument.thumbnail}
                                        alt=""
                                    />
                                )}
                                alignItems="start"
                                wrapBreakpoint="none"
                            >
                                <ListView
                                    layout="block"
                                    spacing="2xs"
                                >
                                    <Link
                                        href={featuredDocument.file}
                                        variant="underline"
                                        external
                                        download
                                    >
                                        {featuredDocument.title}
                                    </Link>
                                    <Description
                                        variant="light"
                                        textSize="sm"
                                        maxLines={2}
                                    >
                                        {featuredDocument.description}
                                    </Description>
                                </ListView>
                            </InlineView>
                        </Card>
                    ))}
                </Section>
            )}
            {(situationReportsPending || hasSituationReport) && (
                <Section
                    heading={strings.responseDocuments}
                    pending={situationReportsPending}
                    actions={(
                        <Link
                            variant="secondary"
                            external
                            href={resolveUrl(adminUrl, `api/event/${emergencyResponse?.id}/change`)}
                        >
                            {strings.addAReportLink}
                        </Link>
                    )}
                    filterBar={(
                        <FilterBar
                            searchText={documentSearch}
                            onSearchTextChange={setDocumentSearch}
                        >
                            <DateInput
                                name={undefined}
                                label={strings.responseDocumentsDateFromLabel}
                                value={documentDateFrom}
                                onChange={setDocumentDateFrom}
                                max={documentDateTo}
                            />
                            <DateInput
                                name={undefined}
                                label={strings.responseDocumentsDateToLabel}
                                value={documentDateTo}
                                onChange={setDocumentDateTo}
                                min={documentDateFrom}
                            />
                        </FilterBar>
                    )}
                    filtered={documentsFiltered}
                    empty={Object.keys(groupedSituationReports).length === 0}
                    onFiltersClear={clearDocumentFilters}
                    layout="grid"
                    layoutOptions={{ numPreferredColumns: 3, minColumnSize: 'md' }}
                >
                    {/* FIXME: lets no use object.entries here */}
                    {Object.entries(groupedSituationReports).map(([reportType, reports]) => (
                        <Card
                            key={reportType}
                            heading={reportType}
                            withEllipsizedHeading
                            withScrollableContent
                        >
                            <ListView
                                layout="block"
                                layoutOptions={{ withSeparators: true }}
                            >
                                {reports.map((report) => (
                                    <DocumentListItem
                                        key={report.id}
                                        name={report.name}
                                        date={<DateDisplay value={report.created_at} />}
                                        href={report.document ?? report.document_url}
                                    />
                                ))}
                            </ListView>
                        </Card>
                    ))}
                </Section>
            )}
            {hasFieldReports && (
                <Section
                    heading={fieldReportsHeading}
                    footerActions={(
                        <Pagination
                            activePage={fieldReportsPage}
                            numItems={emergencyResponse?.field_reports.length ?? 0}
                            numItemsPerPage={PAGE_SIZE}
                            onActivePageChange={setFieldReportsPage}
                        />
                    )}
                >
                    <Table
                        caption={fieldReportsHeading}
                        columns={columns}
                        keySelector={numericIdSelector}
                        data={fieldReports}
                    />
                </Section>
            )}
            {hasAppeals && (
                <Section
                    heading={appealDocumentsHeading}
                    pending={appealDocumentsPending}
                    empty={(appealDocumentsResponse?.results?.length ?? 0) === 0}
                    footerActions={(
                        <Pagination
                            activePage={appealDocumentsPage}
                            numItems={appealDocumentsResponse?.count ?? 0}
                            numItemsPerPage={PAGE_SIZE}
                            onActivePageChange={setAppealDocumentsPage}
                        />
                    )}
                >
                    <Table
                        caption={appealDocumentsHeading}
                        columns={appealColumns}
                        keySelector={numericIdSelector}
                        data={appealDocumentsResponse?.results}
                        sorting={sortStateAppealDocuments.sorting}
                        onSortingChange={sortStateAppealDocuments.setSorting}
                    />
                </Section>
            )}
        </TabPage>
    );
}

Component.displayName = 'EmergencyDocuments';
