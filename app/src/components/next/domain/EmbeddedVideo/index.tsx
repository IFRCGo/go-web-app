import { Iframe } from '@ifrc-go/ui/next';

import styles from './styles.module.css';

interface Props {
    /** The embed URL, such as https://www.youtube.com/embed/<id> */
    src: string;
    /** What the video is, for assistive technology */
    title: string;
}

/** A video player of a limited width, centred, such as the introduction video in a page header */
function EmbeddedVideo(props: Props) {
    const {
        src,
        title,
    } = props;

    return (
        <Iframe
            className={styles.embeddedVideo}
            src={src}
            title={title}
            allowFullScreen
        />
    );
}

export default EmbeddedVideo;
