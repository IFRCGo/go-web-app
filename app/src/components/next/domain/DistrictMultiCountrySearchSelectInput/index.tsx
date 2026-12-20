import { useState } from 'react';
import { useDebouncedValue } from '@ifrc-go/ui/hooks';
import {
    SearchSelectInput,
    type SearchSelectInputProps,
} from '@ifrc-go/ui/next';
import { isNotDefined } from '@togglecorp/fujs';

import { type DistrictItem } from '#components/next/domain/DistrictSearchSelectInput';
import { useRequest } from '#utils/restRequest';
import { type DistributiveOmit } from '#utils/types';

import { type DomainSearchSelectInputProps } from '../types';

function keySelector(district: DistrictItem) {
    return district.id;
}
function labelSelector(district: DistrictItem) {
    return district.name;
}

type Props<NAME> = DistributiveOmit<
    DomainSearchSelectInputProps<NAME, DistrictItem, number>,
    'withDiffView' | 'prevValue' | 'onSelectAll' | 'withSelectAllButton'
> & {
    /** Searches the districts of these countries */
    countryIds?: number[];
};

/** A select that searches the districts of several countries; `multiple` for several */
function DistrictMultiCountrySearchSelectInput<const NAME>(props: Props<NAME>) {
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
        countryIds,
    } = props;

    const [opened, setOpened] = useState(false);
    const [searchText, setSearchText] = useState<string | undefined>('');
    const debouncedSearchText = useDebouncedValue(searchText);

    const {
        pending,
        error: searchError,
        response,
    } = useRequest({
        skip: isNotDefined(countryIds) || !opened,
        url: '/api/v2/district/',
        query: {
            country__in: countryIds,
            search: debouncedSearchText,
            limit: 20,
        },
    });

    // NOTE: the props unions pair label with ariaLabel, and `multiple` with the
    // value and handler types
    const unionProps = {
        label,
        ariaLabel,
        multiple,
        value,
        onChange,
        withoutClearButton,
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
            disabled={disabled}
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

export default DistrictMultiCountrySearchSelectInput;
