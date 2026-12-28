import { useCallback } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DateInput,
    SelectInput,
} from '@ifrc-go/ui/next';
import {
    numericIdSelector,
    numericKeySelector,
    stringLabelSelector,
    stringTitleSelector,
    stringValueSelector,
} from '@ifrc-go/ui/utils';
import { type EntriesAsList } from '@togglecorp/toggle-form';

import CountrySelectInput from '#components/next/domain/CountrySelectInput';
import DisasterTypeSelectInput from '#components/next/domain/DisasterTypeSelectInput';
import RegionSelectInput, { type RegionOption } from '#components/next/domain/RegionSelectInput';
import { type PerComponents } from '#contexts/domain';
import { type components } from '#generated/types';
import { type Country } from '#hooks/domain/useCountry';
import { type DisasterType } from '#hooks/domain/useDisasterType';
import { type SecondarySector } from '#hooks/domain/useSecondarySector';
import { getFormattedComponentName } from '#utils/domain/per';
import { type GoApiResponse } from '#utils/restRequest';

import i18n from './i18n.json';

export type PerComponent = NonNullable<PerComponents['results']>[number];

export type OpsLearningOrganizationType = NonNullable<GoApiResponse<'/api/v2/ops-learning/organization-type/'>['results']>[number];
export type PerLearningType = components<'read'>['schemas']['PerLearningTypeEnum'];

const perLearningTypeKeySelector = (perLearningType: PerLearningType) => perLearningType.key;

export type FilterValue = Partial<{
    region: RegionOption['key'],
    countries: Country['id'][],
    disasterTypes: DisasterType['id'][],
    secondarySectors: SecondarySector['key'][],
    perComponents: PerComponent['id'][],
    organizationTypes: OpsLearningOrganizationType['id'][],
    perLearningTypes: PerLearningType['key'][],
    appealStartDateAfter: string,
    appealStartDateBefore: string,
    appealSearchText: string;
}>

interface Props {
    value: FilterValue;
    onChange: (...value: EntriesAsList<FilterValue>) => void;
    secondarySectorOptions: SecondarySector[] | undefined;
    perComponentOptions: PerComponent[] | undefined;
    organizationTypeOptions: OpsLearningOrganizationType[] | undefined,
    organizationTypePending: boolean;
    perLearningTypeOptions: PerLearningType[] | undefined;
}

function Filters(props: Props) {
    const {
        value,
        onChange,
        secondarySectorOptions,
        perComponentOptions,
        organizationTypeOptions,
        organizationTypePending,
        perLearningTypeOptions,
    } = props;

    const strings = useTranslation(i18n);

    const handleRegionSelect = useCallback(
        (
            newValue: RegionOption['key'] | undefined,
            key: 'region',
        ) => {
            onChange(newValue, key);

            if (value.region !== newValue) {
                onChange(undefined, 'countries');
            }
        },
        [onChange, value],
    );

    return (
        <>
            <RegionSelectInput
                name="region"
                label={strings.filterRegionLabel}
                placeholder={strings.filterRegionPlaceholder}
                value={value.region}
                onChange={handleRegionSelect}
            />
            <CountrySelectInput
                name="countries"
                label={strings.filterCountryLabel}
                placeholder={strings.filterCountryPlaceholder}
                value={value.countries}
                onChange={onChange}
                regionId={value.region}
                multiple
                withSelectAllButton
            />
            <DisasterTypeSelectInput
                name="disasterTypes"
                label={strings.filterDisasterTypeLabel}
                placeholder={strings.filterDisasterTypePlaceholder}
                value={value.disasterTypes}
                onChange={onChange}
                multiple
                withSelectAllButton
            />
            {/* NOTE: the change handler takes every filter, so the key type is
            given here; inferred, it would be the narrowest filter's key type */}
            <SelectInput<'secondarySectors', SecondarySector, SecondarySector['key']>
                name="secondarySectors"
                label={strings.filterSectorLabel}
                placeholder={strings.filterSectorPlaceholder}
                options={secondarySectorOptions}
                keySelector={numericKeySelector}
                labelSelector={stringLabelSelector}
                value={value.secondarySectors}
                onChange={onChange}
                multiple
                withSelectAllButton
            />
            <SelectInput<'perComponents', PerComponent, PerComponent['id']>
                name="perComponents"
                label={strings.filterComponentLabel}
                placeholder={strings.filterComponentPlaceholder}
                options={perComponentOptions}
                keySelector={numericIdSelector}
                labelSelector={getFormattedComponentName}
                value={value.perComponents}
                onChange={onChange}
                multiple
                withSelectAllButton
            />
            <SelectInput<'organizationTypes', OpsLearningOrganizationType, OpsLearningOrganizationType['id']>
                name="organizationTypes"
                label={strings.organizationTypesLabel}
                placeholder={strings.organizationTypesLabelPlaceholder}
                options={organizationTypeOptions}
                keySelector={numericIdSelector}
                labelSelector={stringTitleSelector}
                disabled={organizationTypePending}
                value={value.organizationTypes}
                onChange={onChange}
                multiple
                withSelectAllButton
            />
            <SelectInput
                name="perLearningTypes"
                label={strings.perLearningTypesLabel}
                placeholder={strings.perLearningTypesLabelPlaceholder}
                options={perLearningTypeOptions}
                keySelector={perLearningTypeKeySelector}
                labelSelector={stringValueSelector}
                value={value.perLearningTypes}
                onChange={onChange}
                multiple
                withSelectAllButton
            />
            <DateInput
                name="appealStartDateAfter"
                label={strings.appealStartLabel}
                onChange={onChange}
                value={value.appealStartDateAfter}
            />
            <DateInput
                name="appealStartDateBefore"
                label={strings.appealEndLabel}
                onChange={onChange}
                value={value.appealStartDateBefore}
            />
        </>
    );
}

export default Filters;
