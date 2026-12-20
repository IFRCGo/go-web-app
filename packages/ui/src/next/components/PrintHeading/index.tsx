import { useContext } from 'react';
import { _cs } from '@togglecorp/fujs';

import HeadingLevelContext, {
    getNextHeadingLevel,
    type HeadingLevel,
} from '#contexts/heading-level';
import {
    gapSpacings,
    getSpacingClassName,
    type SpacingType,
} from '#utils/style';

import styles from './styles.module.css';

type IconProps = {
    /** Shown before the text, such as the icon of a sector */
    icon: React.ReactNode;
    /** The space between the icon and the text (defaults to sm) */
    spacing?: SpacingType;
} | {
    icon?: never;
    spacing?: never;
};

export type Props = IconProps & {
    className?: string;
    /**
     * Forces the level, and with it the look. Normally it follows from
     * nesting: one below the nearest heading above (the page title is h1)
     */
    level?: HeadingLevel;
    children?: React.ReactNode;
};

const levelToClassName: Record<HeadingLevel, string> = {
    1: styles.levelOne,
    2: styles.levelTwo,
    3: styles.levelThree,
    4: styles.levelFour,
    5: styles.levelFive,
    6: styles.levelSix,
};

/**
 * A heading of an export, in the export heading look of its level (red
 * title, blue sections, red subsections). It never breaks across pages or
 * from what follows it. Renders nothing without children.
 */
function PrintHeading(props: Props) {
    const {
        className,
        level: levelFromProps,
        icon,
        spacing = 'sm',
        children,
    } = props;

    const { level: parentLevel } = useContext(HeadingLevelContext);
    const level = levelFromProps ?? getNextHeadingLevel(parentLevel);

    if (!children) {
        return null;
    }

    const HeadingElement = `h${level}` as const;

    return (
        <HeadingElement
            className={_cs(
                styles.printHeading,
                levelToClassName[level],
                !!icon && styles.withIcon,
                !!icon && getSpacingClassName({
                    spacing,
                    modes: gapSpacings,
                    withoutOpticalCorrection: true,
                }),
                className,
            )}
        >
            {icon && (
                <span className={styles.icon}>
                    {icon}
                </span>
            )}
            {children}
        </HeadingElement>
    );
}

export default PrintHeading;
