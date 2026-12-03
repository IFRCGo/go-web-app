import {
    useCallback,
    useMemo,
    useState,
} from 'react';
import { AlertContainer } from '@ifrc-go/ui';
import {
    AlertContext,
    type AlertContextProps,
    type AlertParams,
    LanguageContext,
} from '@ifrc-go/ui/contexts';
import { unique } from '@togglecorp/fujs';

import NationalRiskWatch from '../../NationalRiskWatch';
import {
    createBrowserNavigation,
    useBrowserNavigation,
} from '../../utils/browserNavigation';
import bundledLanguageContext from '../../utils/bundledLanguageContext';
import {
    appTitle,
    mapboxAccessToken,
    nrwApiEndpoint,
} from '../config';

import styles from './styles.module.css';

const browserNavigation = createBrowserNavigation();

function App() {
    const navigation = useBrowserNavigation(browserNavigation);

    const [alerts, setAlerts] = useState<AlertParams[]>([]);

    const addAlert = useCallback((alert: AlertParams) => {
        setAlerts((prevAlerts) => unique(
            [...prevAlerts, alert],
            (a) => a.name,
        ) ?? prevAlerts);
    }, []);

    const removeAlert = useCallback((name: AlertParams['name']) => {
        setAlerts((prevAlerts) => prevAlerts.filter((alert) => alert.name !== name));
    }, []);

    const updateAlert = useCallback((name: AlertParams['name'], params: Omit<AlertParams, 'name'>) => {
        setAlerts((prevAlerts) => prevAlerts.map(
            (alert) => (alert.name === name ? { ...params, name } : alert),
        ));
    }, []);

    const alertContextValue = useMemo<AlertContextProps>(() => ({
        alerts,
        addAlert,
        updateAlert,
        removeAlert,
    }), [alerts, addAlert, updateAlert, removeAlert]);

    return (
        <LanguageContext.Provider value={bundledLanguageContext}>
            <AlertContext.Provider value={alertContextValue}>
                <title>{appTitle}</title>
                <div className={styles.app}>
                    <NationalRiskWatch
                        apiEndpoint={nrwApiEndpoint}
                        mapboxAccessToken={mapboxAccessToken}
                        navigation={navigation}
                        variant="page"
                    />
                </div>
                <AlertContainer />
            </AlertContext.Provider>
        </LanguageContext.Provider>
    );
}

export default App;
