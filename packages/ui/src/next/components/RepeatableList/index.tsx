import { Children } from 'react';
import { AddLineIcon } from '@ifrc-go/icons';
import { isDefined } from '@togglecorp/fujs';

import useTranslation from '#hooks/useTranslation';
import ContainerLayout from '#next/base/ContainerLayout';
import InputError from '#next/base/InputError';
import StateMessage from '#next/base/StateMessage';
import { useInputState } from '#next/utils/input';

import Button from '../Button';

import i18n from './i18n.json';

export interface Props {
    className?: string;
    /** The rows, usually RemovableItems keyed by client_id */
    children?: React.ReactNode;
    /** Label of the add button, such as "Add source" */
    addLabel: React.ReactNode;
    onAdd: () => void;
    /** An error for the list as a whole, shown above the rows */
    error?: React.ReactNode;
    /**
     * Shown when there are no rows. An editable list shows only its add
     * button unless this is given; a read-only one says "None added".
     */
    messages?: { empty?: React.ReactNode };
    /** Defaults to the surrounding form section or page */
    disabled?: boolean;
    /** Defaults to the surrounding form section or page; hides the add button */
    readOnly?: boolean;
    /** Where the add button sits in the footer under the rows; defaults to the start */
    addButtonAlignment?: 'start' | 'end';
}

/**
 * The frame of an array field: the list's own error, the rows (or the empty
 * message) and the add button in the footer below. The rows are mapped by
 * the caller, so any row shape works.
 */
function RepeatableList(props: Props) {
    const {
        className,
        children,
        addLabel,
        onAdd,
        error,
        messages,
        disabled: disabledFromProps,
        readOnly: readOnlyFromProps,
        addButtonAlignment = 'start',
    } = props;

    const { disabled, readOnly } = useInputState({
        disabled: disabledFromProps,
        readOnly: readOnlyFromProps,
    });

    const strings = useTranslation(i18n);
    const empty = Children.toArray(children).length === 0;
    const showEmptyMessage = empty && (readOnly || isDefined(messages?.empty));
    const withContent = !empty || showEmptyMessage || !!error;
    const emptyMessage = messages?.empty ?? strings.repeatableListEmptyLabel;

    // NOTE: RemovableItem finds the button by the wrapper, to focus it when
    // the last row goes
    const addButton = !readOnly ? (
        <div data-repeatable-list-add>
            <Button
                name={undefined}
                onClick={onAdd}
                before={<AddLineIcon />}
                disabled={disabled}
            >
                {addLabel}
            </Button>
        </div>
    ) : undefined;

    return (
        <ContainerLayout
            className={className}
            layout="block"
            // NOTE: rows have visible edges, so their gaps need no correction
            // for the hidden space of a line of text
            layoutOptions={{ withoutSpacingOpticalCorrection: true }}
            spacing="xs"
            contentSpacing="2xs"
            withoutSpacingOpticalCorrection
            footer={addButtonAlignment === 'start' ? addButton : undefined}
            footerActions={addButtonAlignment === 'end' ? addButton : undefined}
            data-repeatable-list
        >
            {withContent ? (
                <>
                    {error && <InputError>{error}</InputError>}
                    {showEmptyMessage && (
                        <StateMessage
                            empty
                            compact
                            layout="inline"
                            messages={{ empty: emptyMessage }}
                        />
                    )}
                    {children}
                </>
            ) : undefined}
        </ContainerLayout>
    );
}

export default RepeatableList;
