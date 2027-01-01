import {
    useContext,
    useId,
} from 'react';
import { isDefined } from '@togglecorp/fujs';

import FormStateContext, {
    type InputVariant,
    resolveFormState,
} from '#contexts/form-state';

/** Every input needs a name: a visible label, or an aria label when the label is elsewhere */
export type AccessibleNameProps =
    | { label: React.ReactNode; ariaLabel?: never }
    | { label?: never; ariaLabel: string };

/**
 * The diff view highlights a change against the previous value and shows it
 * below; `withDiffView` can be switched at runtime, but always comes with the
 * previous value
 */
export type DiffProps<VALUE> =
    | { withDiffView?: never; prevValue?: never }
    | { withDiffView: boolean | undefined; prevValue: VALUE | null | undefined };

export interface CommonInputProps<NAME> {
    className?: string;
    name: NAME;
    hint?: React.ReactNode;
    /** Guidance too long for a hint, behind an info icon beside the label */
    info?: React.ReactNode;
    /**
     * A caution about the value, usually in light of other fields, shown
     * under the input; an error hides it, and it hides the hint
     */
    warning?: React.ReactNode;
    error?: React.ReactNode;
    /** Defaults to the surrounding form section or page */
    disabled?: boolean;
    /** Defaults to the surrounding form section or page */
    readOnly?: boolean;
    /** Shows the asterisk and sets aria-required */
    required?: boolean;
    /** Defaults to the look of the surroundings: form (forms, filters), general or inline */
    variant?: InputVariant;
}

interface InputMessages {
    hint?: React.ReactNode;
    warning?: React.ReactNode;
    error?: React.ReactNode;
}

/**
 * The ids of the message shown under an input, for aria-describedby. Only
 * one message shows: the error, else the warning, else the hint
 */
export function getInputMessageIds(id: string, messages: InputMessages) {
    const { hint, warning, error } = messages;

    const errorId = error ? `${id}-error` : undefined;
    const warningId = warning && !error ? `${id}-warning` : undefined;
    const hintId = hint && !error && !warning ? `${id}-hint` : undefined;
    const describedBy = [hintId, warningId, errorId].filter(isDefined).join(' ') || undefined;

    return {
        hintId,
        warningId,
        errorId,
        describedBy,
    };
}

interface InputStateOptions extends InputMessages {
    disabled?: boolean;
    readOnly?: boolean;
    variant?: InputVariant;
}

/**
 * Resolves an input's state against the surrounding form state and wires
 * its ids: the control id for the label, and the id of the message shown
 * under it (error, warning or hint) for aria-describedby
 */
export function useInputState(options: InputStateOptions) {
    const formState = useContext(FormStateContext);
    const { disabled, readOnly, variant } = resolveFormState(formState, options);

    const inputId = useId();
    const messageIds = getInputMessageIds(inputId, options);

    return {
        disabled,
        readOnly,
        variant,
        inputId,
        ...messageIds,
        invalid: !!options.error,
    };
}

/**
 * In a filter row the label becomes the placeholder: it is hidden but stays the
 * input's accessible name, and fills in for a missing placeholder
 */
export function useLabelAsPlaceholder(label: React.ReactNode, placeholder: string | undefined) {
    const { withLabelsAsPlaceholders } = useContext(FormStateContext);
    const withHiddenLabel = !!withLabelsAsPlaceholders && isDefined(label) && label !== false;
    return {
        placeholder: placeholder ?? (withHiddenLabel && typeof label === 'string' ? label : undefined),
        withHiddenLabel,
    };
}
