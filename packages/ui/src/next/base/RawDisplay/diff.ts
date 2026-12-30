import type { DiffProps } from '#next/utils/input';
import {
    type DateLike,
    getHighlightMode,
} from '#utils/common';

import type {
    BooleanValueProps,
    DateValueProps,
    NodeValueProps,
    NumberValueProps,
    Props as RawDisplayProps,
    TextValueProps,
} from '.';

import styles from './styles.module.css';

/**
 * The value props of a display with the diff view of inputs: the previous
 * value has the type of the value. A node value has no diff view.
 */
export type DiffableDisplayProps =
    | (NumberValueProps & DiffProps<number>)
    | (DateValueProps & DiffProps<DateLike>)
    | (BooleanValueProps & DiffProps<boolean>)
    | (TextValueProps & DiffProps<string>)
    | (NodeValueProps & { withDiffView?: never; prevValue?: never });

export type HighlightMode = 'add' | 'update' | 'remove';

const highlightModeToClassName: Record<HighlightMode, string> = {
    add: styles.highlightAdd,
    update: styles.highlightUpdate,
    remove: styles.highlightRemove,
};

/** The background that marks a change, in the colours inputs use */
function getHighlightClassName(highlightMode: HighlightMode | undefined) {
    return highlightMode ? highlightModeToClassName[highlightMode] : undefined;
}

/** The look of a previous value shown under a changed one, as inputs show it */
export const previousValueClassName = styles.previousValue;

/**
 * Splits the diff view off a display's value props: the props for the value,
 * how the change is highlighted, and the props for the previous value when
 * there is one to show (an update or a removal)
 */
export function resolveDisplayDiff(props: DiffableDisplayProps) {
    const {
        withDiffView,
        prevValue,
        ...valueProps
    } = props;

    // NOTE: the rest of a union loses its discriminant, but every branch
    // minus the diff props is a RawDisplay branch
    const rawDisplayProps = valueProps as RawDisplayProps;

    const highlightMode = rawDisplayProps.valueType
        ? getHighlightMode<unknown>(rawDisplayProps.value, prevValue, withDiffView)
        : undefined;

    const prevDisplayProps = (highlightMode === 'update' || highlightMode === 'remove')
        ? { ...rawDisplayProps, value: prevValue } as RawDisplayProps
        : undefined;

    return {
        rawDisplayProps,
        highlightMode,
        highlightClassName: getHighlightClassName(highlightMode),
        prevDisplayProps,
    };
}
