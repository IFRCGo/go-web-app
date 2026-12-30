type DecodableImage = Pick<HTMLImageElement, 'decode'>;

/**
 * Settles once every image has loaded or failed to load; a broken image
 * must not keep a page from being printed
 */
// eslint-disable-next-line import/prefer-default-export
export function waitForImages(images: DecodableImage[]) {
    return Promise.all(
        images.map((image) => image.decode().catch(() => undefined)),
    ).then(() => undefined);
}
