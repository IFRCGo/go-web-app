import { createRoot } from 'react-dom/client';
import {
    afterEach,
    describe,
    expect,
    test,
} from 'vitest';

import DrefSummaryText from './index';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = false;

let activeRoot: ReturnType<typeof createRoot> | undefined;
let activeHost: HTMLDivElement | undefined;

async function renderComponent(element: React.ReactElement) {
    activeHost = document.createElement('div');
    document.body.appendChild(activeHost);
    activeRoot = createRoot(activeHost);
    activeRoot.render(element);
    await new Promise((resolve) => {
        setTimeout(resolve, 0);
    });
    return activeHost;
}

afterEach(() => {
    activeRoot?.unmount();
    activeRoot = undefined;
    activeHost?.remove();
    activeHost = undefined;
});

describe('DrefSummaryText', () => {
    test('renders markdown headings as semantic headings without raw hash markers', async () => {
        const summary = [
            '### Humanitarian Summary: DREF Operation MDRAR026 - Flood Response in Argentina',
            '#### Situational Overview',
            '',
            'Heavy rainfall triggered **severe flooding** across coastal districts.',
        ].join('\n');

        const host = await renderComponent(
            <DrefSummaryText
                value={summary}
                baseHeadingLevel={4}
            />,
        );

        const h4 = host.querySelector('h4');
        const h5 = host.querySelector('h5');
        const strong = host.querySelector('strong');

        expect(h4?.textContent).toBe(
            'Humanitarian Summary: DREF Operation MDRAR026 - Flood Response in Argentina',
        );
        expect(h5?.textContent).toBe('Situational Overview');
        expect(strong?.textContent).toBe('severe flooding');
        expect(host.textContent).not.toContain('###');
        expect(host.textContent).not.toContain('####');
        expect(host.textContent).not.toContain('**');
    });

    test('caps card subheadings at h6 when baseHeadingLevel is 6', async () => {
        const host = await renderComponent(
            <DrefSummaryText
                value={'### Key Challenges\n\n- Road access disrupted\n- Power outages'}
                baseHeadingLevel={6}
            />,
        );

        expect(host.querySelector('h3')).toBeNull();
        expect(host.querySelector('h6')?.textContent).toBe('Key Challenges');
        const items = Array.from(host.querySelectorAll('ul > li')).map((li) => li.textContent);
        expect(items).toEqual(['Road access disrupted', 'Power outages']);
    });

    test('preserves plain multi-paragraph summaries without alteration', async () => {
        const host = await renderComponent(
            <DrefSummaryText
                value={'First paragraph.\n\nSecond paragraph.'}
            />,
        );

        const paragraphs = Array.from(host.querySelectorAll('p')).map((p) => p.textContent);
        expect(paragraphs).toEqual(['First paragraph.', 'Second paragraph.']);
    });

    test('never injects raw HTML or javascript links', async () => {
        const host = await renderComponent(
            <DrefSummaryText
                value="<script>window.__xss=1</script> [click](javascript:alert(1))"
            />,
        );

        expect(host.querySelector('script')).toBeNull();
        expect(host.querySelector('a')).toBeNull();
        expect(host.textContent).toContain('<script>window.__xss=1</script>');
    });

    test('renders nothing when value is empty', async () => {
        const host = await renderComponent(<DrefSummaryText value="   " />);
        expect(host.innerHTML).toBe('');
    });

    test('renders loose ordered lists without resetting numbering and avoids nested anchors', async () => {
        const input = [
            '1. First item with [report](https://en.wikipedia.org/wiki/Flood_(Argentina)).',
            '',
            '2. Second item with [outer [inner](https://a.example)](https://b.example).',
        ].join('\n');

        const host = await renderComponent(<DrefSummaryText value={input} />);
        const lists = host.querySelectorAll('ol');
        expect(lists).toHaveLength(1);
        expect(lists[0]?.querySelectorAll('li')).toHaveLength(2);
        expect(lists[0]?.getAttribute('start')).toBeNull();

        const links = Array.from(host.querySelectorAll('a'));
        expect(links).toHaveLength(2);
        expect(links[0]?.getAttribute('href')).toBe('https://en.wikipedia.org/wiki/Flood_(Argentina)');
        expect(links[1]?.getAttribute('href')).toBe('https://b.example');
        expect(host.querySelector('a a')).toBeNull();

        const offsetHost = await renderComponent(<DrefSummaryText value={'5. Fifth\n6. Sixth'} />);
        expect(offsetHost.querySelector('ol')?.getAttribute('start')).toBe('5');
    });
});
