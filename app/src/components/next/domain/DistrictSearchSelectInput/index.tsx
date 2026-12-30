import { useState } from 'react';
import { useDebouncedValue } from '@ifrc-go/ui/hooks';
import {
    SearchSelectInput,
    type SearchSelectInputProps,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    isNotDefined,
    unique,
} from '@togglecorp/fujs';

import {
    type GoApiResponse,
    type GoApiUrlQuery,
    useLazyRequest,
    useRequest,
} from '#utils/restRequest';
import { type DistributiveOmit } from '#utils/types';

import { type DomainSearchSelectInputProps } from '../types';

type GetDistrictParams = GoApiUrlQuery<'/api/v2/district/'>;
type GetDistrictResponse = GoApiResponse<'/api/v2/district/'>;

export type DistrictItem = Pick<NonNullable<GetDistrictResponse['results']>[number], 'id' | 'name'>;

function keySelector(district: DistrictItem) {
    return district.id;
}
function labelSelector(district: DistrictItem) {
    return district.name;
}

type Props<NAME> = DistributiveOmit<
    DomainSearchSelectInputProps<NAME, DistrictItem, number>,
    'withDiffView' | 'prevValue' | 'onSelectAll'
> & {
    /** Searches only the districts of this country */
    countryId?: number;
};

function CountryDistrictSearchSelectInput<const NAME>(props: Props<NAME>) {
    const {
        className,
        name,
        label,
        ariaLabel,
        hint,
        warning,
        error,
        disabled,
        readOnly,
        required,
        variant,
        options,
        onOptionsChange,
        placeholder,
        autoFocus,
        before,
        multiple,
        value,
        onChange,
        withoutClearButton,
        withSelectAllButton,
        countryId,
    } = props;

    const [opened, setOpened] = useState(false);
    const [searchText, setSearchText] = useState<string | undefined>('');
    const debouncedSearchText = useDebouncedValue(searchText);

    const {
        pending,
        error: searchError,
        response,
    } = useRequest({
        skip: isNotDefined(countryId) || !opened,
        url: '/api/v2/district/',
        query: {
            country: countryId,
            search: debouncedSearchText,
            limit: 20,
        },
        preserveResponse: true,
    });

    const {
        pending: selectAllPending,
        trigger: triggerSelectAll,
    } = useLazyRequest({
        method: 'GET',
        url: '/api/v2/district/',
        query: (ctx: GetDistrictParams) => ctx,
        onSuccess: (allDistricts) => {
            const allDistrictKeys = allDistricts.results?.map(keySelector) ?? [];
            if (!multiple || allDistrictKeys.length === 0) {
                return;
            }
            (onChange as (newValue: number[], inputName: NAME) => void)(allDistrictKeys, name);
            onOptionsChange?.((existingOptions) => unique(
                [...(existingOptions ?? []), ...(allDistricts.results ?? [])],
                keySelector,
            ));
        },
    });

    // NOTE: the search lists only the first page of districts, so select-all
    // fetches every district of the country instead of picking the listed ones
    const handleSelectAll = () => {
        triggerSelectAll({
            country: countryId,
            limit: 9999,
        });
    };

    // NOTE: the props unions pair label with ariaLabel, and `multiple` with the
    // value, handler and select-all types
    const unionProps = {
        label,
        ariaLabel,
        multiple,
        value,
        onChange,
        withoutClearButton,
        withSelectAllButton: withSelectAllButton && isDefined(countryId),
        onSelectAll: handleSelectAll,
    } as SearchSelectInputProps<NAME, DistrictItem, number>;

    return (
        <SearchSelectInput
            // eslint-disable-next-line react/jsx-props-no-spreading
            {...unionProps}
            className={className}
            name={name}
            hint={hint}
            warning={warning}
            error={error}
            disabled={selectAllPending ? true : disabled}
            readOnly={readOnly}
            required={required}
            variant={variant}
            before={before}
            options={options}
            onOptionsChange={onOptionsChange}
            searchOptions={response?.results}
            onSearchValueChange={setSearchText}
            optionsPending={pending}
            optionsErrored={!!searchError}
            totalOptionsCount={response?.count ?? 0}
            onShowDropdownChange={setOpened}
            keySelector={keySelector}
            labelSelector={labelSelector}
            placeholder={placeholder}
            autoFocus={autoFocus}
        />
    );
}

/**
 * A select that searches the districts of a country; `multiple` for
 * several, where select-all picks every district of the country
 */
function DistrictSearchSelectInput<const NAME>(props: Props<NAME>) {
    const { countryId } = props;

    // NOTE: a new country starts a new search, so the options of the previous
    // country are not offered while those of the new one load
    return (
        <CountryDistrictSearchSelectInput
            key={countryId}
            // eslint-disable-next-line react/jsx-props-no-spreading
            {...props}
        />
    );
}

export default DistrictSearchSelectInput;
