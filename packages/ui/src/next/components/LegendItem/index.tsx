import { _cs } from '@togglecorp/fujs';

import styles from './styles.module.css';

export interface Props {
    className?: string;
    /** A CSS colour, usually from the data */
    color: string;
    /** Shown in the colour, for a legend of map markers that carry the same icon */
    icon?: React.ReactNode;
    /** Without a label, it is just the swatch, to lead an item of that kind */
    label?: React.ReactNode;
    /** Keeps the label to one line, cut with an ellipsis; a text label shows in full on hover */
    withEllipsis?: boolean;
}

/** A colour swatch and its label, for chart, bar and map legends */
function LegendItem(props: Props) {
    const {
        className,
        color,
        icon,
        label,
        withEllipsis,
    } = props;

    return (
        <div
            className={_cs(styles.legendItem, withEllipsis && styles.withEllipsis, className)}
            title={withEllipsis && typeof label === 'string' ? label : undefined}
        >
            <span
                className={_cs(styles.swatch, !!icon && styles.withIcon)}
                style={{ '--swatch-color': color } as React.CSSProperties}
                aria-hidden
            >
                {icon}
            </span>
            {label && <span className={styles.label}>{label}</span>}
        </div>
    );
}

export default LegendItem;
