import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import ListItem from '.';

test('a list item ends its last row with a toggle for its details, which start hidden', () => {
    const html = renderToStaticMarkup(
        <ListItem
            heading="Swiss Red Cross"
            actions={<span>Ongoing</span>}
            footer="2022-03-01 - 2024-08-31"
            details={<p>activities</p>}
        >
            <p>provinces</p>
        </ListItem>,
    );
    const detailsId = html.match(/aria-controls="([^"]+)"/)?.[1];
    expect(html).toContain('aria-expanded="false"');
    expect(html).toMatch(new RegExp(`id="${detailsId}"[^>]*hidden=""`));
    expect(html.indexOf('provinces')).toBeLessThan(html.indexOf('2022-03-01'));
    expect(html.indexOf('2022-03-01')).toBeLessThan(html.indexOf('More'));
});

test('a list item without details has no toggle', () => {
    const html = renderToStaticMarkup(
        <ListItem
            heading="Swiss Red Cross"
            footer="2022-03-01"
        >
            c
        </ListItem>,
    );
    expect(html).not.toContain('aria-expanded');
    expect(html).not.toContain('More');
});
