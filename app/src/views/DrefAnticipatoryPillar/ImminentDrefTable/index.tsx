import { useMemo } from 'react';
import { SearchLineIcon } from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createDateColumn,
    FilterBar,
    Section,
    SelectInput,
    Table,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    numericIdSelector,
    numericKeySelector,
    stringValueSelector,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    listToMap,
} from '@togglecorp/fujs';

import useDisasterTypes from '#hooks/domain/useDisasterType';
import useRouteHref from '#hooks/domain/useRouteHref';
import useFilterState from '#hooks/useFilterState';
import { DREF_TYPE_IMMINENT } from '#utils/constants';
import {
    createAppealCodeColumn,
    createCountryColumn,
    createDisasterTypeColumn,
    createEventColumn,
} from '#utils/domain/tableColumns';
import {
    type GoApiResponse,
    type GoApiUrlQuery,
    useRequest,
} from '#utils/restRequest';

import i18n from './i18n.json';

type ActiveDrefQueryParams = GoApiUrlQuery<'/api/v2/public-active-dref/'>;
type ActiveDrefResponse = GoApiResponse<'/api/v2/public-active-dref/'>;
type ActiveDrefItem = NonNullable<ActiveDrefResponse['results']>[number];
type Key = ActiveDrefItem['id'];

const PAGE_SIZE = 10;
const FIRST_YEAR = 2018;
const now = new Date();
const yearOptions = Array.from(
    { length: now.getFullYear() - FIRST_YEAR + 1 },
    (_, i) => ({
        key: now.getFullYear() - i,
        value: String(now.getFullYear() - i),
    }),
);

function ImminentDrefTable() {
    const strings = useTranslation(i18n);
    const disasterTypes = useDisasterTypes();

    const filterState = useFilterState<{
        search?: string,
        year?: number,
    }>({
        filter: {},
        pageSize: PAGE_SIZE,
    });
    const {
        limit,
        offset,
        rawFilter,
        filter,
        setFilterField,
    } = filterState;

    const query = useMemo<ActiveDrefQueryParams>(
        () => ({
            limit,
            offset,
            type_of_dref: [DREF_TYPE_IMMINENT],
            search: filter.search,
            // The backend filters accept dates only (%Y-%m-%d); Jan 1 of the
            // next year as the upper bound keeps Dec 31 records included.
            created_at__gte: isDefined(filter.year)
                ? `${filter.year}-01-01`
                : undefined,
            created_at__lte: isDefined(filter.year)
                ? `${filter.year + 1}-01-01`
                : undefined,
        }),
        [limit, offset, filter],
    );

    const {
        pending,
        response,
    } = useRequest({
        url: '/api/v2/public-active-dref/',
        preserveResponse: true,
        query,
    });

    const getRouteHref = useRouteHref();

    const disasterTypeMap = useMemo(
        () => listToMap(
            disasterTypes ?? [],
            (disasterType) => disasterType.id,
            (disasterType) => disasterType.name,
        ),
        [disasterTypes],
    );

    const columns = useMemo(
        () => ([
            createDateColumn<ActiveDrefItem, Key>(
                'created_at',
                strings.imminentStartDate,
                (item) => item.created_at,
            ),
            createAppealCodeColumn<ActiveDrefItem, Key>(
                'appeal_code',
                strings.imminentCode,
                (item) => item.appeal_code,
            ),
            createEventColumn<ActiveDrefItem, Key>(
                'operation',
                strings.imminentOperation,
                (item) => item.title,
                (item) => item.event,
                getRouteHref,
            ),
            createDisasterTypeColumn<ActiveDrefItem, Key>(
                'disaster_type',
                strings.imminentDisasterType,
                (item) => (isDefined(item.disaster_type)
                    ? disasterTypeMap?.[item.disaster_type]
                    : undefined),
            ),
            createCountryColumn<ActiveDrefItem, Key>(
                'country',
                strings.imminentCountry,
                (item) => item.country_details,
                getRouteHref,
            ),
        ]),
        [
            disasterTypeMap,
            getRouteHref,
            strings.imminentStartDate,
            strings.imminentCode,
            strings.imminentOperation,
            strings.imminentDisasterType,
            strings.imminentCountry,
        ],
    );

    return (
        <Section
            heading={strings.imminentTableHeading}
            filterBar={(
                <FilterBar>
                    <TextInput
                        name="search"
                        ariaLabel={strings.imminentFilterSearchPlaceholder}
                        placeholder={strings.imminentFilterSearchPlaceholder}
                        type="search"
                        value={rawFilter.search}
                        onChange={setFilterField}
                        before={<SearchLineIcon />}
                    />
                    <SelectInput
                        name="year"
                        ariaLabel={strings.imminentFilterYearLabel}
                        placeholder={strings.imminentFilterAllYears}
                        value={rawFilter.year}
                        onChange={setFilterField}
                        keySelector={numericKeySelector}
                        labelSelector={stringValueSelector}
                        options={yearOptions}
                    />
                </FilterBar>
            )}
            list={{
                state: filterState,
                response,
                pending,
            }}
        >
            <Table
                caption={strings.imminentTableHeading}
                columns={columns}
                keySelector={numericIdSelector}
                data={response?.results}
            />
        </Section>
    );
}

export default ImminentDrefTable;
