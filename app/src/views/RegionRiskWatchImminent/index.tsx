import { useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';

import RiskImminentEvents from '#components/domain/RiskImminentEvents';
import { getGeoJsonBounds } from '#utils/geo';
import { type RegionOutletContext } from '#utils/outletContext';

// TODO: Add historic data chart
// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const { regionResponse } = useOutletContext<RegionOutletContext>();

    const bbox = useMemo(
        () => (regionResponse
            ? getGeoJsonBounds(regionResponse.bbox)
            : undefined),
        [regionResponse],
    );

    if (!regionResponse) {
        return null;
    }

    return (
        <RiskImminentEvents
            variant="region"
            regionId={regionResponse.id}
            title={regionResponse.region_name}
            bbox={bbox}
        />
    );
}

Component.displayName = 'RegionImminentRiskWatch';
