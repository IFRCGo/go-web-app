import {
    ChevronRightLineIcon,
    CloseLineIcon,
} from '@ifrc-go/icons';
import { _cs } from '@togglecorp/fujs';

import type {
    TabTone,
    TabVariant,
} from '#contexts/tabs';
import { getSpacingClassName } from '#utils/style';

import InlineLayout, { type Props as InlineLayoutProps } from '../InlineLayout';

import styles from './styles.module.css';

const toneToClassName: Record<TabTone, string> = {
    neutral: styles.toneNeutral,
    primary: styles.tonePrimary,
    secondary: styles.toneSecondary,
};

const variantToClassName: Record<TabVariant, string> = {
    tab: styles.variantTab,
    pill: styles.variantPill,
    step: styles.variantStep,
    nav: styles.variantNav,
    view: styles.variantView,
    vertical: styles.variantVertical,
    'vertical-compact': styles.variantVerticalCompact,
};

const variantToSpacingOffset: Record<TabVariant, number> = {
    tab: 1,
    pill: 0,
    step: -1,
    nav: 0,
    view: 0,
    vertical: 0,
    'vertical-compact': -2,
};

export interface Props extends Omit<InlineLayoutProps, 'withPadding'> {
    className?: string;
    tabWrapperClassName?: string;
    children?: React.ReactNode;
    tone?: TabTone;
    variant?: TabVariant;
    withoutPadding?: boolean;
    disabled?: boolean;
    active?: boolean;
    errored?: boolean;

    // FIXME: only for step variant
    stepCompleted?: boolean;
    /**
     * How many steps this one lies after the step active before (negative
     * when before it), which times its part of the animation between steps
     */
    stepsFromPrevious?: number;
    /** How many steps the last move between steps covered */
    stepsMoved?: number;
}

function TabLayout(props: Props) {
    const {
        tone = 'primary',
        variant = 'nav',
        spacingOffset = 0,
        className,
        disabled,
        children,
        withoutPadding = false,
        active,
        spacing,
        tabWrapperClassName,
        stepCompleted,
        stepsFromPrevious,
        stepsMoved,
        errored,
        after,
        beforeContainerClassName,
        childrenContainerClassName,
        ...inlineLayoutProps
    } = props;

    const wrapperSpacingClassName = getSpacingClassName({
        modes: ['padding-inline'],
        spacing,
        offset: spacingOffset - 5,
    });

    const tabContent = (
        <InlineLayout
            // eslint-disable-next-line react/jsx-props-no-spreading
            {...inlineLayoutProps}
            withPadding={!(withoutPadding
                || variant === 'vertical-compact'
                || variant === 'nav'
                || variant === 'view'
            )}
            className={_cs(
                styles.tabLayout,
                toneToClassName[tone],
                variantToClassName[variant],
                stepCompleted && styles.completed,
                disabled && styles.disabled,
                active && styles.active,
                errored && styles.errored,
                className,
            )}
            beforeContainerClassName={_cs(styles.before, beforeContainerClassName)}
            childrenContainerClassName={_cs(
                variant === 'step' && styles.stepLabel,
                childrenContainerClassName,
            )}
            spacingOffset={variantToSpacingOffset[variant] + spacingOffset}
            withAdditionalInlinePadding={variant === 'pill'}
            after={(
                <>
                    {after}
                    {variant === 'vertical-compact' && <ChevronRightLineIcon className={styles.forwardIcon} />}
                </>
            )}
        >
            {children}
        </InlineLayout>
    );

    if (variant === 'tab') {
        return (
            <div
                className={_cs(
                    styles.tabWrapper,
                    tabWrapperClassName,
                    active && styles.active,
                )}
            >
                <div className={_cs(styles.bottomBorder, wrapperSpacingClassName)} />
                {tabContent}
                <div className={_cs(styles.bottomBorder, wrapperSpacingClassName)} />
                {active && (
                    <div className={styles.activeBorder} />
                )}
            </div>
        );
    }

    if (variant === 'step') {
        return (
            <div
                className={_cs(
                    styles.stepWrapper,
                    active && styles.active,
                    stepCompleted && styles.completed,
                )}
                style={{
                    '--steps-from-previous': stepsFromPrevious,
                    '--steps-moved': stepsMoved,
                } as React.CSSProperties}
            >
                <div className={styles.dotWrapper}>
                    <div className={styles.beforeLine} />
                    <div className={styles.dot}>
                        {errored && <CloseLineIcon className={styles.icon} />}
                    </div>
                    <div className={styles.afterLine} />
                </div>
                {tabContent}
            </div>
        );
    }

    return tabContent;
}

export default TabLayout;
