import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import MessageLayout from '.';

import styles from './styles.module.css';

test('an inline message is one row without the block layout class', () => {
    const html = renderToStaticMarkup(
        <MessageLayout
            title="Loading"
            layout="inline"
            pending
        />,
    );
    expect(html).toContain(styles.inlineLayout);
});

test('messages are blocks by default', () => {
    const html = renderToStaticMarkup(<MessageLayout title="Empty" />);
    expect(html).not.toContain(styles.inlineLayout);
});
