import {
    useCallback,
    useMemo,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createLinkColumn,
    createStringColumn,
    createTimelineColumn,
    Section,
    Table,
} from '@ifrc-go/ui/next';
import {
    isValidDate,
    maxSafe,
    minSafe,
    numericIdSelector,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import useRouteHref from '#hooks/domain/useRouteHref';
import useFilterState from '#hooks/useFilterState';
import { COUNTRY_RECORD_TYPE_REGION } from '#utils/constants';
import { countryIdToRegionIdMap } from '#utils/domain/country';
import { createCountryColumn } from '#utils/domain/tableColumns';
import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';

import i18n from './i18n.json';

type PersonnelTableItem = NonNullable<GoApiResponse<'/api/v2/personnel/'>['results']>[number];
const now = new Date().toISOString();

interface Props {
    emergencyId?: string;
}

export default function RapidResponsePersonnelTable(props: Props) {
    const { emergencyId } = props;

    const filterState = useFilterState<object>({
        filter: {},
        pageSize: 10,
    });
    const {
        sortState,
        ordering,
        offset,
        limit,
    } = filterState;

    const strings = useTranslation(i18n);
    const getRouteHref = useRouteHref();

    const getTypeName = useCallback((type: PersonnelTableItem['type']) => {
        if (type === 'rr') {
            return strings.rapidResponse;
        }
        return type.toUpperCase();
    }, [strings.rapidResponse]);

    const {
        response: personnelResponse,
        pending: personnelPending,
    } = useRequest({
        url: '/api/v2/personnel/',
        preserveResponse: true,
        query: {
            limit,
            offset,
            ordering,
            event_deployed_to: Number(emergencyId),
            end_date__gt: now,
        },
    });

    const dateRange = useMemo(
        () => {
            const dates = (personnelResponse?.results ?? []).flatMap(
                ({ start_date, end_date }) => [start_date, end_date],
            ).filter(isValidDate).map((date) => new Date(date).getTime());

            const start = minSafe(dates);
            const end = maxSafe(dates);

            if (isNotDefined(start) || isNotDefined(end)) {
                return undefined;
            }

            return {
                start: new Date(start),
                end: new Date(end),
            };
        },
        [personnelResponse],
    );

    const columns = useMemo(
        () => ([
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
                    width: 'xs',
                },
            ),
            // NOTE: a deploying party can be a region, which links to the region
            createLinkColumn<PersonnelTableItem, number>(
                'country_from',
                strings.personnelTableDeployedParty,
                (item) => item.country_from?.society_name,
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
                {
                    sortable: true,
                    width: 'sm',
                },
            ),
            createCountryColumn<PersonnelTableItem, number>(
                'deployment',
                strings.personnelTableDeployedTo,
                (item) => item.country_to,
                getRouteHref,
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
            createTimelineColumn<PersonnelTableItem, number>(
                'timeline',
                strings.personnelTableTimeline,
                dateRange,
                (item) => ({
                    startDate: item.start_date,
                    endDate: item.end_date,
                }),
            ),
        ]),
        [
            strings.personnelTablePosition,
            strings.personnelTableType,
            strings.personnelTableDeployedParty,
            strings.personnelTableDeployedTo,
            strings.personnelTableName,
            strings.personnelTableTimeline,
            getTypeName,
            getRouteHref,
            dateRange,
        ],
    );

    return (
        <Section
            heading={strings.rapidResponseTitle}
            actions={(
                <Link
                    to="allDeployedPersonnel"
                    withLinkIcon
                    variant="underline"
                >
                    {strings.deployedPersonnelViewAll}
                </Link>
            )}
            list={{
                state: filterState,
                response: personnelResponse,
                pending: personnelPending,
            }}
        >
            <Table
                caption={strings.rapidResponseTitle}
                data={personnelResponse?.results}
                keySelector={numericIdSelector}
                columns={columns}
                sorting={sortState.sorting}
                onSortingChange={sortState.setSorting}
            />
        </Section>
    );
}
