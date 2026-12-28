import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import LayoutDefaultsContext from '#contexts/layout-defaults';
import listLayoutStyles from '#next/base/ListLayout/styles.module.css';
import specs from '#utils/specs.module.css';

import ListView from '.';

function forbiddenCombinations() {
    return (
        <>
            <ListView layoutOptions={{ wrap: true, align: 'between' }} />
            <ListView
                layout="block"
                layoutOptions={{ align: 'center' }}
            />
            <ListView
                layout="grid"
                layoutOptions={{ numPreferredColumns: 3, minColumnSize: 'md' }}
            />
            <ListView
                layout="grid"
                layoutOptions={{ sidebar: { position: 'end' } }}
            />
            <ListView
                layout="block"
                // @ts-expect-error column options only apply to the grid layout
                layoutOptions={{ numPreferredColumns: 3 }}
            />
            <ListView
                layout="block"
                layoutOptions={{ withSeparators: true }}
            />
            <ListView
                layout="grid"
                layoutOptions={{ columnProportions: [2, 1] }}
            />
            {/* @ts-expect-error proportions only apply to the grid layout */}
            <ListView layoutOptions={{ columnProportions: [2, 1] }} />
            {/* @ts-expect-error separators only apply to the block layout */}
            <ListView layoutOptions={{ withSeparators: true }} />
            {/* @ts-expect-error wrapping only applies to the inline layout */}
            <ListView
                layout="grid"
                layoutOptions={{ wrap: true }}
            />
            <ListView
                layout="grid"
                layoutOptions={{ carousel: true, numPreferredColumns: 3, minColumnSize: 'md' }}
            />
            {/* @ts-expect-error a carousel only applies to the grid layout */}
            <ListView layoutOptions={{ carousel: true }} />
            <ListView
                layout="grid"
                // @ts-expect-error a carousel has no column proportions
                layoutOptions={{ carousel: true, columnProportions: [2, 1] }}
            />
            {/* @ts-expect-error a list has no surface; use a Card */}
            <ListView withPadding />
            {/* @ts-expect-error a list has no surface; use a Card */}
            <ListView backgroundColor="background" />
            <ListView
                layout="grid"
                // @ts-expect-error options are grouped in layoutOptions
                numPreferredColumns={2}
            />
        </>
    );
}

test('the forbidden combinations are compile errors', () => {
    expect(forbiddenCombinations).toBeTypeOf('function');
});

test('spacing comes from the layout-defaults context unless set', () => {
    const fromContext = renderToStaticMarkup(
        <LayoutDefaultsContext.Provider value={{ spacing: 'xl', spacingOffset: 0, textSizeOffset: 0 }}>
            <ListView layout="block">a</ListView>
        </LayoutDefaultsContext.Provider>,
    );
    expect(fromContext).toContain(specs.spacingXl);

    const fromProps = renderToStaticMarkup(
        <LayoutDefaultsContext.Provider value={{ spacing: 'xl', spacingOffset: 0, textSizeOffset: 0 }}>
            <ListView
                layout="block"
                spacing="sm"
            >
                a
            </ListView>
        </LayoutDefaultsContext.Provider>,
    );
    expect(fromProps).toContain(specs.spacingSm);
});

test('a block list draws lines between its items only when asked', () => {
    const lined = renderToStaticMarkup(
        <ListView
            layout="block"
            layoutOptions={{ withSeparators: true }}
        >
            <p>a</p>
            <p>b</p>
        </ListView>,
    );
    expect(lined).toContain(listLayoutStyles.withSeparators);
    const plain = renderToStaticMarkup(
        <ListView layout="block">
            <p>a</p>
            <p>b</p>
        </ListView>,
    );
    expect(plain).not.toContain(listLayoutStyles.withSeparators);
});

test('a grid can take columns of fixed proportions', () => {
    const html = renderToStaticMarkup(
        <ListView
            layout="grid"
            layoutOptions={{ columnProportions: [2, 1] }}
        >
            <p>a</p>
            <p>b</p>
        </ListView>,
    );
    expect(html).toContain(listLayoutStyles.gridContentWithProportions);
    expect(html).toContain('--column-proportions:minmax(0, 2fr) minmax(0, 1fr)');
});

test('a carousel grid scrolls in one row and names its scroll buttons', () => {
    const html = renderToStaticMarkup(
        <ListView
            layout="grid"
            layoutOptions={{ carousel: true }}
        >
            <p>a</p>
            <p>b</p>
        </ListView>,
    );
    expect(html).toContain(listLayoutStyles.withCarousel);
    expect(html).toContain(listLayoutStyles.gridContentWithCarousel);
    expect(html).toContain('data-previous-label="Previous"');
    expect(html).toContain('data-next-label="Next"');
    const grid = renderToStaticMarkup(<ListView layout="grid">a</ListView>);
    expect(grid).not.toContain(listLayoutStyles.gridContentWithCarousel);
    expect(grid).not.toContain('data-previous-label');
});

test('grid options reach the grid', () => {
    const html = renderToStaticMarkup(
        <ListView
            layout="grid"
            layoutOptions={{ sidebar: { size: 'sm' } }}
        >
            a
        </ListView>,
    );
    expect(html).toMatch(/^<div class="[^"]*"><div class="[^"]*">a<\/div><\/div>$/);
});
