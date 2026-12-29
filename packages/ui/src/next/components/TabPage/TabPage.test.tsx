import { useContext } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
    vi,
} from 'vitest';

import FormStateContext from '#contexts/form-state';
import type { Props as PortalProps } from '#next/base/Portal';

import Page from '../Page';
import TabActionsContext from '../Page/tabActions';
import Section from '../Section';
import TabPage from '.';

import headingStyles from '../Heading/styles.module.css';
import pageStyles from '../Page/styles.module.css';
import styles from './styles.module.css';

// NOTE: the server renderer has no portals, so a stand-in renders the portal
// in place and names its container
vi.mock('#next/base/Portal', () => ({
    default: function PortalStandIn({ container, children }: PortalProps) {
        return <div data-portal-into={(container as Element).id}>{children}</div>;
    },
}));

test('a page header without key figures or header tabs keeps the gap they would leave', () => {
    const plain = renderToStaticMarkup(
        <Page
            heading="Risk Watch"
            description="About risks"
        >
            c
        </Page>,
    );
    expect(plain).toContain(pageStyles.withoutInfo);
    const withInfo = renderToStaticMarkup(
        <Page
            heading="Region"
            info={<p>Figures</p>}
        >
            c
        </Page>,
    );
    expect(withInfo).not.toContain(pageStyles.withoutInfo);
    const withTabs = renderToStaticMarkup(
        <Page
            heading="Form"
            headerTabs={<p>Steps</p>}
        >
            c
        </Page>,
    );
    expect(withTabs).not.toContain(pageStyles.withoutInfo);
});

test('a page intro sits above its navigation tabs', () => {
    const html = renderToStaticMarkup(
        <Page
            heading="Preparedness"
            intro={<p>The PER approach</p>}
            navigation={<nav>Tabs</nav>}
        >
            c
        </Page>,
    );
    expect(html.indexOf('The PER approach')).toBeLessThan(html.indexOf('Tabs'));
});

function FormStateProbe() {
    const { disabled, readOnly } = useContext(FormStateContext);
    return <i data-state={`${disabled}-${readOnly}`} />;
}

const backLink = { href: '/surge/catalogue/health', label: 'Health' };

const tabActionsElement = { id: 'tab-actions' } as unknown as HTMLElement;
const exportButton = <button type="button">Export</button>;

function forbiddenCombinations() {
    return (
        <>
            <TabPage
                heading="Infection Prevention"
                backLink={backLink}
                description="d"
                actions="a"
            />
            <TabPage actions="a" />
            <TabPage
                navigation={<nav>Tabs</nav>}
                actions="a"
            />
            {/* @ts-expect-error a back link belongs to the tab's own title */}
            <TabPage backLink={backLink} />
            {/* @ts-expect-error a description belongs to the tab's own title */}
            <TabPage description="d" />
            {/* @ts-expect-error navigation belongs to a tab without its own title */}
            <TabPage
                heading="Infection Prevention"
                navigation={<nav>Tabs</nav>}
            />
            <TabPage
                heading="Infection Prevention"
                // @ts-expect-error the level follows from nesting
                headingLevel={2}
            />
        </>
    );
}

test('the forbidden combinations are compile errors', () => {
    expect(forbiddenCombinations).toBeTypeOf('function');
});

test('with a heading, it is a section named by a display heading one level below the page', () => {
    const html = renderToStaticMarkup(
        <Page heading="Surge">
            <TabPage heading="Infection Prevention">
                <Section heading="Capacity">c</Section>
            </TabPage>
        </Page>,
    );
    const id = html.match(/<section [^>]*aria-labelledby="([^"]+)"/)?.[1];
    const headingTag = html.match(/<h2[^>]*>/)?.[0] ?? '';
    expect(id).toBeDefined();
    expect(headingTag).toContain(`id="${id}"`);
    expect(headingTag).toContain(headingStyles.display);
    expect(html).toContain('>Infection Prevention</h2>');
    expect(html).toMatch(/<h3[^>]*>Capacity<\/h3>/);
});

test('without a heading, it adds no heading and keeps the current level', () => {
    const html = renderToStaticMarkup(
        <Page heading="Surge">
            <TabPage>
                <Section heading="Catalogue">c</Section>
            </TabPage>
        </Page>,
    );
    // NOTE: the only named section is the inner Section
    expect(html.match(/<section aria-labelledby=/g)).toHaveLength(1);
    expect(html).toMatch(/<h2[^>]*>Catalogue<\/h2>/);
    expect(renderToStaticMarkup(<TabPage>c</TabPage>)).not.toContain('aria-labelledby');
});

test('the back link comes before the heading, the description after it', () => {
    const html = renderToStaticMarkup(
        <TabPage
            heading="Infection Prevention"
            backLink={backLink}
            description="About IPC"
        >
            c
        </TabPage>,
    );
    const linkIndex = html.indexOf(`href="${backLink.href}"`);
    expect(linkIndex).toBeGreaterThan(-1);
    expect(linkIndex).toBeLessThan(html.indexOf('<h2'));
    expect(html.indexOf('</h2>')).toBeLessThan(html.indexOf('About IPC'));
});

test('actions show with or without a heading', () => {
    expect(renderToStaticMarkup(
        <TabPage
            heading="Infection Prevention"
            actions={<button type="button">Export</button>}
        >
            c
        </TabPage>,
    )).toContain('Export');
    expect(renderToStaticMarkup(
        <TabPage actions={<button type="button">Export</button>}>c</TabPage>,
    )).toContain('Export');
});

test('without a heading and without a tab row, actions sit on a row above the content', () => {
    const html = renderToStaticMarkup(
        <TabPage actions={exportButton}><p>content</p></TabPage>,
    );
    expect(html).not.toContain('data-portal-into');
    expect(html.indexOf('Export')).toBeGreaterThan(-1);
    expect(html.indexOf('Export')).toBeLessThan(html.indexOf('<p>content</p>'));
});

test('a page with navigation keeps an empty actions area on the row under it', () => {
    const area = `<div class="${pageStyles.tabActions}"></div>`;
    const html = renderToStaticMarkup(
        <Page
            heading="Account"
            navigation={<nav>Tabs</nav>}
        >
            c
        </Page>,
    );
    expect(html).toContain(area);
    expect(html.indexOf('Tabs</nav>')).toBeLessThan(html.indexOf(pageStyles.tabInfo));
    expect(html.indexOf(pageStyles.tabInfo)).toBeLessThan(html.indexOf(area));
    expect(renderToStaticMarkup(<Page heading="Account">c</Page>))
        .not.toContain(pageStyles.tabActions);
});

test('a page shows when it was last updated under its navigation, before the tab actions', () => {
    const area = `<div class="${pageStyles.tabActions}"></div>`;
    const html = renderToStaticMarkup(
        <Page
            heading="Floods"
            navigation={<nav>Tabs</nav>}
            lastUpdated="2025-05-21"
        >
            c
        </Page>,
    );
    expect(html.indexOf('Tabs</nav>')).toBeLessThan(html.indexOf('Last updated'));
    expect(html.indexOf('Last updated')).toBeLessThan(html.indexOf(area));
    expect(renderToStaticMarkup(
        <Page
            heading="Floods"
            lastUpdated="2025-05-21"
        >
            c
        </Page>,
    ))
        .toContain('Last updated');
});

test('without a heading, actions go to the tab row instead of a row above the content', () => {
    const html = renderToStaticMarkup(
        <TabActionsContext.Provider value={tabActionsElement}>
            <TabPage actions={exportButton}><p>content</p></TabPage>
        </TabActionsContext.Provider>,
    );
    expect(html).toMatch(/^<div data-portal-into="tab-actions">.*Export.*<\/div><section /);
    expect(html.match(/Export/g)).toHaveLength(1);
});

test('with a heading, actions stay on the heading row even with a tab row', () => {
    const html = renderToStaticMarkup(
        <TabActionsContext.Provider value={tabActionsElement}>
            <TabPage
                heading="Infection Prevention"
                actions={exportButton}
            >
                c
            </TabPage>
        </TabActionsContext.Provider>,
    );
    expect(html).not.toContain('data-portal-into');
    expect(html.indexOf('</h2>')).toBeLessThan(html.indexOf('Export'));
});

test('with navigation, the actions of the tab and its sub-tab end its own row', () => {
    const area = `<div class="${styles.subTabActions}"></div>`;
    const html = renderToStaticMarkup(
        <TabActionsContext.Provider value={tabActionsElement}>
            <TabPage
                navigation={<nav>Tabs</nav>}
                actions={exportButton}
            >
                <TabPage actions={<button type="button">Help</button>}>
                    <p>content</p>
                </TabPage>
            </TabPage>
        </TabActionsContext.Provider>,
    );
    // NOTE: neither goes past the navigation to the page's tab row
    expect(html).not.toContain('data-portal-into');
    expect(html.indexOf('Tabs</nav>')).toBeLessThan(html.indexOf('Export'));
    expect(html.indexOf('Export')).toBeLessThan(html.indexOf(area));
    expect(html.indexOf(area)).toBeLessThan(html.indexOf('<p>content</p>'));
});

test('a tab without actions puts nothing in the tab row', () => {
    const html = renderToStaticMarkup(
        <TabActionsContext.Provider value={tabActionsElement}>
            <TabPage>c</TabPage>
        </TabActionsContext.Provider>,
    );
    expect(html).not.toContain('data-portal-into');
});

test('async states replace the content and keep the heading', () => {
    const html = renderToStaticMarkup(
        <TabPage
            heading="Infection Prevention"
            pending
            empty
        >
            <p>content</p>
        </TabPage>,
    );
    expect(html).toContain('Infection Prevention');
    expect(html).toContain('Fetching data...');
    expect(html).not.toContain('<p>content</p>');
});

test('read-only and disabled reach the inputs of the tab', () => {
    expect(renderToStaticMarkup(<TabPage readOnly><FormStateProbe /></TabPage>))
        .toContain('data-state="false-true"');
    expect(renderToStaticMarkup(
        <Page disabled>
            <TabPage disabled={false}><FormStateProbe /></TabPage>
        </Page>,
    )).toContain('data-state="false-false"');
});
