import React from 'react';

function useBlurEffect(
    shouldWatch: boolean,
    // NOTE: the api is a bit different
    callback: (clickedInside: boolean, clickedInParent: boolean, e: Event) => void,
    elementRef: React.RefObject<HTMLElement | null>,
    parentRef: React.RefObject<HTMLElement | null>,
) {
    React.useEffect(
        () => {
            if (!shouldWatch) {
                return undefined;
            }

            const handleDocumentClick = (e: Event) => {
                const { current: element } = elementRef;
                const { current: parent } = parentRef;

                // NOTE: the path is taken when the click happens, so a target that
                // a re-render removed (a swapped icon) still counts as inside
                const path = e.composedPath();

                const isElementOrContainedInElement = element
                    ? path.includes(element)
                    : false;

                const isParentOrContainedInParent = parent
                    ? path.includes(parent)
                    : false;

                callback(isElementOrContainedInElement, isParentOrContainedInParent, e);
            };

            document.addEventListener('click', handleDocumentClick);

            return () => {
                document.removeEventListener('click', handleDocumentClick);
            };
        },
        [shouldWatch, callback, elementRef, parentRef],
    );
}
export default useBlurEffect;
