import { _cs } from '@togglecorp/fujs';

import type { HighlightMode } from '#next/base/RawDisplay/diff';

import styles from './styles.module.css';

interface Props {
    mode: HighlightMode;
    value: React.ReactNode;
    prevValue: React.ReactNode;
}

/**
 * A whole-value change in an export, as the v2 exports showed it: the
 * previous value struck through in red, then the value in green, on one
 * line that wraps. An added value is green alone; a removed one is the
 * struck previous value alone.
 */
function ValueChange(props: Props) {
    const {
        mode,
        value,
        prevValue,
    } = props;

    return (
        <div
            className={_cs(
                styles.valueChange,
                mode === 'remove' ? styles.removed : styles.added,
            )}
        >
            {mode !== 'add' && (
                <del className={styles.removed}>{prevValue}</del>
            )}
            {mode !== 'remove' && (
                <ins className={styles.added}>{value}</ins>
            )}
        </div>
    );
}

export default ValueChange;
