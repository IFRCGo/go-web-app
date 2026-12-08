import {
    useEffect,
    useState,
} from 'react';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

// NOTE: shared across hooks so the map layer and the legend read a file once
const cache = new Map<string, Promise<unknown>>();

function loadFile<T>(url: string, load: (url: string) => Promise<T>) {
    const cached = cache.get(url);
    if (cached) {
        return cached as Promise<T>;
    }
    const request = load(url);
    cache.set(url, request);
    return request;
}

interface LoadedFile<T> {
    url: string;
    content?: T;
    errored?: boolean;
}

// NOTE: `load` must be a module-level function so the effect does not rerun every render
function useFileContent<T>(url: string | undefined, load: (url: string) => Promise<T>) {
    const [loaded, setLoaded] = useState<LoadedFile<T>>();

    useEffect(
        () => {
            if (isNotDefined(url)) {
                return undefined;
            }
            let cancelled = false;
            loadFile(url, load)
                .then((content) => {
                    if (!cancelled) {
                        setLoaded({ url, content });
                    }
                })
                .catch(() => {
                    // NOTE: drop the failed promise so the next mount retries
                    cache.delete(url);
                    if (!cancelled) {
                        setLoaded({ url, errored: true });
                    }
                });
            return () => {
                cancelled = true;
            };
        },
        [url, load],
    );

    const isCurrent = isDefined(url) && loaded?.url === url;

    return {
        content: isCurrent ? loaded.content : undefined,
        errored: isCurrent && loaded.errored === true,
        pending: isDefined(url) && !isCurrent,
    };
}

export default useFileContent;
