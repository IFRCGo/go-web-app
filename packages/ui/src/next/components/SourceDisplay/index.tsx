import { _cs } from '@togglecorp/fujs';

import useTranslation from '#hooks/useTranslation';
import TextLayout from '#next/base/TextLayout';

import i18n from './i18n.json';
import styles from './styles.module.css';

export interface Props {
    className?: string;
    /** Where the data comes from: one or more links, or text */
    children: React.ReactNode;
    /** Names the line "Sources", for data drawn from more than one */
    withMultipleSources?: boolean;
}

/**
 * A quiet "Source:" line that credits the data of a section, chart or table;
 * its light text goes through the text colour context, so links in it mute too
 */
function SourceDisplay(props: Props) {
    const {
        className,
        children,
        withMultipleSources,
    } = props;

    const strings = useTranslation(i18n);

    return (
        <TextLayout
            as="div"
            className={_cs(styles.sourceDisplay, className)}
            textColor="light"
            textSize="sm"
        >
            <span className={styles.label}>
                {withMultipleSources
                    ? strings.sourceDisplayPluralLabel
                    : strings.sourceDisplayLabel}
            </span>
            <div>
                {children}
            </div>
        </TextLayout>
    );
}

export default SourceDisplay;
