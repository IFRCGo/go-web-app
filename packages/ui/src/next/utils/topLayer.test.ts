import {
    expect,
    test,
    vi,
} from 'vitest';

import {
    getTopModal,
    lockPageScroll,
    raisePopover,
    registerModal,
    subscribeModals,
} from './topLayer';

function createPopover(open: boolean, isConnected = true) {
    const calls: string[] = [];
    const element = {
        isConnected,
        matches: (selector: string) => selector === ':popover-open' && open,
        hidePopover: () => calls.push('hide'),
        showPopover: () => calls.push('show'),
    };
    return { element: element as unknown as HTMLElement, calls };
}

test('an open popover is hidden and shown again, so it moves to the top', () => {
    const open = createPopover(true);
    raisePopover(open.element);
    expect(open.calls).toEqual(['hide', 'show']);

    const closed = createPopover(false);
    raisePopover(closed.element);
    expect(closed.calls).toEqual(['show']);

    expect(() => raisePopover(null)).not.toThrow();
});

test('a popover that left the page with its dialog is not shown', () => {
    const removed = createPopover(false, false);
    raisePopover(removed.element);
    expect(removed.calls).toEqual([]);
});

test('the last open modal dialog is on top, and each change reaches the subscribers', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeModals(listener);
    const dialog = {} as HTMLDialogElement;
    const confirmation = {} as HTMLDialogElement;

    const closeDialog = registerModal(dialog);
    const closeConfirmation = registerModal(confirmation);
    expect(getTopModal()).toBe(confirmation);

    closeConfirmation();
    expect(getTopModal()).toBe(dialog);
    closeConfirmation();
    expect(listener).toHaveBeenCalledTimes(3);

    unsubscribe();
    closeDialog();
    expect(getTopModal()).toBeUndefined();
    expect(listener).toHaveBeenCalledTimes(3);
});

test('the page scrolls again only once every dialog has closed, in any order', () => {
    const body = { style: { overflow: 'auto' } } as unknown as HTMLElement;
    const unlockDialog = lockPageScroll(body);
    const unlockConfirmation = lockPageScroll(body);
    expect(body.style.overflow).toBe('hidden');

    unlockDialog();
    expect(body.style.overflow).toBe('hidden');
    unlockDialog();
    expect(body.style.overflow).toBe('hidden');

    unlockConfirmation();
    expect(body.style.overflow).toBe('auto');
});
