import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import ListLayout from '.';

import styles from './styles.module.css';

// NOTE: compile-time checks; each @ts-expect-error fails the typecheck if the
// combination ever becomes accepted
function forbiddenCombinations() {
    return (
        <>
            <ListLayout
                layout="grid"
                numPreferredColumns={3}
                minColumnSize="lg"
            />
            <ListLayout
                layout="grid"
                sidebar={{ position: 'start', size: 'sm' }}
            />
            <ListLayout
                layout="inline"
                wrap
                align="between"
                alignItems="start"
            />
            <ListLayout
                layout="block"
                align="center"
            />
            <ListLayout
                layout="grid"
                columnProportions={[2, 1]}
                alignItems="center"
            />
            <ListLayout
                layout="block"
                // @ts-expect-error grid columns only apply to the grid layout
                numPreferredColumns={3}
            />
            {/* @ts-expect-error wrapping only applies to the inline layout */}
            <ListLayout
                layout="grid"
                wrap
            />
            {/* @ts-expect-error a sidebar grid has no preferred column count */}
            <ListLayout
                layout="grid"
                sidebar={{}}
                numPreferredColumns={2}
            />
            <ListLayout
                layout="grid"
                // @ts-expect-error column sizes are tokens, not CSS lengths
                minColumnSize="20rem"
            />
            {/* @ts-expect-error space-between is not a block alignment */}
            <ListLayout
                layout="block"
                align="between"
            />
        </>
    );
}

test('the forbidden combinations are compile errors', () => {
    expect(forbiddenCombinations).toBeTypeOf('function');
});

test('a sidebar can match the height of the main item', () => {
    const matched = renderToStaticMarkup(
        <ListLayout
            layout="grid"
            sidebar={{ position: 'end', withMatchedHeight: true }}
        >
            <div>map</div>
            <div>panel</div>
        </ListLayout>,
    );
    expect(matched).toContain(styles.sidebarWithMatchedHeight);
    const plain = renderToStaticMarkup(
        <ListLayout
            layout="grid"
            sidebar={{ position: 'end' }}
        >
            <div>map</div>
            <div>panel</div>
        </ListLayout>,
    );
    expect(plain).not.toContain(styles.sidebarWithMatchedHeight);
});

test('grid layout renders its items in a grid content element', () => {
    const html = renderToStaticMarkup(
        <ListLayout layout="grid"><span>a</span></ListLayout>,
    );
    expect(html).toMatch(/^<div class="[^"]*"><div class="[^"]*"><span>a<\/span><\/div><\/div>$/);
});

test('a grid can centre the items of a row', () => {
    const stretched = renderToStaticMarkup(<ListLayout layout="grid" />);
    const centered = renderToStaticMarkup(
        <ListLayout
            layout="grid"
            alignItems="center"
        />,
    );
    expect(centered).not.toBe(stretched);
});

test('proportional columns stack only when given a minimum width', () => {
    const stackable = renderToStaticMarkup(
        <ListLayout
            layout="grid"
            columnProportions={[2, 3]}
            minColumnSize="md"
        >
            <i />
            <i />
        </ListLayout>,
    );
    expect(stackable).toContain(styles.gridContentWithStackableProportions);
    expect(stackable).toContain('--column-proportion-2:3');
    // NOTE: the smaller share reaches the minimum at five halves of it
    expect(stackable).toContain('var(--go-ui-width-column-md) * 2.5');

    const fixed = renderToStaticMarkup(
        <ListLayout
            layout="grid"
            columnProportions={[3, 1]}
        >
            <i />
        </ListLayout>,
    );
    expect(fixed).toContain(styles.gridContentWithProportions);
    expect(fixed).not.toContain(styles.gridContentWithStackableProportions);
});

test('block and inline layouts render items directly', () => {
    const html = renderToStaticMarkup(
        <ListLayout layout="block"><span>a</span></ListLayout>,
    );
    expect(html).toMatch(/^<div class="[^"]*"><span>a<\/span><\/div>$/);
});
