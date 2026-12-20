import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import chipStyles from '#next/base/ChipLayout/styles.module.css';
import specs from '#utils/specs.module.css';

import Tag from '.';

function forbiddenCombinations() {
    return (
        <>
            <Tag
                label="Active"
                status="positive"
                variant="primary"
            />
            <Tag
                label="Active"
                // @ts-expect-error tones belong to the building block
                tone="neutral"
            />
        </>
    );
}

test('the forbidden combinations are compile errors', () => {
    expect(forbiddenCombinations).toBeTypeOf('function');
});

test('status sets the tone and the variant sets the fill', () => {
    const html = renderToStaticMarkup(
        <Tag
            label="Late"
            status="warning"
            variant="secondary"
        />,
    );
    expect(html).toContain(chipStyles.toneWarning);
    expect(html).toContain(chipStyles.withBorder);
});

test('a tag is a compact chip, about as tall as the small text beside it', () => {
    const html = renderToStaticMarkup(<Tag label="Emergency Appeal" />);
    expect(html).toContain(specs.textSizeSm);
    expect(html).toContain(specs.spacingNone);
});
