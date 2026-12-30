type Listener = () => void;

const openModals: HTMLDialogElement[] = [];
const modalListeners = new Set<Listener>();

function notifyModalListeners() {
    modalListeners.forEach((listener) => listener());
}

/**
 * Records a modal dialog that opened, and tells the subscribers. Returns the
 * function that records its close, for an effect's cleanup
 */
export function registerModal(element: HTMLDialogElement) {
    openModals.push(element);
    notifyModalListeners();
    return () => {
        const index = openModals.lastIndexOf(element);
        if (index !== -1) {
            openModals.splice(index, 1);
            notifyModalListeners();
        }
    };
}

/**
 * The modal dialog opened last. It is above the rest of the top layer, and
 * the browser blocks clicks, focus and screen readers outside it
 */
export function getTopModal(): HTMLDialogElement | undefined {
    return openModals[openModals.length - 1];
}

/** Called when a modal dialog opens or closes; returns the unsubscribe function */
export function subscribeModals(listener: Listener) {
    modalListeners.add(listener);
    return () => {
        modalListeners.delete(listener);
    };
}

let numScrollLocks = 0;
let unlockedOverflow = '';

/**
 * Stops the page scrolling behind a modal dialog, which showModal() does
 * not. The page scrolls again once every lock is released, in any order, so
 * a dialog and a confirmation inside it can close together. Returns the
 * release function, for an effect's cleanup
 */
export function lockPageScroll(body: HTMLElement) {
    if (numScrollLocks === 0) {
        unlockedOverflow = body.style.overflow;
        // eslint-disable-next-line no-param-reassign
        body.style.overflow = 'hidden';
    }
    numScrollLocks += 1;

    let released = false;
    return () => {
        if (released) {
            return;
        }
        released = true;
        numScrollLocks -= 1;
        if (numScrollLocks === 0) {
            // eslint-disable-next-line no-param-reassign
            body.style.overflow = unlockedOverflow;
        }
    };
}

/** Moves a popover to the top of the top layer, showing it if hidden */
export function raisePopover(element: HTMLElement | null) {
    // NOTE: a popover inside a dialog leaves the page together with the dialog,
    // and showPopover() throws on an element that is not in the page
    if (!element?.isConnected || typeof element.showPopover !== 'function') {
        return;
    }
    if (element.matches(':popover-open')) {
        element.hidePopover();
    }
    element.showPopover();
}
