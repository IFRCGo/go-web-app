import { useContext } from 'react';
import {
    ArrowLeftLineIcon,
    ChevronRightLineIcon,
} from '@ifrc-go/icons';
import { _cs } from '@togglecorp/fujs';

import HeadingLevelContext from '#contexts/heading-level';
import SurfaceContext, { getContrastBackground } from '#contexts/surface';
import useTranslation from '#hooks/useTranslation';
import InlineLayout from '#next/base/InlineLayout';
import ListLayout from '#next/base/ListLayout';
import TextLayout from '#next/base/TextLayout';
import { useNestedHeadingLevel } from '#next/utils/heading';
import { getBackgroundColorClassName } from '#utils/style';

import Button from '../Button';
import Heading from '../Heading';

import i18n from './i18n.json';
import styles from './styles.module.css';

const surfaces = {
    background: { background: 'background', dark: false },
    foreground: { background: 'foreground', dark: false },
} as const;

export interface Props<NAME> {
    className?: string;
    /** Passed back when the item is opened or left */
    name: NAME;
    /** Before the heading, such as the marker the item has on a map */
    icon?: React.ReactNode;
    heading: React.ReactNode;
    /**
     * A short muted qualifier right after the heading in the list, such as an
     * event's hazard type; a long heading cuts short so it stays in view
     */
    headingSuffix?: React.ReactNode;
    /** A short reading on the heading row in the list, such as a count and its bar */
    summary?: React.ReactNode;
    /** Under the heading, such as the item's facts; they stay when it is open */
    description?: React.ReactNode;
    /**
     * The item stands in place of the list: its heading with a way back, then
     * its details (the children)
     */
    open?: boolean;
    onOpen: (name: NAME) => void;
    onBack: (name: NAME) => void;
    children?: React.ReactNode;
}

/**
 * An item of a DrillDownList. In the list it is a compact row on the
 * contrasting surface that opens anywhere on it; open, its heading takes
 * the place and look of the heading of what holds the list (a panel), with
 * a way back, and its details follow.
 */
function DrillDownItem<const NAME>(props: Props<NAME>) {
    const {
        className,
        name,
        icon,
        heading,
        headingSuffix,
        summary,
        description,
        open,
        onOpen,
        onBack,
        children,
    } = props;

    const strings = useTranslation(i18n);
    const { background } = useContext(SurfaceContext);
    const { level, contextValue } = useNestedHeadingLevel();

    if (open) {
        return (
            <ListLayout
                className={className}
                layout="block"
                spacing="sm"
            >
                {/* NOTE: the heading stays at the top while the details scroll under it */}
                <ListLayout
                    className={_cs(styles.openHeader, getBackgroundColorClassName(background))}
                    layout="block"
                    spacing="sm"
                >
                    <InlineLayout
                        spacing="3xs"
                        before={(
                            <Button
                                name={name}
                                onClick={onBack}
                                variant="icon"
                                ariaLabel={strings.drillDownItemBackLabel}
                            >
                                <ArrowLeftLineIcon />
                            </Button>
                        )}
                    >
                        <Heading level={level}>
                            {heading}
                        </Heading>
                    </InlineLayout>
                    {description && (
                        <InlineLayout
                            spacing="3xs"
                            before={icon}
                        >
                            {description}
                        </InlineLayout>
                    )}
                </ListLayout>
                {/* NOTE: the details sit under the item's heading */}
                <HeadingLevelContext.Provider value={contextValue}>
                    {children}
                </HeadingLevelContext.Provider>
            </ListLayout>
        );
    }

    const itemBackground = getContrastBackground(background);
    const headingText = (
        <Heading
            variant="group"
            withEllipsis
        >
            {heading}
        </Heading>
    );
    const headingNode = headingSuffix ? (
        <div className={styles.headingWithSuffix}>
            {headingText}
            <TextLayout
                as="span"
                className={styles.headingSuffix}
                textSize="sm"
                textColor="light"
            >
                {headingSuffix}
            </TextLayout>
        </div>
    ) : headingText;

    return (
        <SurfaceContext.Provider value={surfaces[itemBackground]}>
            <div
                className={_cs(
                    styles.drillDownItem,
                    getBackgroundColorClassName(itemBackground),
                    className,
                )}
            >
                <ListLayout
                    layout="block"
                    spacing="xs"
                >
                    <InlineLayout
                        before={icon}
                        spacing="3xs"
                        after={(
                            <Button
                                name={name}
                                onClick={onOpen}
                                variant="icon"
                                ariaLabel={strings.drillDownItemOpenLabel}
                                withStretchedTarget
                            >
                                <ChevronRightLineIcon />
                            </Button>
                        )}
                    >
                        {summary ? (
                            <div className={styles.headingWithSummary}>
                                {headingNode}
                                {summary}
                            </div>
                        ) : headingNode}
                    </InlineLayout>
                    {description}
                </ListLayout>
            </div>
        </SurfaceContext.Provider>
    );
}

export default DrillDownItem;
