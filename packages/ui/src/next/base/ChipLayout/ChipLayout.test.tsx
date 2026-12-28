import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import SurfaceContext from '#contexts/surface';
import specs from '#utils/specs.module.css';

import ChipLayout from '.';

import styles from './styles.module.css';

test('the text size and padding default to md and move by their offsets', () => {
    const regular = renderToStaticMarkup(<ChipLayout label="Flood" />);
    expect(regular).toContain(specs.textSizeMd);
    expect(regular).toContain(specs.spacing4Xs);
    expect(regular).toContain(specs.spacingPaddingBlockPlain);

    const compact = renderToStaticMarkup(
        <ChipLayout
            label="Flood"
            textSizeOffset={-1}
            spacingOffset={-2}
        />,
    );
    expect(compact).toContain(specs.textSizeSm);
    expect(compact).toContain(specs.spacingNone);
});

test('the inline padding shrinks with the spacing offset', () => {
    expect(renderToStaticMarkup(<ChipLayout label="Flood" />))
        .toContain('--padding-inline:var(--go-ui-spacing-sm)');
    expect(renderToStaticMarkup(
        <ChipLayout
            label="Flood"
            spacingOffset={-2}
        />,
    ))
        .toContain('--padding-inline:var(--go-ui-spacing-2xs)');
});

test('a chip on a gray surface is marked so its soft fill stays visible', () => {
    expect(renderToStaticMarkup(
        <ChipLayout
            label="Flood"
            fill="soft"
        />,
    ))
        .not.toContain(styles.onBackground);

    const onGray = renderToStaticMarkup(
        <SurfaceContext.Provider value={{ background: 'background', dark: false }}>
            <ChipLayout
                label="Flood"
                fill="soft"
            />
        </SurfaceContext.Provider>,
    );
    expect(onGray).toContain(styles.onBackground);
});
