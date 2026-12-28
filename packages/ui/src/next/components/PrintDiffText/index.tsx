import { _cs } from '@togglecorp/fujs';

import type { PrintDiffSegment } from './segments';

import styles from './styles.module.css';

export type { PrintDiffSegment } from './segments';

export interface Props {
    className?: string;
    /**
     * The diff of the previous text against the current one, in order; the
     * library does not compute it
     */
    segments: PrintDiffSegment[];
}

/**
 * Text with its word-level changes against a previous version: added words
 * are green, removed words red and struck through. It keeps the line
 * breaks of the text and flows inline, so it fits a label, a heading, a list
 * item or a paragraph (PrintDescription takes the segments too).
 */
function PrintDiffText(props: Props) {
    const {
        className,
        segments,
    } = props;

    return (
        <span className={_cs(styles.printDiffText, className)}>
            {segments.map((segment, index) => {
                // NOTE: segments have no identity; their order is fixed for a given diff
                const key = `${index}-${segment.type}`;
                if (segment.type === 'added') {
                    return (
                        <ins
                            key={key}
                            className={styles.added}
                        >
                            {segment.text}
                        </ins>
                    );
                }
                if (segment.type === 'removed') {
                    return (
                        <del
                            key={key}
                            className={styles.removed}
                        >
                            {segment.text}
                        </del>
                    );
                }
                return <span key={key}>{segment.text}</span>;
            })}
        </span>
    );
}

export default PrintDiffText;
