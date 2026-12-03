import '../nrw.css';

import { useMemo } from 'react';
import { RequestContext } from '@togglecorp/toggle-request';

import NrwConfigContext, { type NrwConfig } from '../contexts/NrwConfigContext';
import { type NrwNavigation } from '../types';
import { createNrwRequestContext } from '../utils/restRequest/nrw';
import NrwDashboard, { type NrwDashboardVariant } from './NrwDashboard';

export interface Props {
    // Base URL of the NRW API, with protocol.
    apiEndpoint: string;
    mapboxAccessToken: string;
    // The URL state the risk watch keeps its view in: react-router in the GO
    // app, the History API when standalone.
    navigation: NrwNavigation;
    // ISO 3166-1 alpha-3 codes. Without them, the `countries` search parameter decides.
    countries?: string[];
    // `page` fills its container below its own navigation bar, with the PDF export;
    // `section` sits inside a host page.
    variant?: NrwDashboardVariant;
}

function NationalRiskWatch(props: Props) {
    const {
        apiEndpoint,
        mapboxAccessToken,
        navigation,
        countries,
        variant = 'section',
    } = props;

    const config = useMemo<NrwConfig>(
        () => ({ apiEndpoint, mapboxAccessToken }),
        [apiEndpoint, mapboxAccessToken],
    );

    // NOTE: This replaces the host's request context, so the risk watch only
    // talks to the NRW API whatever the host app is configured for.
    const requestContext = useMemo(
        () => createNrwRequestContext(apiEndpoint),
        [apiEndpoint],
    );

    return (
        <NrwConfigContext.Provider value={config}>
            <RequestContext.Provider value={requestContext}>
                <NrwDashboard
                    navigation={navigation}
                    countries={countries}
                    variant={variant}
                />
            </RequestContext.Provider>
        </NrwConfigContext.Provider>
    );
}

export default NationalRiskWatch;
