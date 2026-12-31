import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import DropdownLayout from '.';

import buttonLayoutStyles from '../ButtonLayout/styles.module.css';
import styles from './styles.module.css';

test('fills its row, trigger and look alike, only with withFullWidth', () => {
    const fullWidth = renderToStaticMarkup(
        <DropdownLayout
            label="Open"
            withFullWidth
        >
            Content
        </DropdownLayout>,
    );
    expect(fullWidth).toContain(styles.withFullWidth);
    expect(fullWidth).toContain(buttonLayoutStyles.withFullWidth);

    const fitted = renderToStaticMarkup(
        <DropdownLayout label="Open">Content</DropdownLayout>,
    );
    expect(fitted).not.toContain(styles.withFullWidth);
    expect(fitted).not.toContain(buttonLayoutStyles.withFullWidth);
});
