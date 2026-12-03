import { createContext } from 'react';

export interface NrwConfig {
    // Base URL of the NRW API, with protocol.
    apiEndpoint: string;
    mapboxAccessToken: string;
}

const NrwConfigContext = createContext<NrwConfig>({
    apiEndpoint: '',
    mapboxAccessToken: '',
});

export default NrwConfigContext;
