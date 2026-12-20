import { type SelectedFilter } from '@ifrc-go/ui/next';
import {
    numericIdSelector,
    numericKeySelector,
    stringLabelSelector,
    stringNameSelector,
    stringTitleSelector,
    stringValueSelector,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
    isTruthyString,
} from '@togglecorp/fujs';
import { type EntriesAsList } from '@togglecorp/toggle-form';

import { type RegionOption } from '#components/next/domain/RegionSelectInput';
import { type Country } from '#hooks/domain/useCountry';
import { type DisasterType } from '#hooks/domain/useDisasterType';
import { type SecondarySector } from '#hooks/domain/useSecondarySector';
import { getFormattedComponentName } from '#utils/domain/per';

import {
    type FilterValue,
    type OpsLearningOrganizationType,
    type PerComponent,
    type PerLearningType,
} from './Filters';

const regionKeySelector = (region: RegionOption) => region.key;
const disasterTypeLabelSelector = (type: DisasterType) => type.name ?? '?';
const perLearningTypeKeySelector = (perLearningType: PerLearningType) => perLearningType.key;

function getSelectedOptionFilters<OPTION, KEY extends string | number>(
    name: string,
    selectedKeys: KEY[] | undefined,
    options: OPTION[] | null | undefined,
    keySelector: (option: OPTION) => KEY,
    labelSelector: (option: OPTION) => string,
    onRemove: (key: KEY) => void,
): SelectedFilter[] {
    if (isNotDefined(selectedKeys) || isNotDefined(options)) {
        return [];
    }
    return options
        .filter((option) => selectedKeys.includes(keySelector(option)))
        .map((option) => {
            const key = keySelector(option);
            return {
                key: `${name}-${key}`,
                label: labelSelector(option),
                onRemove: () => onRemove(key),
            };
        });
}

function getTextFilters(
    name: string,
    value: string | undefined,
    onRemove: () => void,
): SelectedFilter[] {
    if (!isTruthyString(value)) {
        return [];
    }
    return [{
        key: name,
        label: value,
        onRemove,
    }];
}

interface Props {
    value: FilterValue;
    onChange: (...value: EntriesAsList<FilterValue>) => void;
    regionOptions: RegionOption[] | undefined;
    countryOptions: Country[] | undefined;
    disasterTypeOptions: DisasterType[] | undefined;
    secondarySectorOptions: SecondarySector[] | undefined;
    perComponentOptions: PerComponent[] | undefined;
    organizationTypeOptions: OpsLearningOrganizationType[] | undefined;
    perLearningTypeOptions: PerLearningType[] | undefined;
}

/** The set filter values, each removable on its own */
function getSelectedFilters(props: Props): SelectedFilter[] {
    const {
        value,
        onChange,
        regionOptions,
        countryOptions,
        disasterTypeOptions,
        secondarySectorOptions,
        perComponentOptions,
        organizationTypeOptions,
        perLearningTypeOptions,
    } = props;

    return [
        ...getSelectedOptionFilters(
            'region',
            isDefined(value.region) ? [value.region] : undefined,
            regionOptions,
            regionKeySelector,
            stringValueSelector,
            () => onChange(undefined, 'region'),
        ),
        ...getSelectedOptionFilters(
            'countries',
            value.countries,
            countryOptions,
            numericIdSelector,
            stringNameSelector,
            (key) => onChange(value.countries?.filter((item) => item !== key), 'countries'),
        ),
        ...getSelectedOptionFilters(
            'disasterTypes',
            value.disasterTypes,
            disasterTypeOptions,
            numericIdSelector,
            disasterTypeLabelSelector,
            (key) => onChange(value.disasterTypes?.filter((item) => item !== key), 'disasterTypes'),
        ),
        ...getSelectedOptionFilters(
            'secondarySectors',
            value.secondarySectors,
            secondarySectorOptions,
            numericKeySelector,
            stringLabelSelector,
            (key) => onChange(value.secondarySectors?.filter((item) => item !== key), 'secondarySectors'),
        ),
        ...getSelectedOptionFilters(
            'perComponents',
            value.perComponents,
            perComponentOptions,
            numericIdSelector,
            getFormattedComponentName,
            (key) => onChange(value.perComponents?.filter((item) => item !== key), 'perComponents'),
        ),
        ...getSelectedOptionFilters(
            'organizationTypes',
            value.organizationTypes,
            organizationTypeOptions,
            numericIdSelector,
            stringTitleSelector,
            (key) => onChange(value.organizationTypes?.filter((item) => item !== key), 'organizationTypes'),
        ),
        ...getSelectedOptionFilters(
            'perLearningTypes',
            value.perLearningTypes,
            perLearningTypeOptions,
            perLearningTypeKeySelector,
            stringValueSelector,
            (key) => onChange(value.perLearningTypes?.filter((item) => item !== key), 'perLearningTypes'),
        ),
        ...getTextFilters(
            'appealStartDateAfter',
            value.appealStartDateAfter,
            () => onChange(undefined, 'appealStartDateAfter'),
        ),
        ...getTextFilters(
            'appealStartDateBefore',
            value.appealStartDateBefore,
            () => onChange(undefined, 'appealStartDateBefore'),
        ),
        ...getTextFilters(
            'appealSearchText',
            value.appealSearchText,
            () => onChange(undefined, 'appealSearchText'),
        ),
    ];
}

export default getSelectedFilters;
