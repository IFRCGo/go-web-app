import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createElementColumn,
    createNumberColumn,
    createStringColumn,
    ListView,
    NumberDisplay,
    NumberInput,
    Switch,
    Table,
} from '@ifrc-go/ui/next';
import {
    resolveToString,
    sumSafe,
} from '@ifrc-go/ui/utils';
import { isNotDefined } from '@togglecorp/fujs';
import {
    type EntriesAsList,
    getErrorString,
    type ObjectError,
} from '@togglecorp/toggle-form';

import { type PartialActivityItem } from '../../../schema';

import i18n from './i18n.json';

type Gender = 'male' | 'female' | 'other';
type AgeGroup = '0_1' | '2_5' | '6_12' | '13_17' | '18_59' | '60_plus' | 'unknown_age';
type CountField = `${Gender}_${AgeGroup}_count` | `disabled_${Gender}_${AgeGroup}_count`;

const genders: Gender[] = ['male', 'female', 'other'];
const ageGroups: AgeGroup[] = ['0_1', '2_5', '6_12', '13_17', '18_59', '60_plus', 'unknown_age'];

interface GenderRow {
    key: Gender | 'total';
    label: string;
}

function rowKeySelector(row: GenderRow) {
    return row.key;
}

function getCountField(gender: Gender, ageGroup: AgeGroup, forDisabled: boolean): CountField {
    return forDisabled
        ? `disabled_${gender}_${ageGroup}_count`
        : `${gender}_${ageGroup}_count`;
}

interface CountCellProps {
    /** The field of the count; the total row has none and shows the column sum */
    fieldName: CountField | undefined;
    value: number | null | undefined;
    ariaLabel: string;
    error: string | undefined;
    onChange: (value: number | undefined, name: CountField) => void;
}

function CountCell(props: CountCellProps) {
    const {
        fieldName,
        value,
        ariaLabel,
        error,
        onChange,
    } = props;

    if (isNotDefined(fieldName)) {
        return <NumberDisplay value={value} />;
    }

    return (
        <NumberInput
            name={fieldName}
            ariaLabel={ariaLabel}
            value={value}
            onChange={onChange}
            error={error}
        />
    );
}

interface Props {
    value: PartialActivityItem;
    setFieldValue: (...entries: EntriesAsList<PartialActivityItem>) => void;
    error?: ObjectError<PartialActivityItem>;
}

function DisaggregationInput(props: Props) {
    const {
        value,
        setFieldValue,
        error,
    } = props;

    const strings = useTranslation(i18n);

    const genderLabels = useMemo<Record<GenderRow['key'], string>>(
        () => ({
            male: strings.maleHeader,
            female: strings.femaleHeader,
            other: strings.otherHeader,
            total: strings.totalHeader,
        }),
        [strings],
    );
    const ageGroupLabels: Record<AgeGroup, string> = {
        '0_1': strings.zeroOneHeader,
        '2_5': strings.twoFiveHeader,
        '6_12': strings.sixTwelveHeader,
        '13_17': strings.thirteenSeventeenHeader,
        '18_59': strings.eighteenFiftyNineHeader,
        '60_plus': strings.sixtyPlusHeader,
        unknown_age: strings.unknownHeader,
    };

    const rows = useMemo<GenderRow[]>(
        () => [...genders, 'total' as const].map((key) => ({
            key,
            label: genderLabels[key],
        })),
        [genderLabels],
    );

    // NOTE: every count field holds a number, and toggle-form cannot type a
    // setter for a union of field names
    const handleCountChange = setFieldValue as (
        count: number | undefined,
        field: CountField,
    ) => void;

    const getCount = (gender: Gender, ageGroup: AgeGroup, forDisabled: boolean) => (
        value[getCountField(gender, ageGroup, forDisabled)]
    );

    const getCellCount = (row: GenderRow, ageGroup: AgeGroup, forDisabled: boolean) => {
        if (row.key === 'total') {
            return sumSafe(genders.map((gender) => getCount(gender, ageGroup, forDisabled)));
        }
        return getCount(row.key, ageGroup, forDisabled);
    };

    const getRowTotal = (row: GenderRow, forDisabled: boolean) => sumSafe(
        ageGroups.map((ageGroup) => getCellCount(row, ageGroup, forDisabled)),
    );

    const getColumns = (forDisabled: boolean) => [
        createStringColumn<GenderRow, GenderRow['key']>(
            'gender',
            strings.genderAgeHeader,
            (row) => row.label,
        ),
        ...ageGroups.map((ageGroup) => createElementColumn<
            GenderRow,
            GenderRow['key'],
            CountCellProps
        >(
            ageGroup,
            ageGroupLabels[ageGroup],
            CountCell,
            (_, row) => {
                const fieldName = row.key === 'total'
                    ? undefined
                    : getCountField(row.key, ageGroup, forDisabled);
                return {
                    fieldName,
                    value: getCellCount(row, ageGroup, forDisabled),
                    ariaLabel: resolveToString(
                        strings.disaggregationCountLabel,
                        { gender: row.label, ageGroup: ageGroupLabels[ageGroup] },
                    ),
                    error: fieldName ? getErrorString(error?.[fieldName]) : undefined,
                    onChange: handleCountChange,
                };
            },
            { width: 'xs' },
        )),
        createNumberColumn<GenderRow, GenderRow['key']>(
            'total',
            strings.totalHeader,
            (row) => getRowTotal(row, forDisabled),
        ),
    ];

    return (
        <ListView layout="block">
            <Table
                data={rows}
                keySelector={rowKeySelector}
                columns={getColumns(false)}
            />
            <Switch
                name="is_disaggregated_for_disabled"
                label={strings.disaggregationSwitchLabel}
                value={value.is_disaggregated_for_disabled}
                onChange={setFieldValue}
                error={getErrorString(error?.is_disaggregated_for_disabled)}
            />
            {value.is_disaggregated_for_disabled && (
                <Table
                    data={rows}
                    keySelector={rowKeySelector}
                    columns={getColumns(true)}
                />
            )}
        </ListView>
    );
}

export default DisaggregationInput;
