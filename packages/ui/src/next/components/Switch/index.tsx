import { useContext } from 'react';
import { _cs } from '@togglecorp/fujs';

import SurfaceContext, { getContrastBackground } from '#contexts/surface';
import CheckboxLayout from '#next/base/CheckboxLayout';
import InputError from '#next/base/InputError';
import InputWarning from '#next/base/InputWarning';
import {
    type AccessibleNameProps,
    type CommonInputProps,
    useInputState,
} from '#next/utils/input';
import { getBackgroundColorClassName } from '#utils/style';

import styles from './styles.module.css';

interface BaseProps<NAME> extends Omit<CommonInputProps<NAME>, 'variant' | 'hint' | 'info'> {
    value: boolean | null | undefined;
    onChange: (value: boolean, name: NAME) => void;
    description?: React.ReactNode;
    /** Shows the label before the switch */
    withLabelFirst?: boolean;
    /** contrast: a rounded background that stands out from the surface, as DataDisplay's */
    surface?: 'contrast';
}

export type Props<NAME> = BaseProps<NAME> & AccessibleNameProps;

/** An on/off switch, announced as a switch, for settings that apply at once */
function Switch<const NAME>(props: Props<NAME>) {
    const {
        className,
        name,
        label,
        ariaLabel,
        warning,
        error,
        disabled: disabledFromProps,
        readOnly: readOnlyFromProps,
        required,
        value,
        onChange,
        description,
        withLabelFirst,
        surface,
    } = props;

    const { background } = useContext(SurfaceContext);

    const {
        disabled,
        readOnly,
        warningId,
        errorId,
        describedBy,
        invalid,
    } = useInputState({
        disabled: disabledFromProps,
        readOnly: readOnlyFromProps,
        warning,
        error,
    });

    return (
        <div
            className={_cs(
                styles.switch,
                surface === 'contrast' && styles.withSurface,
                surface === 'contrast' && getBackgroundColorClassName(getContrastBackground(background)),
                className,
            )}
        >
            <CheckboxLayout
                name={name}
                role="switch"
                checked={!!value}
                onChange={onChange}
                indicator={(
                    <span
                        className={_cs(styles.track, value && styles.on)}
                        aria-hidden
                    >
                        <span className={styles.knob} />
                    </span>
                )}
                label={label}
                ariaLabel={ariaLabel}
                description={description}
                disabled={disabled}
                readOnly={readOnly}
                withLabelFirst={withLabelFirst}
                describedBy={describedBy}
                invalid={invalid}
                required={required}
            />
            {!error && warning && <InputWarning id={warningId}>{warning}</InputWarning>}
            {error && <InputError id={errorId}>{error}</InputError>}
        </div>
    );
}

export default Switch;
