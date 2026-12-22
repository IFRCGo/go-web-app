import { useContext } from 'react';
import { _cs } from '@togglecorp/fujs';

import PrintOutlineContext from '#contexts/print-outline';

import styles from './styles.module.css';

export interface Props {
    className?: string;
}

/**
 * The table of contents of a PrintPage: its sections (h2) numbered 1, 2,
 * and their subsections (h3) numbered 1.1, 1.2. The page reads them once it
 * is ready, so the table renders nothing before, and its section hides
 * until then.
 */
function PrintTableOfContents(props: Props) {
    const { className } = props;

    const outline = useContext(PrintOutlineContext);

    if (!outline || outline.length === 0) {
        return null;
    }

    return (
        <ol className={_cs(styles.printTableOfContents, className)}>
            {outline.map((section) => (
                <li
                    key={section.id}
                    className={styles.section}
                >
                    {section.text}
                    {section.subsections.length > 0 && (
                        <ol className={styles.subsections}>
                            {section.subsections.map((subsection) => (
                                <li
                                    key={subsection.id}
                                    className={styles.subsection}
                                >
                                    {subsection.text}
                                </li>
                            ))}
                        </ol>
                    )}
                </li>
            ))}
        </ol>
    );
}

export default PrintTableOfContents;
