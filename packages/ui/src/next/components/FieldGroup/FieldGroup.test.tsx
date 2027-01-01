import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import FieldGroup from '.';

import styles from './styles.module.css';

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

test('a full-width group with a heading shows it above the inputs', () => {
    const html = renderToStaticMarkup(
        <FieldGroup
            withFullWidth
            heading="Activities"
        >
            inputs
        </FieldGroup>,
    );
    expect(html).toContain('role="group"');
    expect(html).toContain(styles.header);
    expect(html.indexOf('Activities')).toBeLessThan(html.indexOf('inputs'));
});

test('a contrasting group is grey on the white surface around it', () => {
    const html = renderToStaticMarkup(
        <FieldGroup surface="contrast">inputs</FieldGroup>,
    );
    expect(html).toContain(styles.onBackground);
    expect(renderToStaticMarkup(<FieldGroup>inputs</FieldGroup>))
        .not.toContain(styles.onBackground);
});

test('a headed group is a group named by its heading', () => {
    const html = renderToStaticMarkup(<FieldGroup heading="Contact">inputs</FieldGroup>);
    expect(html).toContain('role="group"');
    expect(html).not.toContain(styles.emptyHeader);
    expect(html).toMatch(/aria-labelledby="([^"]+)"[\s\S]*id="\1"/);
});
