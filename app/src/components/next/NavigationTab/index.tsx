import { useContext } from 'react';
import {
    matchPath,
    useLocation,
} from 'react-router-dom';
import {
    NavigationTab as NavigationTabBase,
    type NavigationTabProps as NavigationTabBaseProps,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    isFalsyString,
    isNotDefined,
    isTruthyString,
} from '@togglecorp/fujs';

import RouteContext from '#contexts/route';
import useLink from '#hooks/domain/useLink';
import { type WrappedRoutes } from '#routes';
import { type UrlParams } from '#utils/domain/link';

type Props = Omit<NavigationTabBaseProps, 'href' | 'active'> & {
    /** A route key, never a path */
    to: keyof WrappedRoutes | undefined | null;
    urlParams?: UrlParams;
    urlSearch?: string;
    urlHash?: string;
    /** The tab is only active when this route param also matches its `urlParams` value */
    matchParam?: string;
    /** The tab stays active on the child routes of its route */
    parentRoute?: boolean;
};

/**
 * The library NavigationTab with route keys: it resolves the route into an
 * href, disables tabs the user cannot open and marks the tab of the current
 * route as active.
 */
function NavigationTab(props: Props) {
    const {
        to,
        urlParams,
        urlSearch,
        urlHash,
        matchParam,
        parentRoute,
        disabled,
        ...tabProps
    } = props;

    const location = useLocation();
    const routes = useContext(RouteContext);
    const { to: path, disabled: routeDisabled } = useLink({ external: false, to, urlParams });

    let href = path;
    if (path) {
        const search = urlSearch ? `?${urlSearch}` : '';
        const hash = urlHash ? `#${urlHash}` : '';
        href = `${path}${search}${hash}`;
    }

    const getIsActive = () => {
        if (isNotDefined(to)) {
            return false;
        }

        const pathname = isTruthyString(location.hash)
            ? `${location.pathname}${location.hash}`
            : location.pathname;
        const { absolutePath } = routes[to];
        const testPath = isTruthyString(urlHash)
            ? `${absolutePath}#${urlHash}`
            : absolutePath;
        const match = matchPath({ path: testPath, end: !parentRoute }, pathname);

        if (isNotDefined(match)) {
            return false;
        }
        if (isFalsyString(matchParam)) {
            return true;
        }

        const paramValue = match.params[matchParam];
        return isDefined(paramValue) && String(urlParams?.[matchParam]) === paramValue;
    };

    return (
        <NavigationTabBase
            // eslint-disable-next-line react/jsx-props-no-spreading
            {...tabProps}
            href={href}
            active={getIsActive()}
            disabled={disabled || routeDisabled}
        />
    );
}

export default NavigationTab;
