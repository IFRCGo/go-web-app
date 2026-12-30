import {
    useCallback,
    useContext,
    useState,
} from 'react';
import { _cs } from '@togglecorp/fujs';

import FormStateContext from '#contexts/form-state';
import ButtonLayout from '#next/base/ButtonLayout';
import RawButton from '#next/base/RawButton';
import TooltipLayout from '#next/base/TooltipLayout';
import {
    type ButtonVariant,
    buttonVariantToLook,
    iconLook,
} from '#next/utils/button';

import ConfirmDialog from '../ConfirmDialog';

import styles from './styles.module.css';

interface BaseProps<NAME> {
    className?: string;
    elementRef?: React.Ref<HTMLButtonElement>;
    name: NAME;
    /** The label, or the icon of an icon button */
    children: React.ReactNode;
    /** A submit button is also disabled when its form section is disabled or read-only */
    disabled?: boolean;
    type?: 'button' | 'submit' | 'reset';
    /**
     * Takes clicks anywhere in its item (an item of a list with separators),
     * so the whole item opens; the button stays the named control
     */
    withStretchedTarget?: boolean;
}

interface ClickProps<NAME> {
    onClick?: (name: NAME, event: React.MouseEvent<HTMLButtonElement>) => void;
    onConfirm?: never;
    confirmMessage?: never;
    confirmHeading?: never;
}

interface ConfirmProps<NAME> {
    onClick?: never;
    /** Called once the user confirms; the button label is the confirming action */
    onConfirm: (name: NAME) => void;
    confirmMessage: React.ReactNode;
    /** Defaults to "Confirmation" */
    confirmHeading?: React.ReactNode;
}

/** An icon button needs a name, shown as its tooltip; other buttons are named by their label */
type LookProps =
    | {
        /** Defaults to secondary */
        variant?: ButtonVariant;
        ariaLabel?: never;
        before?: React.ReactNode;
        after?: React.ReactNode;
    }
    | {
        /** A bare icon: the children are the icon */
        variant: 'icon';
        /** The tooltip and the accessible name */
        ariaLabel: string;
        before?: never;
        after?: never;
    };

export type Props<NAME> = BaseProps<NAME>
    & LookProps
    & (ClickProps<NAME> | ConfirmProps<NAME>);

/**
 * A button. With `onConfirm` it asks for confirmation first, in a dialog
 * whose confirming action carries the button's own label. With
 * `variant="icon"` it shows only its icon, and `ariaLabel` names it and is
 * shown as its tooltip.
 */
function Button<const NAME>(props: Props<NAME>) {
    const {
        className,
        elementRef,
        name,
        children,
        variant = 'secondary',
        ariaLabel,
        before,
        after,
        disabled: disabledFromProps,
        type = 'button',
        withStretchedTarget,
        onClick,
        onConfirm,
        confirmMessage,
        confirmHeading,
    } = props;

    const formState = useContext(FormStateContext);
    const [confirming, setConfirming] = useState(false);

    const disabled = disabledFromProps
        || (type === 'submit' && (formState.disabled || formState.readOnly));

    const handleClick = onConfirm
        ? () => setConfirming(true)
        : onClick;

    const handleConfirm = (confirmedName: NAME) => {
        setConfirming(false);
        onConfirm?.(confirmedName);
    };

    const handleConfirmDialogCancel = useCallback(
        () => setConfirming(false),
        [setConfirming],
    );

    return (
        <>
            <RawButton
                className={_cs(styles.button, withStretchedTarget && styles.withStretchedTarget)}
                elementRef={elementRef}
                name={name}
                onClick={handleClick}
                disabled={disabled}
                type={type}
                aria-label={ariaLabel}
            >
                <ButtonLayout
                    // eslint-disable-next-line react/jsx-props-no-spreading
                    {...(variant === 'icon' ? iconLook : buttonVariantToLook[variant])}
                    className={className}
                    before={before}
                    after={after}
                    disabled={disabled}
                >
                    {children}
                </ButtonLayout>
                {/* NOTE: a stretched target covers its whole item, so no tooltip
                follows the pointer around it */}
                {variant === 'icon' && !withStretchedTarget && (
                    <TooltipLayout
                        description={ariaLabel}
                        withoutTriggerDescription
                    />
                )}
            </RawButton>
            {confirming && (
                <ConfirmDialog
                    name={name}
                    heading={confirmHeading}
                    message={confirmMessage}
                    confirmLabel={variant === 'icon' ? ariaLabel : children}
                    onConfirm={handleConfirm}
                    onCancel={handleConfirmDialogCancel}
                />
            )}
        </>
    );
}

export default Button;
