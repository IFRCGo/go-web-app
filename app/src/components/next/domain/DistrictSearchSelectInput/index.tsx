import {
    useContext,
    useState,
} from 'react';
import { FormStateContext } from '@ifrc-go/ui/contexts';
import { useDebouncedValue } from '@ifrc-go/ui/hooks';
import {
    SelectLayout,
    type SelectLayoutProps,
} from '@ifrc-go/ui/next/base';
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

/** Omit that keeps the branches of a union apart (a plain Omit merges them) */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

type Props<NAME> = DistributiveOmit<
    DomainSearchSelectInputProps<NAME, DistrictItem, number>,
    'withDiffView' | 'prevValue'
> & {
    /** Searches only the districts of this country */
    countryId?: number;
};

/**
 * A select that searches the districts of a country; `multiple` for
 * several, where select-all picks every district of the country
 */
function DistrictSearchSelectInput<const NAME>(props: Props<NAME>) {
    const {
        className,
        name,
        label,
        ariaLabel,
        hint,
        error,
        disabled: disabledFromProps,
        readOnly: readOnlyFromProps,
        required,
        variant: variantFromProps,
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

    const formState = useContext(FormStateContext);
    const disabled = disabledFromProps ?? formState.disabled;
    const readOnly = readOnlyFromProps ?? formState.readOnly;
    const variant = variantFromProps ?? formState.inputVariant ?? 'form';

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

    return (
        <SelectLayout
            // eslint-disable-next-line react/jsx-props-no-spreading
            {...({ multiple, value, onChange } as SelectLayoutProps<NAME, DistrictItem, number>)}
            className={className}
            name={name}
            label={label}
            ariaLabel={ariaLabel}
            hint={hint}
            error={error}
            disabled={disabled || selectAllPending}
            readOnly={readOnly}
            required={required}
            variant={variant}
            icons={before}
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
            selectedOnTop
            withoutClearButton={withoutClearButton}
            onSelectAll={withSelectAllButton && isDefined(countryId)
                ? handleSelectAll
                : undefined}
        />
    );
}

export default DistrictSearchSelectInput;
