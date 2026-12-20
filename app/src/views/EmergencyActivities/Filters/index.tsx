import {
    useCallback,
    useState,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { SelectInput } from '@ifrc-go/ui/next';
import {
    numericIdSelector,
    stringTitleSelector,
    stringValueSelector,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';
import {
    type EntriesAsList,
    type SetValueArg,
} from '@togglecorp/toggle-form';

import CountrySelectInput from '#components/next/domain/CountrySelectInput';
import DistrictMultiCountrySearchSelectInput from '#components/next/domain/DistrictMultiCountrySearchSelectInput';
import { type DistrictItem } from '#components/next/domain/DistrictSearchSelectInput';
import NationalSocietySelectInput from '#components/next/domain/NationalSocietySelectInput';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import type { GoApiResponse } from '#utils/restRequest';
import { useRequest } from '#utils/restRequest';

import i18n from './i18n.json';

type DeploymentsEmergencyProjectStatus = NonNullable<GoApiResponse<'/api/v2/global-enums/'>['deployments_emergency_project_status']>[number];
export type FilterValue = Partial<{
    reporting_ns: number[];
    deployed_eru: number[];
    sector: number[];
    status: string[];
    country: number[];
    districts: number[];
}>

function emergencyProjectStatusSelector(option: DeploymentsEmergencyProjectStatus) {
    return option.key;
}

interface Props {
    value: FilterValue;
    onChange: (value: SetValueArg<FilterValue>) => void;
    disabled?: boolean;
}

function Filters(props: Props) {
    const {
        value,
        onChange,
        disabled,
    } = props;

    const [districtOptions, setDistrictOptions] = useState<DistrictItem[] | null | undefined>();
    const {
        response: emergencyProjectOptions,
        pending: emergencyProjectOptionsPending,
    } = useRequest({
        url: '/api/v2/emergency-project/options/',
        preserveResponse: true,
    });
    const {
        deployments_emergency_project_status: emergencyProjectStatusOptions,
    } = useGlobalEnums();

    const strings = useTranslation(i18n);

    const handleInputChange = useCallback((...args: EntriesAsList<FilterValue>) => {
        const [val, key] = args;
        if (onChange) {
            onChange((oldFilterValue) => {
                const newFilterValue = {
                    ...oldFilterValue,
                    [key]: val,
                };

                return newFilterValue;
            });
        }
    }, [onChange]);

    const handleCountryInputChange = useCallback(
        (newValue: number[]) => {
            onChange((oldFilterValue) => {
                const newFilterValue = {
                    ...oldFilterValue,
                    country: newValue,
                    districts: [],
                };

                return newFilterValue;
            });
        },
        [onChange],
    );

    // NOTE: the filters have no visible label, so the placeholder also names them
    return (
        <>
            <NationalSocietySelectInput
                name="reporting_ns"
                ariaLabel={strings.emergencyActivityFilterReportingNs}
                placeholder={strings.emergencyActivityFilterReportingNs}
                multiple
                value={value.reporting_ns}
                onChange={handleInputChange}
                disabled={disabled}
            />
            <NationalSocietySelectInput
                name="deployed_eru"
                ariaLabel={strings.emergencyActivityFilterEru}
                placeholder={strings.emergencyActivityFilterEru}
                multiple
                value={value.deployed_eru}
                onChange={handleInputChange}
                disabled={disabled}
            />
            <SelectInput
                name="sector"
                ariaLabel={strings.emergencyActivityFilterSector}
                placeholder={strings.emergencyActivityFilterSector}
                multiple
                options={emergencyProjectOptions?.sectors}
                value={value.sector}
                keySelector={numericIdSelector}
                labelSelector={stringTitleSelector}
                onChange={handleInputChange}
                disabled={disabled || emergencyProjectOptionsPending}
            />
            <SelectInput
                name="status"
                ariaLabel={strings.emergencyActivityFilterStatus}
                placeholder={strings.emergencyActivityFilterStatus}
                multiple
                options={emergencyProjectStatusOptions}
                value={value.status}
                keySelector={emergencyProjectStatusSelector}
                labelSelector={stringValueSelector}
                onChange={handleInputChange}
                disabled={disabled}
            />
            <CountrySelectInput
                name="country"
                ariaLabel={strings.emergencyActivityFilterCountry}
                placeholder={strings.emergencyActivityFilterCountry}
                multiple
                value={value.country}
                onChange={handleCountryInputChange}
                disabled={disabled}
            />
            <DistrictMultiCountrySearchSelectInput
                name="districts"
                ariaLabel={strings.emergencyActivityFilterDistrict}
                placeholder={strings.emergencyActivityFilterDistrict}
                multiple
                disabled={isNotDefined(value.country) || disabled
                    || (isDefined(value.country) && value.country.length < 1)}
                countryIds={value?.country}
                onChange={handleInputChange}
                options={districtOptions}
                onOptionsChange={setDistrictOptions}
                value={value.districts}
            />
        </>
    );
}

export default Filters;
