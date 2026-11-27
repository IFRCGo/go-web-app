function getScrollParent(element: HTMLElement) {
    let parent = element.parentElement;
    while (parent) {
        const { overflowY } = getComputedStyle(parent);
        if (overflowY === 'auto' || overflowY === 'scroll') {
            return parent;
        }
        parent = parent.parentElement;
    }
    return undefined;
}

/**
 * Centers the element in its nearest scrollable ancestor. Unlike
 * `scrollIntoView`, it leaves the page and any other ancestor where they are.
 */
function scrollToCenterInParent(element: HTMLElement) {
    const parent = getScrollParent(element);
    if (!parent) {
        return;
    }
    const parentRect = parent.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    parent.scrollBy({
        top: rect.top - parentRect.top - (parent.clientHeight - rect.height) / 2,
        behavior: 'smooth',
    });
}

export default scrollToCenterInParent;
