import {
    type Dispatch,
    type SetStateAction,
    useCallback,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    ListView,
    RemovableItem,
} from '@ifrc-go/ui/next';
import { randomString } from '@togglecorp/fujs';
import {
    type Error,
    getErrorObject,
    getErrorString,
} from '@togglecorp/toggle-form';

import CountrySelectInput from '#components/next/domain/CountrySelectInput';
import DistrictSearchSelectInput, { type DistrictItem } from '#components/next/domain/DistrictSearchSelectInput';

import { type PartialCountryDistrict } from '../../schema';

import i18n from './i18n.json';

interface Props {
    value: PartialCountryDistrict;
    /** The row's own error (the list error keyed by its client_id) */
    error: Error<PartialCountryDistrict> | undefined;
    onChange: (value: PartialCountryDistrict, index: number) => void;
    onRemove: (index: number) => void;
    index: number;
    districtOptions: DistrictItem[] | null | undefined;
    setDistrictOptions: Dispatch<SetStateAction<DistrictItem[] | null | undefined>>;
}

function CountryProvinceInput(props: Props) {
    const {
        error: errorFromProps,
        onChange,
        value,
        index,
        onRemove,
        districtOptions,
        setDistrictOptions,
    } = props;

    const strings = useTranslation(i18n);
    const error = getErrorObject(errorFromProps);

    const handleCountryChange = useCallback(
        (newValue: number | undefined) => {
            onChange({
                ...value,
                client_id: value?.client_id ?? randomString(),
                country: newValue,
                district: [],
            }, index);
        },
        [onChange, value, index],
    );

    const handleDistrictChange = useCallback(
        (newValue: number[] | undefined) => {
            onChange({
                ...value,
                client_id: value?.client_id ?? randomString(),
                district: newValue,
            }, index);
        },
        [onChange, value, index],
    );

    return (
        <RemovableItem
            name={index}
            onRemove={onRemove}
            removeLabel={strings.flashUpdateRemove}
            error={getErrorString(errorFromProps)}
        >
            <ListView
                layout="grid"
                layoutOptions={{ numPreferredColumns: 2 }}
            >
                <CountrySelectInput
                    name="country"
                    label={strings.flashUpdateFormContextCountryLabel}
                    value={value.country}
                    onChange={handleCountryChange}
                    error={getErrorString(error?.country)}
                    required
                />
                <DistrictSearchSelectInput
                    name="district"
                    label={strings.flashUpdateFormContextProvinceLabel}
                    multiple
                    withSelectAllButton
                    countryId={value.country}
                    options={districtOptions}
                    onOptionsChange={setDistrictOptions}
                    value={value.district}
                    onChange={handleDistrictChange}
                    error={getErrorString(error?.district)}
                />
            </ListView>
        </RemovableItem>
    );
}

export default CountryProvinceInput;
