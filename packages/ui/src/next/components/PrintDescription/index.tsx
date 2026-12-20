import { _cs } from '@togglecorp/fujs';

import type { DiffProps } from '#next/utils/input';
import { getHighlightMode } from '#utils/common';

import PrintDiffText from '../PrintDiffText';
import {
    isEmptyDiff,
    type PrintDiffSegment,
} from '../PrintDiffText/segments';
import ValueChange from '../PrintDiffText/ValueChange';
import {
    type PrintCellSpacing,
    usePrintGridCell,
} from '../PrintGrid/cell';
import CellContent from '../PrintGrid/CellContent';

import styles from './styles.module.css';

type ContentProps = ({
    /** Multi-line text from the server; its line breaks are kept */
    value: string | null | undefined;
    segments?: never;
    children?: never;
} & DiffProps<string>) | {
    value?: never;
    /**
     * The text as a word-level diff against its previous version (see
     * PrintDiffText); the segments come from the app
     */
    segments: PrintDiffSegment[];
    children?: never;
    withDiffView?: never;
    prevValue?: never;
} | {
    value?: never;
    segments?: never;
    /** Structured text, such as an ordered list of obligations */
    children: React.ReactNode;
    withDiffView?: never;
    prevValue?: never;
};

export type Props = ContentProps & {
    className?: string;
    /**
     * The padding in a PrintGrid of cells, one token or one per axis
     * (defaults to the grid's spacing)
     */
    spacing?: PrintCellSpacing;
};

/**
 * A paragraph of an export: justified text that keeps its line breaks. It
 * renders nothing for empty text, so an empty PrintSection disappears. In a
 * PrintGrid of cells it is a grey cell (empty for empty text) that may
 * break across pages. With `withDiffView` and `prevValue` a change shows as
 * the v2 exports showed it (the previous text struck through in red, then
 * the text in green); with `segments` the change is shown word by word.
 */
function PrintDescription(props: Props) {
    const {
        className,
        value,
        segments,
        withDiffView,
        prevValue,
        spacing,
        children,
    } = props;

    const cell = usePrintGridCell({ spacing, withBreakInside: true });

    const highlightMode = getHighlightMode(value, prevValue, withDiffView);

    let content: React.ReactNode;
    if (segments) {
        content = isEmptyDiff(segments) ? undefined : <PrintDiffText segments={segments} />;
    } else if (highlightMode) {
        content = (
            <ValueChange
                mode={highlightMode}
                value={value}
                prevValue={prevValue}
            />
        );
    } else {
        content = children ?? value;
    }

    // NOTE: in a grid an empty cell still takes its place, so the cells after it stay in line
    if (!content && !cell.inGrid) {
        return null;
    }

    return (
        <div
            className={_cs(
                styles.printDescription,
                cell.className,
                className,
            )}
            style={cell.style}
        >
            <CellContent>{content}</CellContent>
        </div>
    );
}

export default PrintDescription;
