import {
    expect,
    test,
    vi,
} from 'vitest';

import {
    lockPageScroll,
    notifyModalOpen,
    raisePopover,
    subscribeModalOpen,
} from './topLayer';

function createPopover(open: boolean) {
    const calls: string[] = [];
    const element = {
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

test('opening a modal dialog reaches the subscribers until they unsubscribe', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeModalOpen(listener);
    notifyModalOpen();
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    notifyModalOpen();
    expect(listener).toHaveBeenCalledTimes(1);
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
