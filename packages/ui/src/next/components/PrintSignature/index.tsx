import { _cs } from '@togglecorp/fujs';

import styles from './styles.module.css';

export interface Props {
    className?: string;
    /** What is written on the line, such as "Signature" or "Date" */
    label: React.ReactNode;
}

/** A line to sign or write on by hand, with its label centred under it */
function PrintSignature(props: Props) {
    const {
        className,
        label,
    } = props;

    return (
        <div className={_cs(styles.printSignature, className)}>
            <div className={styles.line} />
            <div className={styles.label}>
                {label}
            </div>
        </div>
    );
}

export default PrintSignature;
