import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import TextLayout from '.';

import styles from './styles.module.css';

function forbiddenCombinations() {
    return (
        <>
            <TextLayout textDecoration="underline-dotted">Early action protocol</TextLayout>
            {/* @ts-expect-error decorations come from a closed set */}
            <TextLayout textDecoration="line-through">Early action protocol</TextLayout>
        </>
    );
}

test('the forbidden combinations are compile errors', () => {
    expect(forbiddenCombinations).toBeTypeOf('function');
});

test('a glossary term gets the dotted underline', () => {
    const html = renderToStaticMarkup(
        <TextLayout textDecoration="underline-dotted">Early action protocol</TextLayout>,
    );
    expect(html).toContain(styles.textDecorationUnderlineDotted);
    expect(renderToStaticMarkup(<TextLayout>Plain</TextLayout>))
        .not.toContain(styles.textDecorationUnderlineDotted);
});
