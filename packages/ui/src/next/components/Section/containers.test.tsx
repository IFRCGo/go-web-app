import { useContext } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import FormStateContext from '#contexts/form-state';
import containerStyles from '#next/base/ContainerLayout/styles.module.css';
import inputContainerStyles from '#next/base/InputContainer/styles.module.css';
import messageLayoutStyles from '#next/base/MessageLayout/styles.module.css';
import expandableSectionStyles from '#next/components/ExpandableSection/styles.module.css';
import headingStyles from '#next/components/Heading/styles.module.css';

import Card from '../Card';
import ExpandableSection from '../ExpandableSection';
import FieldGroup from '../FieldGroup';
import FilterBar from '../FilterBar';
import FormSection from '../FormSection';
import Page from '../Page';
import TextInput from '../TextInput';
import Section from '.';

function noop() {}

function FormStateProbe() {
    const { disabled, readOnly, inputVariant } = useContext(FormStateContext);
    return <i data-state={`${disabled}-${readOnly}-${inputVariant}`} />;
}

const listState = {
    page: 1,
    setPage: noop,
    limit: 10,
    filtered: true,
    resetFilter: noop,
};

function forbiddenCombinations() {
    return (
        <>
            <Section
                heading="Reports"
                list={{ state: listState, response: undefined, pending: false }}
            />
            {/* @ts-expect-error a paged list sets the section's states itself */}
            <Section
                heading="Reports"
                list={{ state: listState, response: undefined, pending: false }}
                pending
            />
            {/* @ts-expect-error a paged list shows its own pagination */}
            <Section
                heading="Reports"
                list={{ state: listState, response: undefined, pending: false }}
                footerActions="x"
            />
            <Section
                heading="Operations"
                layout="grid"
                layoutOptions={{ numPreferredColumns: 3 }}
            />
            <Section
                heading="Operations"
                // @ts-expect-error column options only apply to the grid layout
                layoutOptions={{ numPreferredColumns: 3 }}
            />
            <Section
                heading="Operations"
                // @ts-expect-error the level follows from nesting
                headingLevel={3}
            />
            <Card
                heading="Resource"
                // @ts-expect-error headerActions is now actions
                headerActions={null}
            />
            <Card
                heading="Resource"
                // @ts-expect-error a card stays white
                surface="dark"
            />
            {/* @ts-expect-error title is now heading */}
            <FieldGroup title="Contacts" />
            <FieldGroup
                heading="Contacts"
                // @ts-expect-error one prop shows the asterisk
                withAsteriskOnTitle
            />
            {/* @ts-expect-error an expandable section needs a summary */}
            <ExpandableSection>content</ExpandableSection>
            {/* @ts-expect-error page looks are curated */}
            <Page variant="dark" />
        </>
    );
}

test('the forbidden combinations are compile errors', () => {
    expect(forbiddenCombinations).toBeTypeOf('function');
});

test('the outline follows nesting: page h1, section h2, card h3', () => {
    const html = renderToStaticMarkup(
        <Page heading="Nepal Floods">
            <Section heading="Operations">
                <Card heading="DREF">c</Card>
            </Section>
        </Page>,
    );
    expect(html).toMatch(/<h1[^>]*>Nepal Floods<\/h1>/);
    expect(html).toMatch(/<h2[^>]*>Operations<\/h2>/);
    expect(html).toMatch(/<h3[^>]*>DREF<\/h3>/);
    expect(html).toContain('<main');
});

test('the page navigation opens the main area; header tabs stay above it', () => {
    const withNavigation = renderToStaticMarkup(
        <Page
            heading="Nepal"
            navigation={<nav aria-label="Sections">n</nav>}
        />,
    );
    expect(withNavigation).toMatch(/<main[^>]*><div[^>]*><div[^>]*><div[^>]*><\/div><div[^>]*><nav aria-label="Sections">/);
    const withHeaderTabs = renderToStaticMarkup(
        <Page
            heading="Form"
            headerTabs={<div role="tablist">t</div>}
        />,
    );
    expect(withHeaderTabs.indexOf('role="tablist"')).toBeLessThan(withHeaderTabs.indexOf('<main'));
});

test('a section is named by its heading; without one it is an unnamed section, so no region', () => {
    const html = renderToStaticMarkup(<Section heading="Operations">c</Section>);
    const id = html.match(/aria-labelledby="([^"]+)"/)?.[1];
    expect(html).toMatch(/^<section /);
    expect(html).toContain(`id="${id}"`);
    const withoutHeading = renderToStaticMarkup(<Section>c</Section>);
    expect(withoutHeading).toMatch(/^<section /);
    expect(withoutHeading).not.toContain('aria-labelledby');
});

test('a centred header centres the heading and the description', () => {
    const html = renderToStaticMarkup(
        <Section
            heading="Funding"
            description="Thanks to our donors"
            withCenteredHeader
        />,
    );
    expect(html).toContain(containerStyles.centeredHeading);
    expect(html).toContain(containerStyles.centeredDescription);
    expect(renderToStaticMarkup(
        <Section
            heading="Funding"
            description="Thanks"
        />,
    ))
        .not.toContain(containerStyles.centeredHeading);
});

test('a filter bar clears through the section, with the boxed input look', () => {
    const filterBar = <FilterBar><FormStateProbe /></FilterBar>;
    const html = renderToStaticMarkup(
        <Section
            heading="Reports"
            filterBar={filterBar}
            onFiltersClear={noop}
        >
            c
        </Section>,
    );
    expect(html).toContain('<search');
    expect(html).toContain('data-state="false-false-form"');
    expect(html).not.toContain('Clear Filters');
    expect(renderToStaticMarkup(
        <Section
            heading="Reports"
            filterBar={filterBar}
            onFiltersClear={noop}
            filtered
        >
            c
        </Section>,
    )).toContain('Clear Filters');
});

test('a section within a card steps down to the group look, and within a section to the category look', () => {
    const nested = renderToStaticMarkup(
        <Card heading="Ratings"><Section heading="Areas">c</Section></Card>,
    );
    expect(nested).toContain(headingStyles.group);
    const inSection = renderToStaticMarkup(
        <Section heading="Contacts"><Section heading="IFRC">c</Section></Section>,
    );
    expect(inSection.match(new RegExp(headingStyles.category, 'g'))).toHaveLength(1);
    expect(inSection.match(new RegExp(headingStyles.section, 'g'))).toHaveLength(1);
    expect(inSection).not.toContain(headingStyles.group);
    // NOTE: only the outer section's heading has the hairline
    expect(inSection.match(/<hr/g)).toHaveLength(1);
    const topLevel = renderToStaticMarkup(<Section heading="Areas">c</Section>);
    expect(topLevel).toContain(headingStyles.section);
    expect(topLevel).not.toContain(headingStyles.group);
});

test('a form section has the section heading look, and steps down to the card look when nested', () => {
    const topLevel = renderToStaticMarkup(<FormSection heading="Context">c</FormSection>);
    expect(topLevel).toContain(headingStyles.section);
    expect(topLevel).not.toContain(headingStyles.card);
    const nested = renderToStaticMarkup(
        <FormSection heading="Activity reporting">
            <FormSection heading="Health">c</FormSection>
        </FormSection>,
    );
    expect(nested.match(new RegExp(headingStyles.section, 'g'))).toHaveLength(1);
    expect(nested.match(new RegExp(headingStyles.card, 'g'))).toHaveLength(1);
});

test('content spacing sets the gap below the filters and between the items', () => {
    const filterBar = <FilterBar><FormStateProbe /></FilterBar>;
    const plain = renderToStaticMarkup(<Section filterBar={filterBar}>c</Section>);
    const spaced = renderToStaticMarkup(
        <Section
            filterBar={filterBar}
            contentSpacing="3xl"
        >
            c
        </Section>,
    );
    expect(plain).not.toContain('spacing3Xl');
    // NOTE: the gap below the filters and the gap between the items; the filter row keeps its own
    expect(spaced.match(/spacing3Xl/g)).toHaveLength(2);
});

test('a section can show its state messages compact', () => {
    expect(renderToStaticMarkup(
        <Section
            withCompactMessage
            pending
        >
            a
        </Section>,
    ))
        .toContain(messageLayoutStyles.compact);
    expect(renderToStaticMarkup(<Section pending>a</Section>))
        .not.toContain(messageLayoutStyles.compact);
});

test('a paged list section shows its pagination, empty message and Clear Filters', () => {
    const html = renderToStaticMarkup(
        <Section
            heading="Reports"
            filterBar={<FilterBar><FormStateProbe /></FilterBar>}
            list={{
                state: listState,
                response: { count: 35, results: [] },
                pending: false,
            }}
        >
            c
        </Section>,
    );
    expect(html).toContain('Clear Filters');
    expect(html).toContain('aria-current="page"');
    expect(html).toMatch(/>4<\/button>/);
});

test('a disabled form section disables its fields natively and through context', () => {
    const html = renderToStaticMarkup(
        <FormSection
            heading="Overview"
            disabled
        >
            <FormStateProbe />
        </FormSection>,
    );
    expect(html).toContain('<fieldset');
    expect(html).toContain('disabled=""');
    expect(html).toContain('data-state="true-false-form"');
});

test('an enabled form section keeps the fieldset, so disabling it does not rebuild the fields', () => {
    const html = renderToStaticMarkup(
        <FormSection heading="Overview">
            <FormStateProbe />
        </FormSection>,
    );
    expect(html).toContain('<fieldset');
    expect(html).not.toContain('disabled=""');
});

test('a page passes read-only down; a form section can override it', () => {
    const html = renderToStaticMarkup(
        <Page readOnly>
            <FormStateProbe />
            <FormSection readOnly={false}><FormStateProbe /></FormSection>
        </Page>,
    );
    expect(html).toContain('data-state="false-true-undefined"');
    expect(html).toContain('data-state="false-false-form"');
});

test('a field group is a group named by its heading, with a spaced asterisk', () => {
    const html = renderToStaticMarkup(
        <FieldGroup
            heading="Contacts"
            required
            error="Add a contact"
        >
            i
        </FieldGroup>,
    );
    expect(html).toContain('role="group"');
    // NOTE: a word joiner keeps the asterisk on the line of the last word
    expect(html).toMatch(/aria-hidden="true">\u2060\*<\/span>/);
    expect(html).toContain('Add a contact');
});

test('an expandable section is a details element', () => {
    const html = renderToStaticMarkup(
        <ExpandableSection
            heading="What is a DREF?"
            name="faq"
            initiallyExpanded
        >
            a
        </ExpandableSection>,
    );
    expect(html).toMatch(/<details [^>]*name="faq"[^>]*open=""/);
    expect(html).toContain('<summary');
});

test('an expandable section shows its description in the summary and its actions beside it', () => {
    const html = renderToStaticMarkup(
        <ExpandableSection
            heading="Summary"
            description="12 / 40 benchmarks assessed"
            actions={<button type="button">Rate</button>}
        >
            content
        </ExpandableSection>,
    );
    const summary = html.match(/<summary[^>]*>.*<\/summary>/)?.[0] ?? '';
    expect(summary).toContain('12 / 40 benchmarks assessed');
    expect(summary).not.toContain('Rate');
    // NOTE: outside <details>, so the actions stay visible while it is closed
    expect(html.indexOf('</details>')).toBeLessThan(html.indexOf('Rate'));

    const labelId = summary.match(/aria-labelledby="([^"]+)"/)?.[1];
    const descriptionId = summary.match(/aria-describedby="([^"]+)"/)?.[1];
    expect(summary).toMatch(new RegExp(`<h\\d id="${labelId}"[^>]*>Summary</h\\d>`));
    expect(summary).toContain(`id="${descriptionId}"`);

    expect(renderToStaticMarkup(<ExpandableSection heading="Summary">c</ExpandableSection>))
        .not.toContain('aria-labelledby');
});

test('a cut card heading shows its full text on hover', () => {
    const cut = renderToStaticMarkup(
        <Card
            heading="Community health"
            withEllipsizedHeading
        >
            c
        </Card>,
    );
    expect(cut).toMatch(/<h\d[^>]*title="Community health"/);
    const full = renderToStaticMarkup(<Card heading="Community health">c</Card>);
    expect(full).not.toContain('title=');
});

test('a card footer is set apart only when asked', () => {
    const separated = renderToStaticMarkup(
        <Card
            heading="Initiative"
            footer="Categories"
            withSeparatedFooter
        >
            c
        </Card>,
    );
    expect(separated.match(/<hr/g)).toHaveLength(2);
    const plain = renderToStaticMarkup(
        <Card
            heading="Initiative"
            footer="Categories"
        >
            c
        </Card>,
    );
    expect(plain.match(/<hr/g)).toHaveLength(1);
});

test('a card with nothing under its heading draws no line under it', () => {
    expect(renderToStaticMarkup(<Card heading="DRM Policy" />)).not.toContain('<hr');
    expect(renderToStaticMarkup(<Card heading="DRM Policy">{false}</Card>)).not.toContain('<hr');
    expect(renderToStaticMarkup(<Card heading="DRM Policy">Rating</Card>).match(/<hr/g))
        .toHaveLength(1);
    expect(renderToStaticMarkup(
        <Card
            heading="DRM Policy"
            pending
        />,
    ).match(/<hr/g))
        .toHaveLength(1);
});

test('a card scrolls its content only when asked', () => {
    const scrollable = renderToStaticMarkup(
        <Card
            heading="Annual reports"
            withScrollableContent
        >
            c
        </Card>,
    );
    expect(scrollable).toContain(containerStyles.withFixedHeight);
    expect(scrollable).toContain(containerStyles.overflowContainer);
    const plain = renderToStaticMarkup(<Card heading="Annual reports">c</Card>);
    expect(plain).not.toContain(containerStyles.withFixedHeight);
    expect(plain).not.toContain(containerStyles.overflowContainer);
});

test('a section shows when its content was last updated, above its description', () => {
    const html = renderToStaticMarkup(
        <Section
            description="About this dashboard"
            lastUpdated="2026-09-21"
            withCenteredHeader
        />,
    );
    expect(html).toContain('2026-09-21');
    expect(html.indexOf('2026-09-21')).toBeLessThan(html.indexOf('About this dashboard'));
});

test('a card with nothing in its body renders no body', () => {
    // NOTE: the empty body area is hidden by its :empty rule, so it takes no gap
    const emptyBody = new RegExp(`class="[^"]*${containerStyles.content}[^"]*"></div>`);
    const html = renderToStaticMarkup(
        <Card
            heading="Floods"
            description="Today"
        />,
    );
    expect(html).toMatch(emptyBody);
    const withBody = renderToStaticMarkup(<Card heading="Floods">Details</Card>);
    expect(withBody).not.toMatch(emptyBody);
});

test('a card keeps to the content width only when asked', () => {
    const centred = renderToStaticMarkup(
        <Card
            heading="Protocols"
            withCenteredContent
        >
            c
        </Card>,
    );
    expect(centred).toContain(containerStyles.withCenteredContent);
    const plain = renderToStaticMarkup(<Card heading="Protocols">c</Card>);
    expect(plain).not.toContain(containerStyles.withCenteredContent);
});

test('an expandable section can be a small text toggle with no heading element', () => {
    const html = renderToStaticMarkup(
        <ExpandableSection
            heading="Show sources"
            variant="text"
        >
            sources
        </ExpandableSection>,
    );
    expect(html).toContain(expandableSectionStyles.textVariant);
    expect(html).not.toMatch(/<h[1-6]/);
    expect(renderToStaticMarkup(<ExpandableSection heading="FAQ">a</ExpandableSection>))
        .toMatch(/<h[1-6]/);
});

test('an expandable section summary sits in the toggle, named by the heading and read after it', () => {
    const html = renderToStaticMarkup(
        <ExpandableSection
            heading="Health"
            summary="Budget 36,705"
        >
            a
        </ExpandableSection>,
    );
    const summaryElement = html.slice(html.indexOf('<summary'), html.indexOf('</summary>'));
    expect(summaryElement).toContain('Budget 36,705');
    expect(summaryElement).toContain(expandableSectionStyles.withFacts);
    const headingId = summaryElement.match(/<h\d[^>]*id="([^"]+)"/)?.[1];
    const factsId = summaryElement.match(/<span id="([^"]+)"[^>]*>Budget/)?.[1];
    expect(summaryElement).toContain(`aria-labelledby="${headingId}"`);
    expect(summaryElement).toContain(`aria-describedby="${factsId}"`);
});

test('a filter bar hides its inputs\' labels and shows them as placeholders', () => {
    const html = renderToStaticMarkup(
        <Section
            heading="Documents"
            filterBar={(
                <FilterBar>
                    <TextInput
                        name="q"
                        label="Search"
                        value={undefined}
                        onChange={noop}
                    />
                </FilterBar>
            )}
        >
            c
        </Section>,
    );
    expect(html).toContain('placeholder="Search"');
    expect(html).toContain(inputContainerStyles.hiddenLabel);
    const outside = renderToStaticMarkup(
        <TextInput
            name="q"
            label="Search"
            value={undefined}
            onChange={noop}
        />,
    );
    expect(outside).not.toContain(inputContainerStyles.hiddenLabel);
    expect(outside).not.toContain('placeholder="Search"');
});
