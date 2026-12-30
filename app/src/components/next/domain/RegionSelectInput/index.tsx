import { SelectInput } from '@ifrc-go/ui/next';
import { stringValueSelector } from '@ifrc-go/ui/utils';

import { type components } from '#generated/types';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';

import { type DomainSelectInputProps } from '../types';

export type RegionOption = components<'read'>['schemas']['ApiRegionNameEnum'];

function regionKeySelector(option: RegionOption) {
    return option.key;
}

type Props<NAME> = DomainSelectInputProps<NAME, RegionOption, RegionOption['key']>;

/** A select over GO's regions; `multiple` for several */
function RegionSelectInput<const NAME>(props: Props<NAME>) {
    const { api_region_name: regionOptions } = useGlobalEnums();

    return (
        <SelectInput
            // eslint-disable-next-line react/jsx-props-no-spreading
            {...props}
            options={regionOptions}
            keySelector={regionKeySelector}
            labelSelector={stringValueSelector}
        />
    );
}

export default RegionSelectInput;
