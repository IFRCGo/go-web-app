import {
    useCallback,
    useMemo,
    useState,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createActionColumn,
    createDateColumn,
    createElementColumn,
    createStringColumn,
    FilterBar,
    ListView,
    Section,
    Table,
    Text,
} from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
    isTruthyString,
    listToMap,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import useFilterState from '#hooks/useFilterState';
import {
    EAP_STATUS_APPROVED,
    EAP_STATUS_PROJECT_AGREEMENT_SIGNED,
    EAP_STATUS_TECHNICALLY_VALIDATED,
    EAP_TYPE_FULL,
    EAP_TYPE_SIMPLIFIED,
} from '#utils/constants';
import { useRequest } from '#utils/restRequest';

import EapShareActions from './EapShareActions';
import EapStatus from './EapStatus';
import EapTableActions from './EapTableActions';
import Filters, { type FilterValue } from './Filters';
import {
    type EapExpandedItem,
    type EapExpandedListItem,
    type EapListItem,
    type EapRow,
    getEapRowKey,
    isStageRow,
} from './utils';

import i18n from './i18n.json';

type Key = ReturnType<typeof getEapRowKey>;
const ITEM_PER_PAGE = 6;

function getEapName(eap: EapListItem) {
    const baseYear = new Date(eap.created_at).getFullYear();

    let addedYear = baseYear;
    if (eap.eap_type === EAP_TYPE_FULL) {
        addedYear = baseYear + 5;
    } else if (eap.eap_type === EAP_TYPE_SIMPLIFIED) {
        addedYear = baseYear + 2;
    }

    return `${eap.country_details?.name}: ${eap.disaster_type_details?.name} ${baseYear} - ${addedYear}`;
}

interface RowCellProps {
    row: EapRow;
    onUpdate: () => void;
}

// NOTE: stages not reached yet are muted
function NameCell(props: Pick<RowCellProps, 'row'>) {
    const { row } = props;

    if (isStageRow(row)) {
        return (
            <Text variant={row.disabled ? 'light' : undefined}>
                {row.label}
            </Text>
        );
    }

    return <Text>{getEapName(row)}</Text>;
}

function StatusCell(props: RowCellProps) {
    const { row, onUpdate } = props;

    if (isStageRow(row)) {
        return null;
    }

    return (
        <EapStatus
            eapId={row.id}
            status={row.status}
            hasValidatedBudgetFile={isTruthyString(row.validated_budget_file)}
            onStatusUpdate={onUpdate}
            details={row}
        />
    );
}

function RowActions(props: RowCellProps) {
    const { row, onUpdate } = props;

    if (isStageRow(row)) {
        return (
            <EapTableActions
                expandedListItem={row}
                onUpdate={onUpdate}
            />
        );
    }

    const notStarted = (row.eap_type === EAP_TYPE_FULL && isNotDefined(row.latest_full_eap))
        || (row.eap_type === EAP_TYPE_SIMPLIFIED && isNotDefined(row.latest_simplified_eap));

    return (
        <EapShareActions
            id={row.id}
            disabled={notStarted}
        />
    );
}

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const filterState = useFilterState<FilterValue>({
        filter: {},
        pageSize: ITEM_PER_PAGE,
    });
    const {
        filter,
        offset,
        limit,
        rawFilter,
        setFilterField,
    } = filterState;

    const {
        response: eapListResponse,
        pending: eapListPending,
        retrigger: reloadEapList,
    } = useRequest({
        url: '/api/v2/eap-registration/',
        preserveResponse: true,
        query: {
            offset,
            limit,
            status: filter.status,
        },
    });

    const [expandedKeys, setExpandedKeys] = useState<Key[]>([]);

    const columns = useMemo(
        () => ([
            createDateColumn<EapRow, Key>(
                'created_at',
                strings.eapLastUpdated,
                (row) => (isStageRow(row) ? row.lastUpdated : row.modified_at),
            ),
            createElementColumn<EapRow, Key, Pick<RowCellProps, 'row'>>(
                'name',
                strings.eapName,
                NameCell,
                (_, row) => ({ row }),
                { stretch: true },
            ),
            createStringColumn<EapRow, Key>(
                'eap_type_display',
                strings.eapType,
                (row) => (isStageRow(row) ? undefined : row.eap_type_display),
                // NOTE: the stage sub-rows have no type
                { width: 'sm', invalidText: '' },
            ),
            createElementColumn<EapRow, Key, RowCellProps>(
                'status',
                strings.eapStatus,
                StatusCell,
                (_, row) => ({ row, onUpdate: reloadEapList }),
                { width: 'lg' },
            ),
            createActionColumn<EapRow, Key, RowCellProps>(
                'actions',
                {
                    renderer: RowActions,
                    rendererParams: (_, row) => ({ row, onUpdate: reloadEapList }),
                },
            ),
        ]),
        [
            strings.eapLastUpdated,
            strings.eapName,
            strings.eapType,
            strings.eapStatus,
            reloadEapList,
        ],
    );

    const eapExpandedItems = useMemo(() => (
        listToMap(
            eapListResponse?.results,
            (eapListItem) => eapListItem.id,
            (eapListItem) => {
                const {
                    simplified_eap_details,
                    full_eap_details,
                    modified_at,
                    eap_type,
                    status,
                } = eapListItem;

                const eapStarted = simplified_eap_details.length > 0 || full_eap_details.length > 0;

                const items = [
                    {
                        label: strings.eapDevelopmentRegistration,
                        lastUpdated: modified_at,
                        eap: eapListItem,
                        type: 'registration',
                        details: undefined,
                        disabled: false,
                    } satisfies EapExpandedListItem,
                    ...(eap_type === EAP_TYPE_SIMPLIFIED
                        ? simplified_eap_details.map((simplifiedEap) => ({
                            label: resolveToString(
                                strings.eapApplicationVersion,
                                { version: simplifiedEap.version },
                            ),
                            lastUpdated: simplifiedEap.modified_at,
                            eap: eapListItem,
                            type: 'development',
                            details: {
                                eapType: EAP_TYPE_SIMPLIFIED,
                                data: simplifiedEap,
                            },
                            disabled: false,
                        } satisfies EapExpandedListItem)).toReversed()
                        : []
                    ),
                    ...(eap_type === EAP_TYPE_FULL
                        ? full_eap_details.map((fullEap) => ({
                            label: resolveToString(
                                strings.eapApplicationVersion,
                                { version: fullEap.version },
                            ),
                            lastUpdated: fullEap.modified_at,
                            eap: eapListItem,
                            type: 'development',
                            details: {
                                eapType: EAP_TYPE_FULL,
                                data: fullEap,
                            },
                            disabled: false,
                        } satisfies EapExpandedListItem)).toReversed()
                        : []
                    ),
                    ((isNotDefined(eap_type) || !eapStarted)
                        ? ({
                            label: resolveToString(
                                strings.eapApplicationVersion,
                                { version: 1 },
                            ),
                            eap: eapListItem,
                            type: 'development',
                            details: undefined,
                            disabled: true,
                        } satisfies EapExpandedListItem)
                        : undefined
                    ),
                    {
                        label: strings.eapTechnicallyValidated,
                        eap: eapListItem,
                        type: 'validated',
                        lastUpdated: eapListItem.technically_validated_at ?? undefined,
                        details: undefined,
                        disabled: status < EAP_STATUS_TECHNICALLY_VALIDATED,
                    } satisfies EapExpandedListItem,
                    {
                        label: strings.eapApproved,
                        lastUpdated: eapListItem.approved_at ?? undefined,
                        eap: eapListItem,
                        type: 'approved',
                        details: undefined,
                        disabled: status < EAP_STATUS_APPROVED,
                    } satisfies EapExpandedListItem,
                    {
                        label: strings.eapProjectAgreementSigned,
                        eap: eapListItem,
                        lastUpdated: eapListItem.project_agreement_signed_at ?? undefined,
                        type: 'project-agreement-signed',
                        details: undefined,
                        disabled: status < EAP_STATUS_PROJECT_AGREEMENT_SIGNED,
                    } satisfies EapExpandedListItem,
                ].filter(isDefined).toReversed();

                return {
                    eap: eapListItem,
                    expandedItems: items,
                } satisfies EapExpandedItem;
            },
        )
    ), [
        eapListResponse,
        strings.eapDevelopmentRegistration,
        strings.eapApplicationVersion,
        strings.eapTechnicallyValidated,
        strings.eapApproved,
        strings.eapProjectAgreementSigned,
    ]);

    const getSubRows = useCallback(
        (row: EapRow): EapRow[] | undefined => (
            isStageRow(row) ? undefined : eapExpandedItems?.[row.id]?.expandedItems
        ),
        [eapExpandedItems],
    );

    return (
        <ListView layout="block">
            <ListView
                layout="block"
                layoutOptions={{ align: 'center' }}
            >
                <Link
                    href="https://forms.cloud.microsoft/e/kPwYzbCAwn"
                    variant="underline"
                >
                    {strings.eapFeedbackLinkLabel}
                </Link>
            </ListView>
            <Section
                heading={strings.eapApplicationsHeading}
                actions={(
                    <Link
                        to="newEapDevelopmentRegistration"
                        variant="secondary"
                    >
                        {strings.eapRegistrationLink}
                    </Link>
                )}
                filterBar={(
                    <FilterBar>
                        <Filters
                            value={rawFilter}
                            onChange={setFilterField}
                        />
                    </FilterBar>
                )}
                list={{
                    state: filterState,
                    response: eapListResponse,
                    pending: eapListPending,
                }}
            >
                <Table
                    caption={strings.eapApplicationsHeading}
                    data={eapListResponse?.results}
                    columns={columns}
                    keySelector={getEapRowKey}
                    getSubRows={getSubRows}
                    expandedKeys={expandedKeys}
                    onExpandedKeysChange={setExpandedKeys}
                />
            </Section>
        </ListView>
    );
}
