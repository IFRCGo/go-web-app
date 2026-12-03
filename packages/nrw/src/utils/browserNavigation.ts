import { useSyncExternalStore } from 'react';

import {
    type NrwNavigation,
    type NrwNavigationType,
} from '../types';

interface Snapshot {
    search: string;
    type: NrwNavigationType;
}

export interface BrowserNavigation {
    subscribe: (listener: () => void) => () => void;
    getSnapshot: () => Snapshot;
    navigate: NrwNavigation['navigate'];
}

// The History API in place of a router: the risk watch only keeps its view in
// the search parameters of a single page.
export function createBrowserNavigation(): BrowserNavigation {
    // As with a router, the first location counts as a history navigation.
    let type: NrwNavigationType = 'pop';
    let snapshot: Snapshot = { search: window.location.search, type };
    const listeners = new Set<() => void>();

    const notify = () => {
        listeners.forEach((listener) => listener());
    };

    const handlePopState = () => {
        type = 'pop';
        notify();
    };

    return {
        subscribe: (listener) => {
            if (listeners.size === 0) {
                window.addEventListener('popstate', handlePopState);
            }
            listeners.add(listener);

            return () => {
                listeners.delete(listener);
                if (listeners.size === 0) {
                    window.removeEventListener('popstate', handlePopState);
                }
            };
        },
        getSnapshot: () => {
            const { search } = window.location;
            if (snapshot.search !== search || snapshot.type !== type) {
                snapshot = { search, type };
            }
            return snapshot;
        },
        navigate: (search, { replace }) => {
            const { pathname, hash } = window.location;
            const url = `${pathname}${search}${hash}`;
            if (replace) {
                window.history.replaceState(null, '', url);
                type = 'replace';
            } else {
                window.history.pushState(null, '', url);
                type = 'push';
            }
            notify();
        },
    };
}

export function useBrowserNavigation(browserNavigation: BrowserNavigation): NrwNavigation {
    const { search, type } = useSyncExternalStore(
        browserNavigation.subscribe,
        browserNavigation.getSnapshot,
    );

    return {
        search,
        type,
        navigate: browserNavigation.navigate,
    };
}
