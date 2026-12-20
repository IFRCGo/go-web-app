import {
    useCallback,
    useContext,
    useId,
} from 'react';
import {
    FormStateContext,
    type InputVariant,
} from '@ifrc-go/ui/contexts';
import { InputContainer } from '@ifrc-go/ui/next/base';
import {
    Editor,
    type IAllProps,
} from '@tinymce/tinymce-react';
import { isDefined } from '@togglecorp/fujs';

import { tinyApiKey } from '#config';

import styles from './styles.module.css';

type EditorOptions = NonNullable<IAllProps['init']>;

const editorOptions: EditorOptions = {
    menubar: false, // https://www.tiny.cloud/docs/advanced/available-toolbar-buttons
    statusbar: false,
    paste_data_images: false,
    plugins: 'advlist autolink code help link lists preview',
    toolbar: 'bold italic subscript superscript link | '
    + 'alignleft aligncenter alignright alignjustify | '
    + 'bullist numlist outdent indent | code removeformat preview fullscreen | help',
    contextmenu: 'link',
    // https://www.tiny.cloud/docs/configure/content-filtering/#invalid_styles
    invalid_styles: { '*': 'opacity' },
};

/** Every input needs a name: a visible label, or an aria label when the label is elsewhere */
type AccessibleNameProps =
    | { label: React.ReactNode; ariaLabel?: never }
    | { label?: never; ariaLabel: string };

interface BaseProps<NAME> {
    className?: string;
    name: NAME;
    /** HTML */
    value: string | null | undefined;
    onChange: (value: string | undefined, name: NAME) => void;
    placeholder?: string;
    hint?: React.ReactNode;
    /** A caution about the value, shown under the editor; an error hides it */
    warning?: React.ReactNode;
    error?: React.ReactNode;
    /** Defaults to the surrounding form section or page */
    disabled?: boolean;
    /** Defaults to the surrounding form section or page */
    readOnly?: boolean;
    /** Shows the asterisk */
    required?: boolean;
    /** Defaults to the look of the surroundings */
    variant?: InputVariant;
}

type Props<NAME> = BaseProps<NAME> & AccessibleNameProps;

/**
 * A rich text (HTML) input on the TinyMCE editor, with the input chrome of
 * the library: label, one message (error, else warning, else hint), and the
 * disabled and read-only states of the surrounding form
 */
function RichTextArea<const NAME>(props: Props<NAME>) {
    const {
        className,
        name,
        label,
        ariaLabel,
        value,
        onChange,
        placeholder,
        hint,
        warning,
        error,
        disabled: disabledFromProps,
        readOnly: readOnlyFromProps,
        required,
        variant: variantFromProps,
    } = props;

    const formState = useContext(FormStateContext);
    const disabled = disabledFromProps ?? formState.disabled;
    const readOnly = readOnlyFromProps ?? formState.readOnly;
    const variant = variantFromProps ?? formState.inputVariant ?? 'form';

    const inputId = useId();
    const errorId = error ? `${inputId}-error` : undefined;
    const warningId = warning && !error ? `${inputId}-warning` : undefined;
    const hintId = hint && !error && !warning ? `${inputId}-hint` : undefined;

    // NOTE: the editor content lives in an iframe, which the label cannot
    // target, so the iframe carries the accessible name instead
    const accessibleName = ariaLabel ?? (typeof label === 'string' ? label : undefined);

    const handleChange = useCallback(
        (newValue: string) => {
            if (readOnly || disabled) {
                return;
            }
            onChange(newValue === '' ? undefined : newValue, name);
        },
        [readOnly, disabled, onChange, name],
    );

    return (
        <InputContainer
            className={className}
            label={label}
            hint={hint}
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
            withoutInputSectionPadding
            input={(
                <div className={styles.editor}>
                    <Editor
                        id={inputId}
                        apiKey={tinyApiKey}
                        init={{
                            ...editorOptions,
                            placeholder,
                            ...(isDefined(accessibleName) && {
                                iframe_aria_text: accessibleName,
                            }),
                        }}
                        value={value ?? undefined}
                        disabled={disabled}
                        readonly={readOnly}
                        onEditorChange={handleChange}
                    />
                </div>
            )}
        />
    );
}

export default RichTextArea;
