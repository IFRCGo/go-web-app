import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import KeyFigureCard from '.';

test('a pending card keeps its label and holds the value with a busy spinner', () => {
    const html = renderToStaticMarkup(
        <KeyFigureCard
            value={1240}
            label="Active operations"
            pending
        />,
    );
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('Active operations');
    expect(html).not.toContain('1,240');
});

test('a loaded card shows its value and is not busy', () => {
    const html = renderToStaticMarkup(
        <KeyFigureCard
            value={1240}
            label="Active operations"
        />,
    );
    expect(html).not.toContain('aria-busy');
    expect(html).toContain('1,240');
});
