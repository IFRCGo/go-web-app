import {
    useOutletContext,
    useParams,
} from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    HtmlDisplay,
    ListView,
    Section,
} from '@ifrc-go/ui/next';
import { type LngLatBoundsLike } from 'mapbox-gl';

import ActiveOperationMap from '#components/domain/ActiveOperationMap';
import AppealsOverYearsChart from '#components/domain/AppealsOverYearsChart';
import AppealsTable from '#components/next/domain/AppealsTable';
import HighlightedOperations from '#components/next/domain/HighlightedOperations';
import RegionKeyFigures from '#components/next/domain/RegionKeyFigures';
import { getGeoJsonBounds } from '#utils/geo';
import { type RegionOutletContext } from '#utils/outletContext';

import RecentEmergenciesTable from './RecentEmergenciesTable';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const { regionId } = useParams<{ regionId: string }>();
    const { regionResponse } = useOutletContext<RegionOutletContext>();

    const bbox: LngLatBoundsLike | undefined = regionResponse
        ? getGeoJsonBounds(regionResponse.bbox)
        : undefined;

    const strings = useTranslation(i18n);

    return (
        <ListView
            layout="block"
            spacing="3xl"
        >
            <HighlightedOperations
                variant="region"
                regionId={Number(regionId)}
            />
            <ActiveOperationMap
                variant="region"
                mapTitle={strings.fullScreenHeading}
                regionId={Number(regionId)}
                bbox={bbox}
                presentationModeAdditionalBeforeContent={(
                    <RegionKeyFigures
                        regionResponse={regionResponse}
                        regionId={Number(regionId)}
                    />
                )}
            />
            <AppealsTable
                variant="region"
                regionId={Number(regionId)}
            />
            <AppealsOverYearsChart regionId={Number(regionId)} />
            <RecentEmergenciesTable regionId={Number(regionId)} />
            {regionResponse?.emergency_snippets?.map(
                (emergencySnippet) => (
                    <Section
                        key={emergencySnippet.id}
                        heading={emergencySnippet.title}
                    >
                        <HtmlDisplay value={emergencySnippet.snippet} />
                    </Section>
                ),
            )}
        </ListView>
    );
}

Component.displayName = 'RegionOperations';
