import { Fragment } from 'react';
import {
    _cs,
    isNotDefined,
} from '@togglecorp/fujs';

// NOTE: shares the v2 string (same "common" namespace key); the file moves
// here when v2 is removed
import i18n from '#components/ReducedListDisplay/i18n.json';
import useTranslation from '#hooks/useTranslation';
import DropdownLayout from '#next/base/DropdownLayout';
import TextLayout from '#next/base/TextLayout';
import { resolveToString } from '#utils/translation';

import styles from './styles.module.css';

const SEPARATOR = ', ';

export interface Props<DATUM> {
    className?: string;
    /** The items, in the order they are shown */
    data: DATUM[] | null | undefined;
    keySelector: (datum: DATUM, index: number) => string | number;
    /** What an item shows: its name, or a link to it */
    labelSelector: (datum: DATUM, index: number) => React.ReactNode;
    /** Heading of the popup that lists every item */
    heading?: React.ReactNode;
    /**
     * Items shown before "and N more"; a list at most one item longer is
     * shown in full. Defaults to 2
     */
    numVisibleItems?: number;
}

/**
 * A short inline list: the first items, separated by commas, then an
 * "and N more" button that opens a popup listing every item. Renders
 * nothing for an empty list.
 */
function ReducedListDisplay<DATUM>(props: Props<DATUM>) {
    const {
        className,
        data,
        keySelector,
        labelSelector,
        heading,
        numVisibleItems = 2,
    } = props;

    const strings = useTranslation(i18n);

    if (isNotDefined(data) || data.length === 0) {
        return null;
    }

    // NOTE: "and 1 more" would take the place of the one item it hides
    const reduced = data.length > numVisibleItems + 1;
    const visibleData = reduced ? data.slice(0, numVisibleItems) : data;

    return (
        <span className={_cs(styles.reducedListDisplay, className)}>
            {visibleData.map((datum, index) => (
                <Fragment key={keySelector(datum, index)}>
                    {index > 0 && SEPARATOR}
                    {labelSelector(datum, index)}
                </Fragment>
            ))}
            {reduced && (
                <>
                    {' '}
                    <DropdownLayout
                        tone="neutral"
                        fill="none"
                        shape="inline"
                        withUnderline
                        withTextFlow
                        label={resolveToString(
                            strings.reducedListDisplayMoreLabel,
                            { n: data.length - numVisibleItems },
                        )}
                        ariaHasPopup="dialog"
                        popupClassName={styles.popup}
                        withoutDropdownIcon
                        persistent
                    >
                        <div className={styles.content}>
                            {heading && (
                                <TextLayout
                                    as="div"
                                    fontWeight="semibold"
                                >
                                    {heading}
                                </TextLayout>
                            )}
                            <ul className={styles.list}>
                                {data.map((datum, index) => (
                                    <li key={keySelector(datum, index)}>
                                        {labelSelector(datum, index)}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </DropdownLayout>
                </>
            )}
        </span>
    );
}

export default ReducedListDisplay;
