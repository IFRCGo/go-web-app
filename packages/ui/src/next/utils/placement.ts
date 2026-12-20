import { bound } from '@togglecorp/fujs';

/**
 * Places a fixed element below its trigger, or above it when only that
 * fits, centred on the trigger and kept inside the viewport (in px)
 */
function placeBesideTrigger(
    trigger: HTMLElement,
    element: HTMLElement,
    gap: number,
    viewportPadding: number,
) {
    const triggerRect = trigger.getBoundingClientRect();
    const elementRect = element.getBoundingClientRect();

    const fitsBelow = triggerRect.bottom + gap + elementRect.height
        <= window.innerHeight - viewportPadding;
    const fitsAbove = triggerRect.top - gap - elementRect.height >= viewportPadding;
    const top = (fitsBelow || !fitsAbove)
        ? triggerRect.bottom + gap
        : triggerRect.top - gap - elementRect.height;
    const left = bound(
        triggerRect.left + (triggerRect.width - elementRect.width) / 2,
        viewportPadding,
        window.innerWidth - viewportPadding - elementRect.width,
    );

    // eslint-disable-next-line no-param-reassign
    element.style.top = `${top}px`;
    // eslint-disable-next-line no-param-reassign
    element.style.left = `${left}px`;
}

export default placeBesideTrigger;
