type Listener = () => void;

const modalOpenListeners = new Set<Listener>();

/**
 * Tells the toasts that a modal dialog opened. showModal() puts the dialog
 * on top of the top layer, above toasts raised earlier in the same update,
 * so they raise themselves again
 */
export function notifyModalOpen() {
    modalOpenListeners.forEach((listener) => listener());
}

/** Returns the unsubscribe function, for an effect's cleanup */
export function subscribeModalOpen(listener: Listener) {
    modalOpenListeners.add(listener);
    return () => {
        modalOpenListeners.delete(listener);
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
    if (!element || typeof element.showPopover !== 'function') {
        return;
    }
    if (element.matches(':popover-open')) {
        element.hidePopover();
    }
    element.showPopover();
}
