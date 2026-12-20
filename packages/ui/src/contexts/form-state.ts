import { createContext } from 'react';

/** form: inside form sections and filters; general: standalone inputs; inline: table cells */
export type InputVariant = 'form' | 'general' | 'inline';

export interface FormStateContextProps {
    disabled: boolean;
    readOnly: boolean;
    inputVariant: InputVariant | undefined;
    /**
     * Inputs show their label as the placeholder and keep it only as their
     * accessible name, as in the designs' filter rows
     */
    withLabelsAsPlaceholders?: boolean;
}

const FormStateContext = createContext<FormStateContextProps>({
    disabled: false,
    readOnly: false,
    inputVariant: undefined,
});

interface FormStateOverrides {
    disabled?: boolean;
    readOnly?: boolean;
    variant?: InputVariant;
}

/** An instance prop wins over the inherited form state, in either direction */
export function resolveFormState(
    context: FormStateContextProps,
    overrides: FormStateOverrides,
    defaultVariant: InputVariant = 'form',
) {
    return {
        disabled: overrides.disabled ?? context.disabled,
        readOnly: overrides.readOnly ?? context.readOnly,
        variant: overrides.variant ?? context.inputVariant ?? defaultVariant,
    };
}

export default FormStateContext;
