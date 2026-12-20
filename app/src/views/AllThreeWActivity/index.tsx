import {
    useCallback,
    useMemo,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createActionColumn,
    createDateColumn,
    createNumberColumn,
    createStringColumn,
    NumberDisplay,
    Section,
    Table,
} from '@ifrc-go/ui/next';
import {
    numericIdSelector,
    resolveToComponent,
    sumSafe,
} from '@ifrc-go/ui/utils';
import { isDefined } from '@togglecorp/fujs';
import { saveAs } from 'file-saver';
import Papa from 'papaparse';

import ExportButton from '#components/next/domain/ExportButton';
import Page from '#components/next/Page';
import useRouteHref from '#hooks/domain/useRouteHref';
import useAlert from '#hooks/useAlert';
import useFilterState, { type UrlParams } from '#hooks/useFilterState';
import useRecursiveCsvExport from '#hooks/useRecursiveCsvRequest';
import {
    createCountryColumn,
    createTitleLinkColumn,
} from '#utils/domain/tableColumns';
import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';
import urlParam from '#utils/urlParam';

import ThreeWActivityTableActions, { type Props as ThreeWActivityTableActionsProps } from './AllThreeWProjectTableActions';

import i18n from './i18n.json';

type ProjectsResponse = GoApiResponse<'/api/v2/emergency-project/'>;
type ProjectListItem = NonNullable<ProjectsResponse['results']>[number];
type ActivityListItem = NonNullable<ProjectListItem['activities']>[number];

type TableKey = number;

interface ThreeWActivityFilter {
    country?: number;
}

const threeWActivityUrlParams: UrlParams<ThreeWActivityFilter> = {
    country: urlParam.number('country'),
};

function getPeopleReachedInActivity(activity: ActivityListItem) {
    const {
        is_simplified_report,
        people_count,
        male_0_1_count,
        male_2_5_count,
        male_6_12_count,
        male_13_17_count,
        male_18_59_count,
        male_60_plus_count,
        male_unknown_age_count,
        female_0_1_count,
        female_2_5_count,
        female_6_12_count,
        female_13_17_count,
        female_18_59_count,
        female_60_plus_count,
        female_unknown_age_count,
        other_0_1_count,
        other_2_5_count,
        other_6_12_count,
        other_13_17_count,
        other_18_59_count,
        other_60_plus_count,
        other_unknown_age_count,
    } = activity;

    if (is_simplified_report) {
        return people_count ?? 0;
    }

    return sumSafe([
        male_0_1_count,
        male_2_5_count,
        male_6_12_count,
        male_13_17_count,
        male_18_59_count,
        male_60_plus_count,
        male_unknown_age_count,

        female_0_1_count,
        female_2_5_count,
        female_6_12_count,
        female_13_17_count,
        female_18_59_count,
        female_60_plus_count,
        female_unknown_age_count,

        other_0_1_count,
        other_2_5_count,
        other_6_12_count,
        other_13_17_count,
        other_18_59_count,
        other_60_plus_count,
        other_unknown_age_count,
    ]);
}

function getPeopleReached(project: ProjectListItem) {
    return sumSafe(project.activities?.map(getPeopleReachedInActivity));
}

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const alert = useAlert();
    const getRouteHref = useRouteHref();
    const filterState = useFilterState<ThreeWActivityFilter>({
        filter: {},
        urlParams: threeWActivityUrlParams,
        pageSize: 15,
    });
    const {
        limit,
        offset,
        filter,
    } = filterState;

    const query = useMemo(() => ({
        limit,
        offset,
        country: isDefined(filter.country) ? [filter.country] : undefined,
    }), [
        limit,
        offset,
        filter,
    ]);

    const {
        response: projectResponse,
        pending: projectResponsePending,
    } = useRequest({
        url: '/api/v2/emergency-project/',
        preserveResponse: true,
        query,
    });

    const columns = useMemo(
        () => ([
            createStringColumn<ProjectListItem, TableKey>(
                'ns',
                strings.allThreeWActivityNS,
                (item) => item.reporting_ns_details?.society_name,
                { width: 'sm' },
            ),
            createTitleLinkColumn<ProjectListItem, TableKey>(
                'title',
                strings.allThreeWActivityTitle,
                (item) => item.title,
                (item) => getRouteHref({
                    to: 'threeWActivityDetail',
                    urlParams: { activityId: item.id },
                }),
            ),
            createDateColumn<ProjectListItem, TableKey>(
                'start_date',
                strings.allThreeWActivityStartDate,
                (item) => item.start_date,
            ),
            createCountryColumn<ProjectListItem, TableKey>(
                'country',
                strings.allThreeWCountry,
                (item) => item.country_details,
                getRouteHref,
            ),
            createStringColumn<ProjectListItem, TableKey>(
                'districts',
                strings.allThreeWActivityRegion,
                (item) => item.districts_details.map((district) => district.name).join(', '),
                { width: 'sm' },
            ),
            createStringColumn<ProjectListItem, TableKey>(
                'disasterType',
                strings.allThreeWActivityStatus,
                (item) => item.status_display,
                { width: 'xs' },
            ),
            createNumberColumn<ProjectListItem, TableKey>(
                'people_count',
                strings.allThreeWActivityPeopleReached,
                (item) => getPeopleReached(item),
                { width: 'sm' },
            ),
            createActionColumn<ProjectListItem, TableKey, ThreeWActivityTableActionsProps>(
                'actions',
                {
                    renderer: ThreeWActivityTableActions,
                    rendererParams: (activityId) => ({ activityId }),
                },
            ),
        ]),
        [
            getRouteHref,
            strings.allThreeWActivityNS,
            strings.allThreeWActivityTitle,
            strings.allThreeWActivityStartDate,
            strings.allThreeWCountry,
            strings.allThreeWActivityRegion,
            strings.allThreeWActivityStatus,
            strings.allThreeWActivityPeopleReached,
        ],
    );

    const heading = resolveToComponent(
        strings.allThreeWActivityHeading,
        { numThreeWs: <NumberDisplay value={projectResponse?.count} /> },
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
            saveAs(blob, 'all-3w-emergency-projects.csv');
        },
    });

    const handleExportClick = useCallback(
        () => {
            if (!projectResponse?.count) {
                return;
            }
            triggerExportStart(
                '/api/v2/emergency-project/',
                projectResponse.count,
                query,
            );
        },
        [projectResponse, triggerExportStart, query],
    );

    return (
        <Page
            title={strings.allThreeWTitle}
            heading={heading}
        >
            <Section
                actions={(
                    <ExportButton
                        onClick={handleExportClick}
                        progress={progress}
                        pendingExport={pendingExport}
                        totalCount={projectResponse?.count}
                    />
                )}
                list={{
                    state: filterState,
                    response: projectResponse,
                    pending: projectResponsePending,
                }}
            >
                <Table
                    caption={strings.allThreeWTitle}
                    data={projectResponse?.results}
                    columns={columns}
                    keySelector={numericIdSelector}
                />
            </Section>
        </Page>
    );
}

Component.displayName = 'AllThreeWActivity';
