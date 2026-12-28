import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import TextInput from '../TextInput';
import FilterBar from '.';

function noop() {}

test('filters applied by hand get Clear and Apply Filters, which wait for something to do', () => {
    const html = renderToStaticMarkup(
        <FilterBar
            onClear={noop}
            onApply={noop}
        >
            <TextInput
                name="q"
                label="Country"
                value={undefined}
                onChange={noop}
            />
        </FilterBar>,
    );
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>.*Clear Filters/);
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>.*Apply Filters/);
});

test('filters applied as they change show Clear Filters only when something is set', () => {
    const unset = renderToStaticMarkup(
        <FilterBar onClear={noop}>
            <TextInput
                name="q"
                label="Country"
                value={undefined}
                onChange={noop}
            />
        </FilterBar>,
    );
    expect(unset).not.toContain('Clear Filters');
    expect(unset).not.toContain('Apply Filters');
    const set = renderToStaticMarkup(
        <FilterBar
            onClear={noop}
            filtered
        >
            <TextInput
                name="q"
                label="Country"
                value="Nepal"
                onChange={noop}
            />
        </FilterBar>,
    );
    expect(set).toContain('Clear Filters');
});

test('the bar is a search landmark whose inputs show their labels as placeholders', () => {
    const html = renderToStaticMarkup(
        <FilterBar
            searchText="flood"
            onSearchTextChange={noop}
        >
            <TextInput
                name="q"
                label="Country"
                value={undefined}
                onChange={noop}
            />
        </FilterBar>,
    );
    expect(html).toMatch(/^<search/);
    expect(html).toContain('placeholder="Country"');
    expect(html).toContain('placeholder="Search"');
    expect(html).toContain('value="flood"');
});

test('selected filters are listed, each with its own remove button', () => {
    const html = renderToStaticMarkup(
        <FilterBar
            selectedFilters={[
                { key: 'country', label: 'Philippines', onRemove: noop },
                { key: 'type', label: 'Cyclone', onRemove: noop },
            ]}
        >
            <TextInput
                name="q"
                label="Country"
                value={undefined}
                onChange={noop}
            />
        </FilterBar>,
    );
    expect(html).toContain('Selected filters');
    expect(html).toContain('aria-label="Remove Philippines"');
    expect(html).toContain('aria-label="Remove Cyclone"');
});
