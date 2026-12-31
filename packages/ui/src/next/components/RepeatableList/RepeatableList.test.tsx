import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import SurfaceContext from '#contexts/surface';

import FileInputButton from '../FileInputButton';
import FormSection from '../FormSection';
import RemovableItem from '../RemovableItem';
import RepeatableList from '.';

import removableItemStyles from '../RemovableItem/styles.module.css';

function noop() {}

function setFile(file: File | undefined, name: string) {
    return [file, name];
}

function forbiddenCombinations() {
    return (
        <>
            <FileInputButton
                name="f"
                onChange={setFile}
            >
                Upload
            </FileInputButton>
            {/* @ts-expect-error several files arrive as an array */}
            <FileInputButton
                name="f"
                multiple
                onChange={setFile}
            >
                Upload
            </FileInputButton>
            {/* @ts-expect-error the remove button needs a label */}
            <RemovableItem
                name="a"
                onRemove={noop}
            >
                row
            </RemovableItem>
            {/* @ts-expect-error the add button needs a label */}
            <RepeatableList onAdd={noop} />
        </>
    );
}

test('the forbidden combinations are compile errors', () => {
    expect(forbiddenCombinations).toBeTypeOf('function');
});

test('rows get a specific remove name; an empty list shows its message', () => {
    const html = renderToStaticMarkup(
        <RepeatableList
            addLabel="Add source"
            onAdd={noop}
        >
            <RemovableItem
                name="a"
                onRemove={noop}
                removeLabel="Remove source 1"
            >
                row
            </RemovableItem>
        </RepeatableList>,
    );
    expect(html).toContain('aria-label="Remove source 1"');
    expect(html).toContain('Add source');

    const empty = renderToStaticMarkup(
        <RepeatableList
            addLabel="Add source"
            onAdd={noop}
            messages={{ empty: 'No sources yet' }}
        />,
    );
    expect(empty).toContain('No sources yet');
});

test('an empty editable list shows only its add button; a read-only one says it is empty', () => {
    const editable = renderToStaticMarkup(
        <RepeatableList
            addLabel="Add source"
            onAdd={noop}
        />,
    );
    expect(editable).toContain('Add source');
    expect(editable).not.toContain('role="status"');

    const readOnly = renderToStaticMarkup(
        <RepeatableList
            addLabel="Add source"
            onAdd={noop}
            readOnly
        />,
    );
    expect(readOnly).not.toContain('Add source');
    expect(readOnly).toContain('None added');
});

test('the add button sits in the footer, after the rows, at either end', () => {
    const rows = (
        <RemovableItem
            name="a"
            onRemove={noop}
            removeLabel="Remove source"
        >
            first row
        </RemovableItem>
    );
    const start = renderToStaticMarkup(
        <RepeatableList
            addLabel="Add source"
            onAdd={noop}
        >
            {rows}
        </RepeatableList>,
    );
    const end = renderToStaticMarkup(
        <RepeatableList
            addLabel="Add source"
            onAdd={noop}
            addButtonAlignment="end"
        >
            {rows}
        </RepeatableList>,
    );
    [start, end].forEach((html) => {
        expect(html.indexOf('Add source')).toBeGreaterThan(html.indexOf('first row'));
        expect(html).toContain('data-repeatable-list-add');
    });
    expect(end).not.toEqual(start);
});

test('a read-only form hides the add and remove buttons', () => {
    const html = renderToStaticMarkup(
        <FormSection readOnly>
            <RepeatableList
                addLabel="Add source"
                onAdd={noop}
            >
                <RemovableItem
                    name="a"
                    onRemove={noop}
                    removeLabel="Remove source"
                >
                    row
                </RemovableItem>
            </RepeatableList>
        </FormSection>,
    );
    expect(html).not.toContain('Add source');
    expect(html).not.toContain('Remove source');
});

test('a read-only file button cannot open the file picker', () => {
    const html = renderToStaticMarkup(
        <FileInputButton
            name="f"
            onChange={setFile}
            readOnly
        >
            Upload
        </FileInputButton>,
    );
    expect(html).toMatch(/<input[^>]*type="file"[^>]*disabled/);
});

test('a row is an outlined box on white and a white card on grey', () => {
    const row = (
        <RemovableItem
            name="r"
            onRemove={noop}
            removeLabel="Remove"
        >
            row
        </RemovableItem>
    );
    expect(renderToStaticMarkup(row)).not.toContain(removableItemStyles.onBackground);
    expect(renderToStaticMarkup(
        <SurfaceContext.Provider value={{ background: 'background', dark: false }}>
            {row}
        </SurfaceContext.Provider>,
    )).toContain(removableItemStyles.onBackground);
});
