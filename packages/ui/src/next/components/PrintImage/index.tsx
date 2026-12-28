import {
    useCallback,
    useState,
} from 'react';
import { _cs } from '@togglecorp/fujs';

import useTranslation from '#hooks/useTranslation';

import i18n from './i18n.json';
import styles from './styles.module.css';

export interface Props {
    className?: string;
    src: string | null | undefined;
    /** What the image shows; an empty string when the caption names it */
    alt: string;
    caption?: React.ReactNode;
    /**
     * page: as tall as a page, for a document shown as an image (a budget
     * file); large: shorter, leaving room on its page for the text that
     * follows (a financial report). The image keeps its proportions.
     */
    size?: 'page' | 'large';
}

/**
 * An image of an export with an optional caption, in a <figure> that never
 * breaks across pages. It loads eagerly, so the page can wait for it before
 * printing, and says so when it fails to load.
 */
function PrintImage(props: Props) {
    const {
        className,
        src,
        alt,
        caption,
        size,
    } = props;

    const strings = useTranslation(i18n);
    const [errored, setErrored] = useState(false);

    const handleLoadError = useCallback(
        () => setErrored(true),
        [setErrored],
    );

    const handleLoad = useCallback(
        () => setErrored(false),
        [setErrored],
    );

    if (!src) {
        return null;
    }

    return (
        <figure
            className={_cs(
                styles.printImage,
                size === 'page' && styles.pageSize,
                size === 'large' && styles.largeSize,
                errored && styles.errored,
                className,
            )}
        >
            {errored && (
                <div className={styles.errorMessage}>
                    {strings.printImageErrorMessage}
                </div>
            )}
            <img
                className={styles.imgElement}
                src={src}
                alt={alt}
                onError={handleLoadError}
                onLoad={handleLoad}
            />
            {caption && (
                <figcaption className={styles.caption}>
                    {caption}
                </figcaption>
            )}
        </figure>
    );
}

export default PrintImage;
