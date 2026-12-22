import { ErrorWarningLineIcon } from '@ifrc-go/icons';
import { _cs } from '@togglecorp/fujs';

import InlineLayout from '../InlineLayout';

import styles from './styles.module.css';

export interface Props {
    className?: string;
    children?: React.ReactNode;
    /** Id wired from the field's `aria-describedby` */
    id?: string;
}

/**
 * Form-field warning (building block): a caution about the value, shown
 * under the input with the warning status. It is announced politely, as
 * it does not block the form the way an error does.
 */
function InputWarning(props: Props) {
    const {
        className,
        children,
        id,
    } = props;

    if (!children) {
        return null;
    }

    return (
        <InlineLayout
            id={id}
            role="status"
            className={_cs(styles.inputWarning, className)}
            before={<ErrorWarningLineIcon className={styles.icon} />}
            contentAlignment="start"
            spacing="xs"
        >
            {children}
        </InlineLayout>
    );
}

export default InputWarning;
