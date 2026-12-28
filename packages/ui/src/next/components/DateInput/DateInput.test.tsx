import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import DateInput from '.';

function noop() {}

test('an empty date input shows its placeholder, hidden from assistive technology', () => {
    const html = renderToStaticMarkup(
        <DateInput
            name="from"
            ariaLabel="Start date"
            value={undefined}
            onChange={noop}
            placeholder="Start date"
        />,
    );
    expect(html).toContain('aria-hidden="true">Start date</span>');
});

test('a date input with a value shows no placeholder', () => {
    const html = renderToStaticMarkup(
        <DateInput
            name="from"
            ariaLabel="Start date"
            value="2024-01-01"
            onChange={noop}
            placeholder="Start date"
        />,
    );
    expect(html).not.toContain('aria-hidden="true">Start date</span>');
});
