import { renderToStaticMarkup } from 'react-dom/server';
import { DeleteBinLineIcon } from '@ifrc-go/icons';
import {
    expect,
    test,
} from 'vitest';

import FormStateContext from '#contexts/form-state';
import buttonLayoutStyles from '#next/base/ButtonLayout/styles.module.css';

import ConfirmDialog from '../ConfirmDialog';
import Button from '.';

import styles from './styles.module.css';

function noop() {}

function forbiddenCombinations() {
    return (
        <>
            <Button
                name="a"
                onClick={noop}
            >
                Save
            </Button>
            <Button
                name="a"
                onConfirm={noop}
                confirmMessage="Delete it?"
            >
                Delete
            </Button>
            {/* @ts-expect-error a click handler and a confirmation exclude each other */}
            <Button
                name="a"
                onClick={noop}
                onConfirm={noop}
                confirmMessage="?"
            >
                Delete
            </Button>
            {/* @ts-expect-error a confirmation needs its message */}
            <Button
                name="a"
                onConfirm={noop}
            >
                Delete
            </Button>
            {/* @ts-expect-error a message without onConfirm does nothing */}
            <Button
                name="a"
                confirmMessage="?"
            >
                Delete
            </Button>
            <Button
                name="a"
                // @ts-expect-error looks are curated variants
                variant="subtle"
            >
                Save
            </Button>
            <Button
                name="a"
                variant="icon"
                ariaLabel="Remove"
                onClick={noop}
            >
                <DeleteBinLineIcon />
            </Button>
            {/* @ts-expect-error an icon button needs a name */}
            <Button
                name="a"
                variant="icon"
                onClick={noop}
            >
                <DeleteBinLineIcon />
            </Button>
            {/* @ts-expect-error a button with a label is named by it */}
            <Button
                name="a"
                variant="primary"
                ariaLabel="Save"
            >
                Save
            </Button>
            {/* @ts-expect-error a button with a label is named by it */}
            <Button
                name="a"
                ariaLabel="Save"
            >
                Save
            </Button>
            {/* @ts-expect-error an icon button shows only its icon */}
            <Button
                name="a"
                variant="icon"
                ariaLabel="Add"
                before={<DeleteBinLineIcon />}
            >
                <DeleteBinLineIcon />
            </Button>
            {/* @ts-expect-error an icon button shows only its icon */}
            <Button
                name="a"
                variant="icon"
                ariaLabel="Add"
                after={<DeleteBinLineIcon />}
            >
                <DeleteBinLineIcon />
            </Button>
            <Button
                name="a"
                variant="icon"
                // @ts-expect-error an icon button has one name, ariaLabel
                label="Remove"
                ariaLabel="Remove"
            >
                <DeleteBinLineIcon />
            </Button>
        </>
    );
}

test('the forbidden combinations are compile errors', () => {
    expect(forbiddenCombinations).toBeTypeOf('function');
});

test('an icon button is named by ariaLabel and has the icon shape', () => {
    const html = renderToStaticMarkup(
        <Button
            name="a"
            variant="icon"
            ariaLabel="Remove source 2"
            onClick={noop}
        >
            <DeleteBinLineIcon />
        </Button>,
    );
    expect(html).toContain('aria-label="Remove source 2"');
    expect(html).toContain(buttonLayoutStyles.shapeIcon);
    expect(renderToStaticMarkup(<Button name="a">Save</Button>)).not.toContain('aria-label');
});

test('a submit button follows the form state; other buttons do not', () => {
    const readOnly = { disabled: false, readOnly: true, inputVariant: undefined };
    expect(renderToStaticMarkup(
        <FormStateContext.Provider value={readOnly}>
            <Button
                name="a"
                type="submit"
            >
                Submit
            </Button>
        </FormStateContext.Provider>,
    )).toContain('disabled=""');
    expect(renderToStaticMarkup(
        <FormStateContext.Provider value={readOnly}>
            <Button name="a">Export</Button>
        </FormStateContext.Provider>,
    )).not.toContain('disabled=""');
});

test('the confirmation dialog labels its actions', () => {
    const html = renderToStaticMarkup(
        <ConfirmDialog
            name="a"
            heading="Delete the report?"
            message="This cannot be undone."
            confirmLabel="Delete"
            onConfirm={noop}
            onCancel={noop}
        />,
    );
    expect(html).toContain('<dialog');
    expect(html).toMatch(/<h2[^>]*>Delete the report\?<\/h2>/);
    expect(html).toContain('>Delete<');
    expect(html).toContain('>Cancel<');
});

test('a stretched button takes clicks across its item only when asked', () => {
    const stretched = renderToStaticMarkup(
        <Button
            name="a"
            onClick={noop}
            variant="icon"
            ariaLabel="Show details"
            withStretchedTarget
        >
            <DeleteBinLineIcon />
        </Button>,
    );
    expect(stretched).toContain(styles.withStretchedTarget);
    const plain = renderToStaticMarkup(
        <Button
            name="a"
            onClick={noop}
        >
            Save
        </Button>,
    );
    expect(plain).not.toContain(styles.withStretchedTarget);
});
