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
