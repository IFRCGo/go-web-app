import { useCallback } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Checkbox,
    SelectInput,
} from '@ifrc-go/ui/next';
import {
    getMonthList,
    numericKeySelector,
    stringLabelSelector,
    stringNameSelector,
} from '@ifrc-go/ui/utils';
import { type EntriesAsList } from '@togglecorp/toggle-form';

import useCountry from '#hooks/domain/useCountry';
import {
    type HazardType,
    hazardTypeKeySelector,
    hazardTypeLabelSelector,
    type HazardTypeOption,
    type RiskMetric,
    riskMetricKeySelector,
    type RiskMetricOption,
} from '#utils/domain/risk';

import i18n from './i18n.json';

function countryKeySelector(country: { iso3: string }) {
    return country.iso3;
}

const monthList = getMonthList();

export interface FilterValue {
    countries: string[];
    months: number[];
    hazardTypes: HazardType[];
    riskMetric: RiskMetric;
    normalizeByPopulation: boolean;
    includeCopingCapacity: boolean;
}

interface Props {
    regionId?: number;
    value: FilterValue;
    onChange: React.Dispatch<React.SetStateAction<FilterValue>>;
    riskMetricOptions: RiskMetricOption[];
    hazardTypeOptions: HazardTypeOption[];
}

function Filters(props: Props) {
    const {
        regionId,
        value,
        onChange,
        riskMetricOptions,
        hazardTypeOptions,
    } = props;

    const strings = useTranslation(i18n);

    const countryList = useCountry({ region: regionId });

    const handleChange = useCallback(
        (...args: EntriesAsList<FilterValue>) => {
            const [val, key] = args;
            onChange((prevValue): FilterValue => ({
                ...prevValue,
                [key]: val,
            }));
        },
        [onChange],
    );

    return (
        <>
            <SelectInput
                name="countries"
                label={strings.riskCountriesLabel}
                placeholder={strings.riskAllCountries}
                options={countryList}
                keySelector={countryKeySelector}
                labelSelector={stringNameSelector}
                value={value.countries}
                onChange={handleChange}
                multiple
                withSelectAllButton
            />
            <SelectInput
                name="riskMetric"
                label={strings.riskMetricLabel}
                options={riskMetricOptions}
                keySelector={riskMetricKeySelector}
                labelSelector={stringLabelSelector}
                value={value.riskMetric}
                onChange={handleChange}
                withoutClearButton
            />
            <SelectInput
                name="hazardTypes"
                label={strings.riskHazardTypesLabel}
                placeholder={strings.riskSelectHazardTypes}
                options={hazardTypeOptions}
                keySelector={hazardTypeKeySelector}
                labelSelector={hazardTypeLabelSelector}
                value={value.hazardTypes}
                onChange={handleChange}
                multiple
                withSelectAllButton
            />
            <SelectInput
                name="months"
                label={strings.riskMonthsLabel}
                placeholder={strings.riskSelectMonths}
                options={monthList}
                keySelector={numericKeySelector}
                labelSelector={stringLabelSelector}
                value={value.months}
                onChange={handleChange}
                multiple
                withSelectAllButton
            />
            <Checkbox
                name="normalizeByPopulation"
                label={strings.riskNormalize}
                value={value.normalizeByPopulation}
                onChange={handleChange}
            />
            {value.riskMetric === 'riskScore' && (
                <Checkbox
                    name="includeCopingCapacity"
                    label={strings.riskCopingCapacity}
                    value={value.includeCopingCapacity}
                    onChange={handleChange}
                />
            )}
        </>
    );
}

export default Filters;
