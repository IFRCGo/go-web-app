import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import DrillDownList from '../DrillDownList';
import DrillDownItem from '.';

import styles from './styles.module.css';

function noop() {}

test('in the list, an item opens from anywhere on it and shows its summary', () => {
    const html = renderToStaticMarkup(
        <DrillDownList>
            <DrillDownItem
                name="health"
                heading="Health"
                summary={<span>35</span>}
                onOpen={noop}
                onBack={noop}
            >
                <p>projects</p>
            </DrillDownItem>
        </DrillDownList>,
    );
    expect(html).toContain('aria-label="Show details"');
    expect(html).toContain(styles.headingWithSummary);
    expect(html).toContain('<span>35</span>');
    expect(html).not.toContain('Back to the list');
    expect(html).not.toContain('<p>projects</p>');
});

test('open, an item shows its heading with a way back, then its details', () => {
    const html = renderToStaticMarkup(
        <DrillDownItem
            name="health"
            heading="Health"
            description="6 from 35 activities are completed"
            open
            onOpen={noop}
            onBack={noop}
        >
            <p>projects</p>
        </DrillDownItem>,
    );
    expect(html).toContain('aria-label="Back to the list"');
    expect(html).not.toContain('Show details');
    expect(html.indexOf('Health')).toBeLessThan(html.indexOf('6 from 35'));
    expect(html.indexOf('6 from 35')).toBeLessThan(html.indexOf('<p>projects</p>'));
    expect(html).not.toContain(styles.drillDownItem);
});

test('in the list, a short qualifier follows the heading and keeps out of the open item', () => {
    const listed = renderToStaticMarkup(
        <DrillDownItem
            name={1}
            heading="Russia"
            headingSuffix="Earthquake"
            onOpen={noop}
            onBack={noop}
        />,
    );
    expect(listed).toContain(styles.headingWithSuffix);
    expect(listed.indexOf('Russia')).toBeLessThan(listed.indexOf('Earthquake'));
    const open = renderToStaticMarkup(
        <DrillDownItem
            name={1}
            heading="Russia"
            headingSuffix="Earthquake"
            open
            onOpen={noop}
            onBack={noop}
        />,
    );
    expect(open).not.toContain('Earthquake');
});
