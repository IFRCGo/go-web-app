import { useId } from 'react';
import {
    _cs,
    isDefined,
} from '@togglecorp/fujs';

import type { InputVariant } from '#contexts/form-state';
import {
    BackgroundColorType,
    getSpacingClassName,
    SpacingType,
} from '#utils/style';

import InlineLayout from '../InlineLayout';
import InputError from '../InputError';
import InputLabel from '../InputLabel';
import InputWarning from '../InputWarning';
import ListLayout from '../ListLayout';
import TextLayout from '../TextLayout';

import styles from './styles.module.css';

export interface Props {
    className?: string;
    /** Ref to the root DOM node */
    elementRef?: React.RefObject<HTMLDivElement | null>;
    /** Ref to the inner input section node (icons + input + actions row) */
    inputSectionRef?: React.RefObject<HTMLDivElement | null>;

    label?: React.ReactNode;
    /** Hides the label from view; it stays the input's accessible name */
    withHiddenLabel?: boolean;

    icons?: React.ReactNode;
    input: React.ReactNode;
    actions?: React.ReactNode;

    hint?: React.ReactNode;
    /** A rendered explanation marker beside the label (the exposed inputs pass a MoreInfo) */
    info?: React.ReactNode;
    /** A caution with the warning status; an error hides it, and it hides the hint */
    warning?: React.ReactNode;
    error?: React.ReactNode;
    errorOnTooltip?: boolean;

    /**
     * Id of the rendered control, used to wire `<label htmlFor>` to it
     * (the field passes the same id to its RawInput/RawTextArea).
     */
    inputId?: string;
    /** Id applied to the hint node so the control can `aria-describedby` it */
    hintId?: string;
    /** Id applied to the warning node so the control can `aria-describedby` it */
    warningId?: string;
    /** Id applied to the error node so the control can `aria-describedby` it */
    errorId?: string;
    /**
     * ARIA role for the container root. Grouped controls (RadioInput,
     * Checklist) pass `'radiogroup'`/`'group'`; the root then carries a
     * group-level `aria-describedby` pointing at the hint/error nodes.
     */
    role?: 'radiogroup' | 'group';
    /** Accessible name for a grouped container without a visible label */
    ariaLabel?: string;

    disabled?: boolean;
    readOnly?: boolean;
    required?: boolean;

    highlightMode?: 'add' | 'update' | 'remove';
    prevValue?: React.ReactNode;
    withPrevValue?: boolean;

    /** form: an input well; general: a bottom border; inline: no decoration (table cells) */
    variant?: InputVariant;
    spacing?: SpacingType;
    spacingOffset?: number;

    withPadding?: boolean;
    /** Surface color token for the container root */
    backgroundColor?: BackgroundColorType;
    withoutInputSectionPadding?: boolean;
}

/**
 * Layout shell shared by the input components: label, input section
 * (icons + input + actions), one message (error, else warning, else hint)
 * and diff highlight (generic layer).
 */
function InputContainer(props: Props) {
    const {
        elementRef,
        inputSectionRef,
        actions,
        className,
        disabled,
        error,
        errorOnTooltip = false,
        hint,
        info,
        warning,
        icons,
        input,
        inputId,
        hintId,
        warningId,
        errorId,
        role,
        ariaLabel,
        label,
        withHiddenLabel,
        readOnly,
        required,
        variant = 'form',
        spacing,
        spacingOffset = 0,
        prevValue,
        withPrevValue,
        highlightMode,
        withPadding,
        backgroundColor,
        withoutInputSectionPadding,
    } = props;

    const isRequired = required;
    const paddingClassName = getSpacingClassName({
        spacing,
        offset: (variant === 'general' ? -3 : -2) + spacingOffset,
        modes: withoutInputSectionPadding ? [] : ['padding-inline'],
    });
    // NOTE: the label and the messages of a boxed input line up with the text
    // inside the box (Figma)
    const labelClassName = (variant === 'form' && !withoutInputSectionPadding)
        ? paddingClassName
        : undefined;

    // Group-level description for radiogroup/group containers; individual
    // text-style fields wire aria-describedby on the control itself instead.
    const groupDescribedBy = isDefined(role)
        ? ([hintId, warningId, errorId].filter(isDefined).join(' ') || undefined)
        : undefined;

    // A grouped container (radiogroup/group) has no single control for the
    // label's htmlFor to target, so name the group via aria-labelledby and
    // surface invalid/required on the group root itself.
    const generatedId = useId();
    const isGrouped = isDefined(role);
    const labelId = (isGrouped && isDefined(label)) ? `${generatedId}-label` : undefined;

    return (
        <ListLayout
            elementRef={elementRef}
            role={role}
            aria-describedby={groupDescribedBy}
            aria-labelledby={labelId}
            aria-label={isGrouped && !labelId ? ariaLabel : undefined}
            aria-readonly={isGrouped && readOnly ? true : undefined}
            aria-invalid={isGrouped && !!error ? true : undefined}
            aria-required={isGrouped && isRequired ? true : undefined}
            layout="block"
            className={_cs(
                styles.inputContainer,
                !!error && styles.errored,
                readOnly && styles.readOnly,
                variant === 'form' && styles.formVariant,
                variant === 'general' && styles.generalVariant,
                variant === 'inline' && styles.inlineVariant,
                disabled && styles.disabled,
                highlightMode === 'add' && styles.withAddHighlight,
                highlightMode === 'update' && styles.withUpdateHighlight,
                highlightMode === 'remove' && styles.withRemoveHighlight,
                className,
            )}
            title={(errorOnTooltip && !!error && typeof error === 'string')
                ? error
                : undefined}
            spacing={spacing}
            // NOTE: the optical correction would close the label gap the designs keep
            spacingOffset={spacingOffset - 5}
            withoutSpacingOpticalCorrection
            backgroundColor={backgroundColor}
            withPadding={withPadding}
        >
            {(info && !withHiddenLabel) ? (
                <div className={_cs(styles.labelWithInfo, labelClassName)}>
                    <InputLabel
                        id={labelId}
                        htmlFor={inputId}
                        disabled={disabled}
                        required={isRequired}
                    >
                        {label}
                    </InputLabel>
                    {info}
                </div>
            ) : (
                <InputLabel
                    className={_cs(labelClassName, withHiddenLabel && styles.hiddenLabel)}
                    id={labelId}
                    htmlFor={inputId}
                    disabled={disabled}
                    required={isRequired}
                >
                    {label}
                </InputLabel>
            )}
            <InlineLayout
                className={_cs(
                    styles.inputSection,
                    paddingClassName,
                )}
                elementRef={inputSectionRef}
                before={icons}
                after={actions}
                spacingOffset={spacingOffset - 3}
                spacing={spacing}
            >
                {input}
            </InlineLayout>
            {withPrevValue && prevValue && isDefined(highlightMode) && (
                <TextLayout
                    as="div"
                    className={labelClassName}
                    fontWeight="semibold"
                >
                    {prevValue}
                </TextLayout>
            )}
            {!error && !warning && !errorOnTooltip && hint && (
                <TextLayout
                    as="div"
                    className={labelClassName}
                    id={hintId}
                    textColor="light"
                    textSize="sm"
                >
                    {hint}
                </TextLayout>
            )}
            {!error && warning && (
                <InputWarning
                    className={labelClassName}
                    id={warningId}
                >
                    {warning}
                </InputWarning>
            )}
            {error && (
                <InputError
                    className={errorOnTooltip ? undefined : labelClassName}
                    id={errorId}
                    disabled={disabled}
                    floating={errorOnTooltip}
                >
                    {error}
                </InputError>
            )}
        </ListLayout>
    );
}

export default InputContainer;
