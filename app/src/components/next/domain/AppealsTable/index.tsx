import {
    useMemo,
    useState,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createDateColumn,
    createElementColumn,
    createStringColumn,
    DateInput,
    FilterBar,
    ProgressBar,
    type ProgressBarProps,
    Section,
    SelectInput,
    Table,
} from '@ifrc-go/ui/next';
import {
    getPercentage,
    hasSomeDefinedValue,
} from '@ifrc-go/ui/utils';
import { isDefined } from '@togglecorp/fujs';

import DisasterTypeSelectInput from '#components/next/domain/DisasterTypeSelectInput';
import DistrictSearchSelectInput, { type DistrictItem } from '#components/next/domain/DistrictSearchSelectInput';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import useRouteHref from '#hooks/domain/useRouteHref';
import useFilterState from '#hooks/useFilterState';
import { getOrderingWithFallback } from '#utils/common';
import {
    APPEAL_TYPE_DREF,
    APPEAL_TYPE_EMERGENCY,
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

import i18n from './i18n.json';

type AppealQueryParams = GoApiUrlQuery<'/api/v2/appeal/'>;
type AppealResponse = GoApiResponse<'/api/v2/appeal/'>;
type AppealListItem = NonNullable<AppealResponse['results']>[number];

type GlobalEnumsResponse = GoApiResponse<'/api/v2/global-enums/'>;
type AppealTypeOption = NonNullable<GlobalEnumsResponse['api_appeal_type']>[number];

const appealKeySelector = (appeal: AppealListItem) => appeal.id;
const appealTypeKeySelector = (option: AppealTypeOption) => option.key;
const appealTypeLabelSelector = (option: AppealTypeOption) => option.value;

const now = new Date().toISOString();

interface BaseProps {
    heading?: React.ReactNode;
    /** Lists the operations that have ended too */
    withPastOperations?: boolean;
}

interface CountryProps {
    variant: 'country';
    countryId: number;
}

interface RegionProps {
    variant: 'region';
    regionId: number;
}

interface GlobalProps {
    variant: 'global';
}

type Props = BaseProps & (RegionProps | GlobalProps | CountryProps);

interface AppealsFilter {
    appeal?: AppealTypeOption['key'];
    district?: number[];
    displacement?: number;
    startDateAfter?: string;
    startDateBefore?: string;
}

/**
 * The active DREF and Emergency Appeal operations, globally or of a region
 * or country, as a paged table with filters
 */
function AppealsTable(props: Props) {
    const {
        heading,
        variant,
        withPastOperations,
    } = props;

    const filterState = useFilterState<AppealsFilter>({
        filter: {},
        ordering: { name: 'start_date', direction: 'dsc' },
        pageSize: 5,
    });
    const {
        filter,
        limit,
        offset,
        ordering,
        rawFilter,
        setFilterField,
        sortState,
    } = filterState;

    const strings = useTranslation(i18n);
    const { api_appeal_type: appealTypeOptionsRaw } = useGlobalEnums();
    const getRouteHref = useRouteHref();

    // eslint-disable-next-line react/destructuring-assignment
    const regionId = variant === 'region' ? props.regionId : undefined;
    // eslint-disable-next-line react/destructuring-assignment
    const countryId = variant === 'country' ? props.countryId : undefined;

    const [districtOptions, setDistrictOptions] = useState<DistrictItem[] | null | undefined>();

    const columns = useMemo(
        () => ([
            createDateColumn<AppealListItem, string>(
                'start_date',
                strings.appealsTableStartDateHeading,
                (item) => item.start_date,
                { sortable: true },
            ),
            createStringColumn<AppealListItem, string>(
                'atype',
                strings.appealsTableTypeHeading,
                (item) => item.atype_display,
                {
                    sortable: true,
                    width: 'sm',
                },
            ),
            createAppealCodeColumn<AppealListItem, string>(
                'code',
                strings.appealsTableCodeHeading,
                (item) => item.code,
            ),
            createEventColumn<AppealListItem, string>(
                'operation',
                strings.appealsTableOperationHeading,
                (item) => item.name,
                (item) => item.event,
                getRouteHref,
            ),
            createDisasterTypeColumn<AppealListItem, string>(
                'dtype',
                strings.appealsTableDisasterTypeHeading,
                (item) => item.dtype?.name,
                { sortable: true },
            ),
            createBudgetColumn<AppealListItem, string>(
                'amount_requested',
                strings.appealsTableRequestedAmountHeading,
                (item) => item.amount_requested,
                { sortable: true },
            ),
            createElementColumn<AppealListItem, string, ProgressBarProps>(
                'amount_funded',
                strings.appealsTableFundingHeading,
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
            variant !== 'country'
                ? createCountryColumn<AppealListItem, string>(
                    'country',
                    strings.appealsTableCountryHeading,
                    (item) => item.country,
                    getRouteHref,
                ) : undefined,
        ].filter(isDefined)),
        [
            variant,
            getRouteHref,
            strings.appealsTableStartDateHeading,
            strings.appealsTableTypeHeading,
            strings.appealsTableCodeHeading,
            strings.appealsTableOperationHeading,
            strings.appealsTableDisasterTypeHeading,
            strings.appealsTableRequestedAmountHeading,
            strings.appealsTableFundingHeading,
            strings.appealsTableCountryHeading,
        ],
    );

    const baseQuery: AppealQueryParams = {
        limit,
        offset,
        ordering: getOrderingWithFallback(ordering, ['-start_date', '-id']),
        atype: filter.appeal,
        dtype: filter.displacement,
        district: hasSomeDefinedValue(filter.district) ? filter.district : undefined,
        end_date__gt: withPastOperations ? undefined : now,
        start_date__gte: filter.startDateAfter,
        start_date__lte: filter.startDateBefore,
    };

    const {
        pending: appealsPending,
        response: appealsResponse,
    } = useRequest({
        url: '/api/v2/appeal/',
        preserveResponse: true,
        query: variant === 'global' ? baseQuery : {
            ...baseQuery,
            country: isDefined(countryId) ? [countryId] : undefined,
            region: isDefined(regionId) ? [regionId] : undefined,
        },
    });

    const appealTypeOptions = useMemo(
        () => appealTypeOptionsRaw?.filter(
            (appealTypeOption) => appealTypeOption.key === APPEAL_TYPE_DREF
                || appealTypeOption.key === APPEAL_TYPE_EMERGENCY,
        ),
        [appealTypeOptionsRaw],
    );

    return (
        <Section
            heading={heading}
            filterBar={(
                <FilterBar>
                    <DateInput
                        name="startDateAfter"
                        label={strings.appealsTableStartAfterLabel}
                        onChange={setFilterField}
                        value={rawFilter.startDateAfter}
                    />
                    <DateInput
                        name="startDateBefore"
                        label={strings.appealsTableStartBeforeLabel}
                        onChange={setFilterField}
                        value={rawFilter.startDateBefore}
                    />
                    {variant === 'country' && (
                        <DistrictSearchSelectInput
                            name="district"
                            placeholder={strings.appealsTableProvincesPlaceholder}
                            label={strings.appealsTableProvincesLabel}
                            multiple
                            value={rawFilter.district}
                            options={districtOptions}
                            onOptionsChange={setDistrictOptions}
                            onChange={setFilterField}
                            countryId={countryId}
                        />
                    )}
                    <SelectInput
                        placeholder={strings.appealsTableTypePlaceholder}
                        label={strings.appealsTableTypeHeading}
                        name="appeal"
                        value={rawFilter.appeal}
                        onChange={setFilterField}
                        keySelector={appealTypeKeySelector}
                        labelSelector={appealTypeLabelSelector}
                        options={appealTypeOptions}
                    />
                    <DisasterTypeSelectInput
                        placeholder={strings.appealsTableDisasterTypePlaceholder}
                        label={strings.appealsTableDisasterTypeHeading}
                        name="displacement"
                        value={rawFilter.displacement}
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
                caption={heading}
                columns={columns}
                keySelector={appealKeySelector}
                data={appealsResponse?.results}
                sorting={sortState.sorting}
                onSortingChange={sortState.setSorting}
            />
        </Section>
    );
}

export default AppealsTable;
