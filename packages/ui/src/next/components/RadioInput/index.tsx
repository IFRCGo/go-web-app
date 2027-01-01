import {
    CheckboxBlankCircleLineIcon,
    RadioButtonLineIcon,
} from '@ifrc-go/icons';
import {
    _cs,
    isDefined,
} from '@togglecorp/fujs';

import RadioGroupLayout, {
    type RadioKey,
    type RadioOptionProps,
} from '#next/base/RadioGroupLayout';
import RawRadio from '#next/base/RawRadio';
import TextLayout from '#next/base/TextLayout';
import {
    type AccessibleNameProps,
    type CommonInputProps,
    type DiffProps,
    useInputState,
} from '#next/utils/input';
import {
    getOptionLabels,
    getOptionListLayoutProps,
    type OptionLayoutProps,
} from '#next/utils/options';
import { getHighlightMode } from '#utils/common';

import MoreInfo from '../MoreInfo';

import styles from './styles.module.css';

interface BaseProps<NAME, OPTION, KEY extends RadioKey>
    extends Omit<CommonInputProps<NAME>, 'variant'> {
    value: KEY | null | undefined;
    options: OPTION[] | undefined;
    keySelector: (option: OPTION) => KEY;
    labelSelector: (option: OPTION) => React.ReactNode;
    descriptionSelector?: (option: OPTION) => React.ReactNode;
    /** Makes single options unavailable, such as a choice with nothing behind it */
    disabledSelector?: (option: OPTION) => boolean;
    /**
     * card: each option is a bordered card with its radio at the top right,
     * for options that carry figures; the chosen card is outlined, and the
     * description is its footer, at the bottom of the card.
     * chip: no radio; each option is a pill and the chosen one is filled, for
     * options that already show what they are, such as a legend that filters
     * its chart.
     * text: no radio; the chosen option takes the accent colour, for a compact
     * choice such as a sort order
     */
    variant?: 'card' | 'chip' | 'text';
    /** Shows the label before the radio, which ends the label's row, as a switch can */
    withLabelFirst?: boolean;
    /**
     * Once an option is selected, the others recede, for a radio group that
     * picks what a view shows
     */
    withEmphasizedSelection?: boolean;
}

/** With deselection the value can become undefined, and onChange says so */
export type DeselectProps<NAME, KEY> =
    | { withDeselect?: never; onChange: (value: KEY, name: NAME) => void }
    | { withDeselect: true; onChange: (value: KEY | undefined, name: NAME) => void };

export type Props<NAME, OPTION, KEY extends RadioKey> = BaseProps<NAME, OPTION, KEY>
    & AccessibleNameProps
    & DiffProps<KEY>
    & DeselectProps<NAME, KEY>
    & OptionLayoutProps;

type RadioOptionLook = 'default' | 'label-first' | 'card' | 'chip' | 'text';

function renderRadioOption<KEY extends RadioKey>(
    props: RadioOptionProps<KEY>,
    look: RadioOptionLook,
) {
    const {
        inputName,
        value,
        label,
        description,
        checked,
        disabled,
        onSelect,
    } = props;

    const icon = checked
        ? <RadioButtonLineIcon className={_cs(styles.icon, styles.checked)} />
        : <CheckboxBlankCircleLineIcon className={styles.icon} />;
    const withLabelFirst = look === 'label-first';
    const withCard = look === 'card';
    const withChip = look === 'chip';
    const withText = look === 'text';

    return (
        <RawRadio
            className={_cs(
                styles.radioOption,
                withLabelFirst && styles.withLabelFirst,
                withCard && styles.card,
                withChip && styles.chip,
                withText && styles.text,
                checked && styles.selected,
            )}
            inputName={inputName}
            value={value}
            checked={checked}
            disabled={disabled}
            onSelect={onSelect}
        >
            {look === 'default' && icon}
            <span className={styles.content}>
                {/* NOTE: one element, so text and links in the label flow as one line */}
                {withLabelFirst ? (
                    <span className={styles.labelRow}>
                        <span>{label}</span>
                        {icon}
                    </span>
                ) : <span>{label}</span>}
                {description && !withCard && (
                    <TextLayout
                        as="span"
                        textColor="light"
                        textSize="sm"
                    >
                        {description}
                    </TextLayout>
                )}
                {/* NOTE: in a card the description is its footer, pinned to the bottom */}
                {description && withCard && (
                    <span>{description}</span>
                )}
            </span>
            {withCard && icon}
        </RawRadio>
    );
}

function RadioOption<KEY extends RadioKey>(props: RadioOptionProps<KEY>) {
    return renderRadioOption(props, 'default');
}

function RadioOptionWithLabelFirst<KEY extends RadioKey>(props: RadioOptionProps<KEY>) {
    return renderRadioOption(props, 'label-first');
}

function RadioOptionCard<KEY extends RadioKey>(props: RadioOptionProps<KEY>) {
    return renderRadioOption(props, 'card');
}

function RadioOptionChip<KEY extends RadioKey>(props: RadioOptionProps<KEY>) {
    return renderRadioOption(props, 'chip');
}

function RadioOptionText<KEY extends RadioKey>(props: RadioOptionProps<KEY>) {
    return renderRadioOption(props, 'text');
}

function getOptionRenderer(
    variant: 'card' | 'chip' | 'text' | undefined,
    withLabelFirst: boolean | undefined,
) {
    if (variant === 'card') {
        return RadioOptionCard;
    }
    if (variant === 'chip') {
        return RadioOptionChip;
    }
    if (variant === 'text') {
        return RadioOptionText;
    }
    return withLabelFirst ? RadioOptionWithLabelFirst : RadioOption;
}

/** A group of radios for choosing one option, named by its label */
function RadioInput<const NAME, OPTION, KEY extends RadioKey>(
    props: Props<NAME, OPTION, KEY>,
) {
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
        value,
        onChange,
        options,
        keySelector,
        labelSelector,
        descriptionSelector,
        disabledSelector,
        variant,
        withDeselect,
        withLabelFirst,
        withEmphasizedSelection,
        withDiffView,
        prevValue,
        layout,
        layoutOptions,
    } = props;

    const { disabled, readOnly } = useInputState({
        disabled: disabledFromProps,
        readOnly: readOnlyFromProps,
    });

    return (
        <RadioGroupLayout
            className={_cs(
                className,
                withEmphasizedSelection && isDefined(value) && styles.withEmphasizedSelection,
            )}
            name={name}
            value={value}
            onChange={onChange as (value: KEY | undefined, name: NAME) => void}
            options={options}
            keySelector={keySelector}
            labelSelector={labelSelector}
            descriptionSelector={descriptionSelector}
            disabledSelector={disabledSelector}
            optionRenderer={getOptionRenderer(variant, withLabelFirst)}
            label={label}
            ariaLabel={ariaLabel}
            hint={hint}
            info={info && <MoreInfo heading={label}>{info}</MoreInfo>}
            warning={warning}
            error={error}
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            withDeselect={withDeselect}
            listLayoutProps={{
                ...getOptionListLayoutProps({ layout, layoutOptions } as OptionLayoutProps),
                // NOTE: cards and chips have visible edges, so their gaps need no
                // correction for the hidden space of a line of text
                ...((variant === 'card' || variant === 'chip') && {
                    withoutSpacingOpticalCorrection: true,
                }),
            }}
            highlightMode={getHighlightMode(value, prevValue, withDiffView)}
            withPrevValue={withDiffView}
            prevValue={withDiffView && getOptionLabels(
                [prevValue],
                options,
                keySelector,
                labelSelector,
            )[0]}
        />
    );
}

export default RadioInput;
