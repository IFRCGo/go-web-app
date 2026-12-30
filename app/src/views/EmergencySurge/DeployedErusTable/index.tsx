import {
    useCallback,
    useMemo,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createNumberColumn,
    createStringColumn,
    Section,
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

import Link from '#components/next/Link';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import useRouteHref from '#hooks/domain/useRouteHref';
import useFilterState from '#hooks/useFilterState';
import { createCountryColumn } from '#utils/domain/tableColumns';
import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';

import i18n from './i18n.json';

type EruTableItem = NonNullable<GoApiResponse<'/api/v2/eru/'>['results']>[number];

interface Props {
    emergencyId?: string;
}

export default function DeployedErusTable(props: Props) {
    const { emergencyId } = props;
    const strings = useTranslation(i18n);
    const getRouteHref = useRouteHref();
    const filterState = useFilterState<object>({
        filter: {},
        pageSize: 10,
    });
    const {
        sortState,
        ordering,
        limit,
        offset,
    } = filterState;

    const {
        deployments_eru_type,
    } = useGlobalEnums();

    const eruTypes = useMemo(
        () => (
            listToMap(
                deployments_eru_type,
                (item) => item.key,
                (item) => item.value,
            )
        ),
        [deployments_eru_type],
    );

    const getEruType = useCallback(
        (id: EruTableItem['type']) => {
            if (isNotDefined(id) || isNotDefined(eruTypes)) {
                return undefined;
            }
            return eruTypes[id];
        },
        [eruTypes],
    );

    const {
        response: eruResponse,
        pending: eruPending,
    } = useRequest({
        url: '/api/v2/eru/',
        preserveResponse: true,
        query: {
            limit,
            offset,
            ordering,
            deployed_to__isnull: false,
            event: Number(emergencyId),
        },
    });

    const columns = useMemo(
        () => ([
            createStringColumn<EruTableItem, number>(
                'eru_owner__national_society_country__society_name',
                strings.eruTableName,
                (item) => item.eru_owner.national_society_country.society_name
                    ?? item.eru_owner.national_society_country.name,
                {
                    sortable: true,
                    stretch: true,
                },
            ),
            createStringColumn<EruTableItem, number>(
                'type',
                strings.eruTableType,
                (item) => getEruType(item.type),
                {
                    sortable: true,
                    width: 'sm',
                },
            ),
            createNumberColumn<EruTableItem, number>(
                'units',
                strings.eruTablePersonnel,
                (item) => item.units,
                {
                    sortable: true,
                },
            ),
            createNumberColumn<EruTableItem, number>(
                'equipment_units',
                strings.eruTableEquipment,
                (item) => item.equipment_units,
                {
                    sortable: true,
                },
            ),
            createCountryColumn<EruTableItem, number>(
                'deployed_to__society_name',
                strings.eruTableCountry,
                (item) => item.deployed_to,
                getRouteHref,
                { sortable: true },
            ),
        ]),
        [
            getRouteHref,
            strings.eruTableName,
            strings.eruTableType,
            strings.eruTablePersonnel,
            strings.eruTableEquipment,
            strings.eruTableCountry,
            getEruType,
        ],
    );

    const heading = resolveToComponent(
        strings.containerHeading,
        {
            count: eruResponse?.count ?? 0,
        },
    );

    return (
        <Section
            heading={heading}
            actions={(
                <Link
                    to="allDeployedEmergencyResponseUnits"
                    withLinkIcon
                    variant="underline"
                >
                    {strings.deployedErusViewAll}
                </Link>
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
    );
}
