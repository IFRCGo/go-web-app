import {
    useCallback,
    useMemo,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { SegmentInput } from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';
import { isDefined } from '@togglecorp/fujs';

import { type RegionName } from '../data';

import i18n from './i18n.json';

const ALL_REGIONS = 'all';
type RegionOptionKey = RegionName | typeof ALL_REGIONS;

interface RegionOption {
    key: RegionOptionKey;
    label: string;
}

interface Props {
    /** The regions, with the number of National Societies in each when known */
    regions: Array<{ name: RegionName; displayName: string; count?: number }>;
    value: RegionName | null;
    /** Called with null when all regions are chosen */
    onChange: (region: RegionName | null) => void;
}

function regionKeySelector(option: RegionOption) {
    return option.key;
}
function regionLabelSelector(option: RegionOption) {
    return option.label;
}

/** A choice between all regions and each one, with its number of National Societies */
function PERRegionFilter(props: Props) {
    const {
        regions,
        value,
        onChange,
    } = props;

    const strings = useTranslation(i18n);

    const withCount = useCallback(
        (label: string, count: number | undefined) => (
            isDefined(count)
                ? resolveToString(strings.regionFilterOptionWithCount, { label, count })
                : label
        ),
        [strings],
    );
    const counted = regions.every((region) => isDefined(region.count));
    const total = counted
        ? regions.reduce((sum, region) => sum + (region.count ?? 0), 0)
        : undefined;
    const options = useMemo<RegionOption[]>(
        () => ([
            {
                key: ALL_REGIONS,
                label: withCount(strings.regionFilterAllRegions, total),
            },
            ...regions.map((region) => ({
                key: region.name,
                label: withCount(region.displayName, region.count),
            })),
        ]),
        [withCount, strings, total, regions],
    );

    const handleRegionChange = useCallback(
        (key: RegionOptionKey) => onChange(key === ALL_REGIONS ? null : key),
        [onChange],
    );

    return (
        <SegmentInput
            name={undefined}
            ariaLabel={strings.regionFilterLabel}
            options={options}
            keySelector={regionKeySelector}
            labelSelector={regionLabelSelector}
            value={value ?? ALL_REGIONS}
            onChange={handleRegionChange}
        />
    );
}

export default PERRegionFilter;
