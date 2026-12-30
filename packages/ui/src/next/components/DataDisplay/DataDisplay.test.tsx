import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
    vi,
} from 'vitest';

import Popover from '#next/base/Popover';
import type { Props as PortalProps } from '#next/base/Portal';
import rawDisplayStyles from '#next/base/RawDisplay/styles.module.css';

import DataDisplayList from '../DataDisplayList';
import KeyFigure from '../KeyFigure';
import DataDisplay from '.';

import styles from './styles.module.css';

// NOTE: the server renderer has no portals (nor the Popover API), so the
// popup renders in place
vi.mock('#next/base/Portal', () => ({
    default: function PortalStandIn({ children }: PortalProps) {
        return children;
    },
}));

function forbiddenCombinations() {
    return (
        <>
            <DataDisplay
                label="People"
                valueType="number"
                value={3}
                format="compact"
            />
            <DataDisplay
                label="Start"
                valueType="date"
                value="2026-01-01"
                format="dd MMM yyyy"
            />
            <DataDisplay
                label="Note"
                value={<span>node</span>}
            />
            {/* @ts-expect-error number presets do not apply to text */}
            <DataDisplay
                label="Name"
                valueType="text"
                value="A"
                format="compact"
            />
            <DataDisplay
                label="Name"
                value="A"
                // @ts-expect-error strongLabel is now a variant
                strongLabel
            />
            <DataDisplay
                label="Name"
                value="A"
                // @ts-expect-error a DataDisplay has no dark surface
                surface="dark"
            />
            <DataDisplayList
                layout="block"
                // @ts-expect-error item arrangement belongs to the list
                layoutOptions={{ numPreferredColumns: 2 }}
            >
                x
            </DataDisplayList>
            <KeyFigure
                label="Date"
                valueType="date"
                // @ts-expect-error a key figure is a number
                value="2026-01-01"
            />
        </>
    );
}

test('the forbidden combinations are compile errors', () => {
    expect(forbiddenCombinations).toBeTypeOf('function');
});

test('on its own a DataDisplay is a description list with a strong label', () => {
    const html = renderToStaticMarkup(
        <DataDisplay
            label="People"
            valueType="number"
            value={1200}
        />,
    );
    expect(html).toMatch(/^<dl [^>]*><dt class="[^"]*strong[^"]*">/);
    expect(html).toContain('<dd');
    expect(html).toContain('value="1200"');
});

test('inside a list it becomes a dt/dd group and takes the list emphasis', () => {
    const html = renderToStaticMarkup(
        <DataDisplayList variant="strong-value">
            <DataDisplay
                label="People"
                valueType="number"
                value={3}
            />
        </DataDisplayList>,
    );
    expect(html).toMatch(/^<dl [^>]*><div [^>]*><dt/);
    expect(html).toMatch(new RegExp(`<dd class="[^"]*${styles.strong}`));
});

test('a fact in a popup stands on its own, outside the list around the trigger', () => {
    const html = renderToStaticMarkup(
        <DataDisplayList variant="strong-value">
            <DataDisplay
                label="Severity"
                value={(
                    <Popover parentRef={{ current: null }}>
                        <DataDisplay
                            label="Updated"
                            value="Today"
                            valueType="text"
                        />
                    </Popover>
                )}
            />
        </DataDisplayList>,
    );
    expect(html).toMatch(new RegExp(`<dl [^>]*><dt class="[^"]*${styles.strong}[^"]*"><span[^>]*>Updated`));
    expect(html).not.toMatch(new RegExp(`<dd class="[^"]*${styles.strong}[^"]*">(<[^>]*>)*Today`));
});

test('missing values show the empty value; block layout drops the colon', () => {
    const inline = renderToStaticMarkup(
        <DataDisplay
            label="Budget"
            valueType="number"
            value={undefined}
        />,
    );
    expect(inline).toContain('--');
    expect(inline).toContain(styles.withColon);
    const block = renderToStaticMarkup(
        <DataDisplay
            label="Budget"
            value="x"
            layout="block"
        />,
    );
    expect(block).not.toContain(styles.withColon);
});

test('info renders a named info trigger', () => {
    const html = renderToStaticMarkup(
        <DataDisplay
            label="Budget"
            value="x"
            info="Why"
        />,
    );
    expect(html).toContain('aria-label="More information"');
});

function forbiddenDiffCombinations() {
    return (
        <>
            <DataDisplay
                label="People"
                valueType="number"
                value={3}
                withDiffView
                prevValue={2}
            />
            <DataDisplay
                label="Start"
                valueType="date"
                value="2026-01-02"
                withDiffView={false}
                prevValue="2026-01-01"
            />
            {/* @ts-expect-error the previous value has the type of the value */}
            <DataDisplay
                label="People"
                valueType="number"
                value={3}
                withDiffView
                prevValue="2"
            />
            {/* @ts-expect-error the diff view always comes with the previous value */}
            <DataDisplay
                label="People"
                valueType="number"
                value={3}
                withDiffView
            />
            {/* @ts-expect-error a node value has no diff view */}
            <DataDisplay
                label="Note"
                value={<span>node</span>}
                withDiffView
                prevValue="x"
            />
        </>
    );
}

test('the forbidden diff combinations are compile errors', () => {
    expect(forbiddenDiffCombinations).toBeTypeOf('function');
});

test('a changed value is highlighted with the previous value under it', () => {
    const html = renderToStaticMarkup(
        <DataDisplay
            label="People"
            valueType="number"
            value={1200}
            withDiffView
            prevValue={900}
        />,
    );
    expect(html).toContain(rawDisplayStyles.highlightUpdate);
    expect(html).toMatch(new RegExp(`<dd class="[^"]*${styles.previousValue}[^"]*"><data [^>]*value="900"[^>]*>900</data></dd>`));
});

test('an added value has no previous value; a removed one keeps it', () => {
    const added = renderToStaticMarkup(
        <DataDisplay
            label="Name"
            valueType="text"
            value="Kathmandu"
            withDiffView
            prevValue={undefined}
        />,
    );
    expect(added).toContain(rawDisplayStyles.highlightAdd);
    expect(added).not.toContain(styles.previousValue);

    const removed = renderToStaticMarkup(
        <DataDisplay
            label="Name"
            valueType="text"
            value=""
            withDiffView
            prevValue="Kathmandu"
        />,
    );
    expect(removed).toContain(rawDisplayStyles.highlightRemove);
    expect(removed).toContain('>Kathmandu</span></dd>');
});

test('without the diff view, or without a change, nothing is highlighted', () => {
    const off = renderToStaticMarkup(
        <DataDisplay
            label="People"
            valueType="number"
            value={1}
            withDiffView={false}
            prevValue={2}
        />,
    );
    const same = renderToStaticMarkup(
        <DataDisplay
            label="People"
            valueType="number"
            value={1}
            withDiffView
            prevValue={1}
        />,
    );
    [off, same].forEach((html) => {
        expect(html).not.toContain(rawDisplayStyles.highlightUpdate);
        expect(html).not.toContain(styles.previousValue);
    });
});

test('the actions follow the value, before its description', () => {
    const html = renderToStaticMarkup(
        <DataDisplay
            label="Staff"
            value={12}
            valueType="number"
            actions={<button type="button">Breakdown</button>}
            description="2025"
        />,
    );
    expect(html).toMatch(new RegExp(`12</data></dd><dd class="${styles.actions}"><button[^>]*>Breakdown</button></dd><dd class="[^"]*${styles.description}[^"]*">2025`));
});
