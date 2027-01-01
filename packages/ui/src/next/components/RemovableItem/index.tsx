import {
    useContext,
    useRef,
} from 'react';
import { DeleteBinTwoLineIcon } from '@ifrc-go/icons';
import { _cs } from '@togglecorp/fujs';

import SurfaceContext from '#contexts/surface';
import InlineLayout from '#next/base/InlineLayout';
import InputError from '#next/base/InputError';
import ListLayout from '#next/base/ListLayout';
import { useInputState } from '#next/utils/input';

import Button from '../Button';

import styles from './styles.module.css';

export interface Props<NAME> {
    className?: string;
    /** Passed to onRemove, usually the row's client_id */
    name: NAME;
    onRemove: (name: NAME) => void;
    /**
     * The remove button's tooltip and accessible name, such as "Remove
     * source", or one naming the row, such as "Remove source 2"
     */
    removeLabel: string;
    /** The row's inputs */
    children: React.ReactNode;
    /** An error for the row as a whole, shown above its inputs */
    error?: React.ReactNode;
    /** Defaults to the surrounding form section or page */
    disabled?: boolean;
    /** Defaults to the surrounding form section or page; hides the remove button */
    readOnly?: boolean;
}

/**
 * One row of a RepeatableList: its content with a remove button at the end.
 * The button is hidden when the form is read-only.
 */
const whiteSurface = { background: 'foreground', dark: false } as const;

function RemovableItem<const NAME>(props: Props<NAME>) {
    const {
        className,
        name,
        onRemove,
        removeLabel,
        children,
        error,
        disabled: disabledFromProps,
        readOnly: readOnlyFromProps,
    } = props;

    const { disabled, readOnly } = useInputState({
        disabled: disabledFromProps,
        readOnly: readOnlyFromProps,
    });

    // NOTE: on grey, a row is a white card; on white, an outlined box
    const onBackground = useContext(SurfaceContext).background === 'background';

    const rowRef = useRef<HTMLDivElement>(null);
    const handleRemove = (itemName: NAME) => {
        // NOTE: the removed row takes the focused button with it, so focus
        // moves to the next row's remove button, else to the list's add button
        const row = rowRef.current;
        const nextRemoveButton = row?.nextElementSibling
            ?.querySelector(`.${styles.removeButton}`)
            ?.closest('button');
        const addButton = row?.closest('[data-repeatable-list]')
            ?.querySelector<HTMLElement>('[data-repeatable-list-add] button');
        (nextRemoveButton ?? addButton)?.focus();
        onRemove(itemName);
    };

    return (
        <div
            ref={rowRef}
            className={_cs(
                styles.removableItem,
                onBackground && styles.onBackground,
                className,
            )}
        >
            <SurfaceContext.Provider value={whiteSurface}>
                {error && <InputError>{error}</InputError>}
                <InlineLayout
                    wrapBreakpoint="sm"
                    contentAlignment="start"
                    after={!readOnly && (
                        <Button
                            className={styles.removeButton}
                            name={name}
                            onClick={handleRemove}
                            variant="icon"
                            ariaLabel={removeLabel}
                            disabled={disabled}
                        >
                            <DeleteBinTwoLineIcon />
                        </Button>
                    )}
                >
                    <ListLayout layout="block">
                        {children}
                    </ListLayout>
                </InlineLayout>
            </SurfaceContext.Provider>
        </div>
    );
}

export default RemovableItem;
