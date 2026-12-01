import { useContext } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import FormStateContext from '#contexts/form-state';

import Page from '../Page';
import Section from '../Section';
import TabPage from '.';

import headingStyles from '../Heading/styles.module.css';

function FormStateProbe() {
    const { disabled, readOnly } = useContext(FormStateContext);
    return <i data-state={`${disabled}-${readOnly}`} />;
}

const backLink = { href: '/surge/catalogue/health', label: 'Health' };

function forbiddenCombinations() {
    return (
        <>
            <TabPage heading="Infection Prevention" backLink={backLink} description="d" actions="a" />
            <TabPage actions="a" />
            {/* @ts-expect-error a back link belongs to the tab's own title */}
            <TabPage backLink={backLink} />
            {/* @ts-expect-error a description belongs to the tab's own title */}
            <TabPage description="d" />
            {/* @ts-expect-error the level follows from nesting (decision 11) */}
            <TabPage heading="Infection Prevention" headingLevel={2} />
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
    // NOTE: the only section is the inner Section
    expect(html.match(/<section /g)).toHaveLength(1);
    expect(html).toMatch(/<h2[^>]*>Catalogue<\/h2>/);
    expect(renderToStaticMarkup(<TabPage>c</TabPage>)).toMatch(/^<div /);
});

test('the back link comes before the heading, the description after it', () => {
    const html = renderToStaticMarkup(
        <TabPage heading="Infection Prevention" backLink={backLink} description="About IPC">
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
        <TabPage heading="Infection Prevention" actions={<button type="button">Export</button>}>c</TabPage>,
    )).toContain('Export');
    expect(renderToStaticMarkup(
        <TabPage actions={<button type="button">Export</button>}>c</TabPage>,
    )).toContain('Export');
});

test('async states replace the content and keep the heading', () => {
    const html = renderToStaticMarkup(
        <TabPage heading="Infection Prevention" pending empty>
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
