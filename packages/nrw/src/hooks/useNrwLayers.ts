import {
    useCallback,
    useMemo,
} from 'react';
import { isDefined } from '@togglecorp/fujs';

import {
    type NrwEvent,
    type NrwEventHazardType,
    type NrwLayer,
    type NrwLayerName,
    type VisibleLayersChangeHandler,
} from '../types';
import { useNrwRequest } from '../utils/restRequest';

function useNrwLayers(props: {
    visibleLayers: NrwLayerName[];
    onVisibleLayersChange: VisibleLayersChangeHandler;
    hazardType?: NrwEventHazardType;
    selectedEvent?: Pick<NrwEvent, 'availableLayers'>;
}) {
    const {
        visibleLayers,
        onVisibleLayersChange,
        hazardType,
        selectedEvent,
    } = props;

    const { response: staticLayersResponse } = useNrwRequest({
        url: '/layers',
        query: isDefined(hazardType) ? { hazardType } : undefined,
    });

    const availableLayers = useMemo((): NrwLayer[] => {
        const staticLayers = staticLayersResponse ?? [];
        const eventLayers = selectedEvent?.availableLayers ?? [];

        return [...staticLayers, ...eventLayers];
    }, [staticLayersResponse, selectedEvent]);

    const handleLayerToggle = useCallback(
        (name: NrwLayerName) => {
            onVisibleLayersChange(
                visibleLayers.includes(name)
                    ? visibleLayers.filter((visibleName) => visibleName !== name)
                    : [...visibleLayers, name],
            );
        },
        [visibleLayers, onVisibleLayersChange],
    );

    return {
        availableLayers,
        visibleLayers,
        handleLayerToggle,
    };
}

export default useNrwLayers;
