import {
    useContext,
    useMemo,
} from 'react';

import HeadingLevelContext, {
    getNextHeadingLevel,
    type HeadingLevel,
    type HeadingVariant,
} from '#contexts/heading-level';

/** The look that matches a heading level, for a heading without its own */
export function getDefaultHeadingVariant(level: HeadingLevel): HeadingVariant {
    if (level <= 2) {
        return 'section';
    }
    if (level === 3) {
        return 'card';
    }
    return 'group';
}

/**
 * The heading level for a container's own heading (one below the nearest
 * heading above) and the context value its content should see; the look
 * defaults to the one that matches the level
 */
export function useNestedHeadingLevel(variantFromProps?: HeadingVariant) {
    const { level: parentLevel } = useContext(HeadingLevelContext);
    const level = getNextHeadingLevel(parentLevel);
    const variant = variantFromProps ?? getDefaultHeadingVariant(level);
    const contextValue = useMemo(() => ({ level, variant }), [level, variant]);
    return { level, contextValue };
}
