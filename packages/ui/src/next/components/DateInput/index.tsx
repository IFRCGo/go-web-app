import {
    _cs,
    isTruthyString,
} from '@togglecorp/fujs';

import InputContainer from '#next/base/InputContainer';
import RawInput from '#next/base/RawInput';
import {
    type AccessibleNameProps,
    type CommonInputProps,
    type DiffProps,
    useInputState,
    useLabelAsPlaceholder,
} from '#next/utils/input';
import { getHighlightMode } from '#utils/common';

import DateDisplay from '../DateDisplay';
import MoreInfo from '../MoreInfo';

import styles from './styles.module.css';

interface BaseProps<NAME> extends CommonInputProps<NAME> {
    /** An ISO date (yyyy-MM-dd) */
    value: string | null | undefined;
    onChange: (value: string | undefined, name: NAME) => void;
    /** Earliest selectable date (yyyy-MM-dd) */
    min?: string;
    /** Latest selectable date (yyyy-MM-dd) */
    max?: string;
    /**
     * Shown while the input is empty and not focused, in place of the browser's
     * date format; it is not a name, so the input still needs a label or ariaLabel
     */
    placeholder?: string;
    inputElementRef?: React.Ref<HTMLInputElement>;
}

export type Props<NAME> = BaseProps<NAME> & AccessibleNameProps & DiffProps<string>;

/** A date input on the native date picker */
function DateInput<const NAME>(props: Props<NAME>) {
    const {
        className,
        name,
        label,
        ariaLabel,
        hint,
        info,
        warning,
        error,
        disabled: disabledFromProps,
        readOnly: readOnlyFromProps,
        required,
        variant: variantFromProps,
        value,
        onChange,
        min,
        max,
        placeholder,
        inputElementRef,
        withDiffView,
        prevValue,
    } = props;

    const {
        disabled,
        readOnly,
        variant,
        inputId,
        hintId,
        warningId,
        errorId,
        describedBy,
        invalid,
    } = useInputState({
        disabled: disabledFromProps,
        readOnly: readOnlyFromProps,
        variant: variantFromProps,
        hint,
        warning,
        error,
    });
    const {
        placeholder: resolvedPlaceholder,
        withHiddenLabel,
    } = useLabelAsPlaceholder(label, placeholder);

    const showPlaceholder = isTruthyString(resolvedPlaceholder) && !isTruthyString(value);

    return (
        <InputContainer
            className={className}
            label={label}
            withHiddenLabel={withHiddenLabel}
            hint={hint}
            info={info && <MoreInfo heading={label}>{info}</MoreInfo>}
            warning={warning}
            error={error}
            inputId={inputId}
            hintId={hintId}
            warningId={warningId}
            errorId={errorId}
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            variant={variant}
            highlightMode={getHighlightMode(value, prevValue, withDiffView)}
            withPrevValue={withDiffView}
            prevValue={withDiffView && <DateDisplay value={prevValue} />}
            input={(
                // NOTE: a native date input has no placeholder, so one is laid over it
                <span className={_cs(styles.dateInput, showPlaceholder && styles.empty)}>
                    <RawInput
                        className={styles.input}
                        id={inputId}
                        elementRef={inputElementRef}
                        name={name}
                        value={value}
                        onChange={onChange}
                        type="date"
                        min={min}
                        max={max}
                        disabled={disabled}
                        readOnly={readOnly}
                        aria-required={required}
                        aria-label={ariaLabel}
                        aria-invalid={invalid}
                        aria-describedby={describedBy}
                    />
                    {showPlaceholder && (
                        <span
                            className={styles.placeholder}
                            aria-hidden
                        >
                            {resolvedPlaceholder}
                        </span>
                    )}
                </span>
            )}
        />
    );
}

export default DateInput;
