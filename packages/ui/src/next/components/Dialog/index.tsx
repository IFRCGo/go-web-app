import {
    useCallback,
    useEffect,
    useId,
    useRef,
    useState,
} from 'react';
import { CloseLineIcon } from '@ifrc-go/icons';
import { _cs } from '@togglecorp/fujs';

// NOTE: shares the v2 close label (same "common" namespace key); the file
// moves here when v2 is removed
import i18n from '#components/Modal/i18n.json';
import HeadingLevelContext from '#contexts/heading-level';
import useTranslation from '#hooks/useTranslation';
import ButtonLayout from '#next/base/ButtonLayout';
import ContainerLayout from '#next/base/ContainerLayout';
import RawButton from '#next/base/RawButton';
import TooltipLayout from '#next/base/TooltipLayout';
import { iconLook } from '#next/utils/button';
import {
    type AsyncStateProps,
    type ContentLayoutProps,
    getAsyncStateLayoutProps,
} from '#next/utils/container';
import { notifyModalOpen } from '#next/utils/topLayer';

import Heading from '../Heading';

import styles from './styles.module.css';

/** sm: confirmations; md: the default; lg and xl: wide content; full: long lists */
export type DialogSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

const sizeToClassName: Record<DialogSize, string> = {
    sm: styles.sizeSm,
    md: styles.sizeMd,
    lg: styles.sizeLg,
    xl: styles.sizeXl,
    full: styles.sizeFull,
};

interface BaseProps extends AsyncStateProps {
    className?: string;
    description?: React.ReactNode;
    /** Controls on the heading row, before the close button */
    actions?: React.ReactNode;
    footer?: React.ReactNode;
    footerActions?: React.ReactNode;
    children?: React.ReactNode;
    size?: DialogSize;
    /** Called by the close button and Escape; without it the dialog cannot be dismissed */
    onClose?: () => void;
    /** Keeps the dialog open on Escape, so a form in it keeps what was entered */
    withoutCloseOnEscape?: boolean;
}

type NameProps =
    | { heading: React.ReactNode; ariaLabel?: never }
    | { heading?: never; ariaLabel: string };

export type Props = BaseProps & NameProps & ContentLayoutProps;

// NOTE: a dialog starts its own outline: its heading is h2 and what it holds sits below it
const dialogHeadingLevel = { level: 2, variant: 'card' } as const;

/**
 * A modal dialog on the native <dialog> element: it is shown while mounted,
 * traps focus, restores it on close and inerts the page behind it. A child
 * with `autoFocus` keeps the focus on open; otherwise the dialog itself takes
 * it. Escape and the close button call `onClose`; the owner unmounts the
 * dialog. Escape inside an open popup or a nested dialog closes only that.
 * It needs a heading, or an `ariaLabel` when it has none.
 */
function Dialog(props: Props) {
    const {
        className,
        heading,
        ariaLabel,
        description,
        actions,
        footer,
        footerActions,
        children,
        size = 'md',
        onClose,
        withoutCloseOnEscape,
        layout = 'block',
        layoutOptions,
        ...asyncStateProps
    } = props;

    const strings = useTranslation(i18n);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const headingId = useId();

    // NOTE: read on the first render, before a child with autoFocus takes focus
    const [returnFocusTarget] = useState(
        () => (typeof document === 'undefined' ? null : document.activeElement),
    );

    // NOTE: kept across the effect re-run of strict mode, whose cleanup has
    // already moved the focus back to the trigger
    const autoFocusedElementRef = useRef<HTMLElement>(undefined);

    useEffect(() => {
        const dialogElement = dialogRef.current;
        const { activeElement } = document;
        if (activeElement instanceof HTMLElement && dialogElement?.contains(activeElement)) {
            autoFocusedElementRef.current = activeElement;
        }
        const autoFocusedElement = autoFocusedElementRef.current;

        dialogElement?.showModal();
        notifyModalOpen();
        if (autoFocusedElement?.isConnected) {
            // NOTE: showModal() moves focus to the first control
            autoFocusedElement.focus();
        } else {
            // NOTE: focus the dialog, not its first control (the close button), so
            // it is announced by name and no focus ring shows on open
            dialogElement?.focus();
        }

        // NOTE: showModal() inerts the page but does not stop it scrolling
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = prevOverflow;
            dialogElement?.close();
            // NOTE: the dialog is already detached when this runs, so the
            // browser does not restore focus on close
            if (returnFocusTarget instanceof HTMLElement && returnFocusTarget.isConnected) {
                returnFocusTarget.focus();
            }
        };
    }, [returnFocusTarget]);

    const closeOnEscape = withoutCloseOnEscape ? undefined : onClose;

    // NOTE: Escape is handled on keydown, as browsers stop honouring a
    // prevented cancel after a few presses in a row
    const handleKeyDown = useCallback(
        (event: React.KeyboardEvent<HTMLDialogElement>) => {
            // NOTE: a popup or a nested dialog that took the Escape prevents it
            if (event.key !== 'Escape' || event.defaultPrevented) {
                return;
            }
            event.preventDefault();
            closeOnEscape?.();
        },
        [closeOnEscape],
    );

    const handleCancel = useCallback(
        (event: React.SyntheticEvent<HTMLDialogElement>) => {
            // NOTE: the owner closes the dialog by unmounting it, so React stays in charge
            event.preventDefault();
            // NOTE: the cancel of a file picker or a nested dialog bubbles here
            if (event.target === event.currentTarget) {
                closeOnEscape?.();
            }
        },
        [closeOnEscape],
    );

    const handleClose = useCallback(
        (event: React.SyntheticEvent<HTMLDialogElement>) => {
            const dialogElement = event.currentTarget;
            if (
                event.target !== event.currentTarget
                || !dialogElement.isConnected
                || dialogElement.open
            ) {
                return;
            }
            // NOTE: the browser closed the dialog on its own; it shows again
            // unless Escape may close it
            if (closeOnEscape) {
                closeOnEscape();
            } else {
                dialogElement.showModal();
            }
        },
        [closeOnEscape],
    );

    return (
        // NOTE: the keydown comes from the controls inside, after their own
        // handlers, so a popup can keep the Escape for itself
        // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
        <dialog
            ref={dialogRef}
            className={_cs(styles.dialog, sizeToClassName[size])}
            aria-labelledby={heading ? headingId : undefined}
            aria-label={heading ? undefined : ariaLabel}
            tabIndex={-1}
            onKeyDown={handleKeyDown}
            onCancel={handleCancel}
            onClose={handleClose}
        >
            <HeadingLevelContext.Provider value={dialogHeadingLevel}>
                <ContainerLayout
                    className={_cs(styles.content, className)}
                    heading={heading && (
                        <Heading
                            id={headingId}
                            level={dialogHeadingLevel.level}
                            variant="card"
                        >
                            {heading}
                        </Heading>
                    )}
                    description={description}
                    actions={(actions || onClose) && (
                        <>
                            {actions}
                            {onClose && (
                                // NOTE: the icon Button's markup; Button itself
                                // would import this dialog through ConfirmDialog
                                <RawButton
                                    className={styles.closeButton}
                                    name={undefined}
                                    onClick={onClose}
                                    aria-label={strings.closeButtonLabel}
                                >
                                    {/* eslint-disable-next-line react/jsx-props-no-spreading */}
                                    <ButtonLayout {...iconLook}>
                                        <CloseLineIcon />
                                    </ButtonLayout>
                                    <TooltipLayout
                                        description={strings.closeButtonLabel}
                                        withoutTriggerDescription
                                    />
                                </RawButton>
                            )}
                        </>
                    )}
                    headerWrapBreakpoint="none"
                    footer={footer}
                    footerActions={footerActions}
                    footerWrapBreakpoint="none"
                    backgroundColor="foreground"
                    withPadding
                    withContentOverflow
                    layout={layout}
                    layoutOptions={layoutOptions}
                    // eslint-disable-next-line react/jsx-props-no-spreading
                    {...getAsyncStateLayoutProps(asyncStateProps)}
                >
                    {children}
                </ContainerLayout>
            </HeadingLevelContext.Provider>
        </dialog>
    );
}

export default Dialog;
