import {
    useEffect,
    useRef,
    useState,
} from 'react';
import { _cs } from '@togglecorp/fujs';

import HeadingLevelContext from '#contexts/heading-level';
import PrintOutlineContext, { type PrintOutlineSection } from '#contexts/print-outline';

import PrintHeading from '../PrintHeading';
import { waitForImages } from './images';
import { readOutline } from './outline';

import styles from './styles.module.css';

const pageHeadingLevel = { level: 1 } as const;

export interface Props {
    className?: string;
    /** The title of the export, the level 1 heading; without it the page has no header */
    heading?: React.ReactNode;
    /** Shown under the heading, such as the name of the operation */
    description?: React.ReactNode;
    /** Shown at the start of the header, such as the IFRC logo */
    logo?: React.ReactNode;
    /**
     * The data has loaded. The page then waits for its images, reads its
     * sections for a PrintTableOfContents and renders the ready marker
     */
    ready?: boolean;
    /** The id of the ready marker, the element a PDF service waits for */
    readyMarkerId: string;
    children?: React.ReactNode;
}

/**
 * The page of an export: on screen an A4 sheet, in print the content of the
 * printed pages (the page size and margins are set by the app's `@page`).
 * Its header holds the logo, the title and the description. Sections inside
 * start at heading level 2.
 */
function PrintPage(props: Props) {
    const {
        className,
        heading,
        description,
        logo,
        ready = false,
        readyMarkerId,
        children,
    } = props;

    const pageRef = useRef<HTMLElement>(null);
    // NOTE: set once the images have loaded; the table of contents and the
    // ready marker render together, so the PDF service never prints without it
    const [outline, setOutline] = useState<PrintOutlineSection[]>();

    useEffect(() => {
        const page = pageRef.current;
        if (!ready || !page) {
            return undefined;
        }

        let mounted = true;
        waitForImages(Array.from(page.querySelectorAll('img'))).then(() => {
            if (mounted) {
                setOutline(readOutline(page));
            }
        });

        return () => {
            mounted = false;
        };
    }, [ready]);

    return (
        <main
            ref={pageRef}
            className={_cs(styles.printPage, className)}
        >
            <HeadingLevelContext.Provider value={pageHeadingLevel}>
                {heading && (
                    <header className={styles.header}>
                        {logo && (
                            <div className={styles.logo}>
                                {logo}
                            </div>
                        )}
                        <div className={styles.title}>
                            <PrintHeading level={1}>
                                {heading}
                            </PrintHeading>
                            {description && (
                                <div className={styles.description}>
                                    {description}
                                </div>
                            )}
                        </div>
                    </header>
                )}
                <PrintOutlineContext.Provider value={outline}>
                    {children}
                </PrintOutlineContext.Provider>
            </HeadingLevelContext.Provider>
            {ready && outline && <div id={readyMarkerId} />}
        </main>
    );
}

export default PrintPage;
