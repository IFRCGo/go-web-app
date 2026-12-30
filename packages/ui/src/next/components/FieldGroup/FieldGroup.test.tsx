import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import FieldGroup from '.';

import styles from './styles.module.css';

function forbiddenCombinations() {
    return (
        <>
            <FieldGroup withFullWidth>inputs</FieldGroup>
            <FieldGroup heading="Contact">inputs</FieldGroup>
            {/* @ts-expect-error a full-width group has no heading column */}
            <FieldGroup
                withFullWidth
                heading="Contact"
            >
                inputs
            </FieldGroup>
            {/* @ts-expect-error a full-width group has no heading column */}
            <FieldGroup
                withFullWidth
                description="How to reach you"
            >
                inputs
            </FieldGroup>
            {/* @ts-expect-error a full-width group has no heading column */}
            <FieldGroup
                withFullWidth
                info="Shared with partners"
            >
                inputs
            </FieldGroup>
            {/* @ts-expect-error a full-width group has no heading column */}
            <FieldGroup
                withFullWidth
                actions="Add"
            >
                inputs
            </FieldGroup>
            {/* @ts-expect-error a full-width group has no heading column */}
            <FieldGroup
                withFullWidth
                required
            >
                inputs
            </FieldGroup>
        </>
    );
}

test('the forbidden combinations are compile errors', () => {
    expect(forbiddenCombinations).toBeTypeOf('function');
});

test('a group without a heading keeps an empty heading column', () => {
    const html = renderToStaticMarkup(<FieldGroup>inputs</FieldGroup>);
    expect(html).toContain(styles.emptyHeader);
    expect(html).not.toContain('role="group"');
});

test('a full-width group has no heading column', () => {
    const html = renderToStaticMarkup(<FieldGroup withFullWidth>inputs</FieldGroup>);
    expect(html).not.toContain(styles.header);
    expect(html).toContain('inputs');
});

test('a headed group is a group named by its heading', () => {
    const html = renderToStaticMarkup(<FieldGroup heading="Contact">inputs</FieldGroup>);
    expect(html).toContain('role="group"');
    expect(html).not.toContain(styles.emptyHeader);
    expect(html).toMatch(/aria-labelledby="([^"]+)"[\s\S]*id="\1"/);
});
