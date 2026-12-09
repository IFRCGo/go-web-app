import { generatePath } from 'react-router-dom';
import { isNotDefined } from '@togglecorp/fujs';

import { type WrappedRoutes } from '../../App/routes';

export interface UrlParams {
    [key: string]: string | number | null | undefined;
}

// NOTE: react-router's generatePath only accepts string | null | undefined
// params, so numeric ids need to be stringified before being passed along
function toGeneratePathParams(urlParams: UrlParams | undefined) {
    if (isNotDefined(urlParams)) {
        return undefined;
    }

    return Object.fromEntries(
        Object.entries(urlParams).map(
            ([key, value]) => [key, typeof value === 'number' ? String(value) : value],
        ),
    );
}

export function resolvePath(
    to: keyof WrappedRoutes,
    routes: WrappedRoutes,
    urlParams: UrlParams | undefined,
) {
    const route = routes[to];

    try {
        const resolvedPath = generatePath(
            route.absoluteForwardPath,
            toGeneratePathParams(urlParams),
        );
        return {
            ...route,
            resolvedPath,
        };
    } catch {
        return {
            ...route,
            resolvedPath: undefined,
        };
    }
}
