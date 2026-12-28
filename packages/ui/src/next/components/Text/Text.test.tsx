import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import textLayoutStyles from '#next/base/TextLayout/styles.module.css';
import descriptionStyles from '#next/components/Description/styles.module.css';
import specs from '#utils/specs.module.css';

import Description from '../Description';
import Text from '.';

function forbiddenCombinations() {
    return (
        <>
            <Text
                variant="brand"
                status="negative"
                textSize="sm"
            >
                t
            </Text>
            {/* @ts-expect-error colours are set by variant or status */}
            <Text textColor="light">t</Text>
            {/* @ts-expect-error withLightText is now a variant */}
            <Description withLightText>t</Description>
        </>
    );
}

test('the forbidden combinations are compile errors', () => {
    expect(forbiddenCombinations).toBeTypeOf('function');
});

test('variants map onto colour and weight specs', () => {
    expect(renderToStaticMarkup(<Text variant="light">t</Text>)).toContain(specs.textColorLight);
    const brand = renderToStaticMarkup(<Text variant="brand">t</Text>);
    expect(brand).toContain(specs.textColorBrand);
    expect(brand).toContain(specs.fontWeightMedium);
});

test('status replaces the colour but keeps the weight', () => {
    const html = renderToStaticMarkup(
        <Text
            variant="strong"
            status="negative"
        >
            t
        </Text>,
    );
    expect(html).toContain(specs.textColorNegative);
    expect(html).toContain(specs.fontWeightSemibold);
});

test('Description can stop after a number of lines, with its full text on hover', () => {
    const html = renderToStaticMarkup(<Description maxLines={2}>A long description</Description>);
    expect(html).toContain(textLayoutStyles.lineClampTwo);
    expect(html).toContain('title="A long description"');
});

test('Description can keep the line breaks of plain text', () => {
    expect(renderToStaticMarkup(<Description withLineBreaks>{'a\n\nb'}</Description>))
        .toContain(descriptionStyles.withLineBreaks);
    expect(renderToStaticMarkup(<Description>a</Description>))
        .not.toContain(descriptionStyles.withLineBreaks);
});

test('Description renders a block and nothing when empty', () => {
    expect(renderToStaticMarkup(<Description>d</Description>)).toMatch(/^<div /);
    expect(renderToStaticMarkup(<Description />)).toBe('');
});

test('an ellipsized text stays on one line and shows its text on hover', () => {
    const html = renderToStaticMarkup(<Text withEllipsis>Central African Republic</Text>);
    expect(html).toContain(textLayoutStyles.ellipsized);
    expect(html).toContain('title="Central African Republic"');
});
