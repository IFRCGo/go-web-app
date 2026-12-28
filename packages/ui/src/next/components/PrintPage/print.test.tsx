import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import PrintOutlineContext from '#contexts/print-outline';
import rawDisplayStyles from '#next/base/RawDisplay/styles.module.css';
import specs from '#utils/specs.module.css';

import PrintCell from '../PrintCell';
import PrintDataDisplay from '../PrintDataDisplay';
import PrintDescription from '../PrintDescription';
import PrintDiffText from '../PrintDiffText';
import PrintGrid from '../PrintGrid';
import PrintHeading from '../PrintHeading';
import PrintImage from '../PrintImage';
import PrintLink from '../PrintLink';
import PrintSection from '../PrintSection';
import PrintSignature from '../PrintSignature';
import PrintTableOfContents from '../PrintTableOfContents';
import { waitForImages } from './images';
import { readOutline } from './outline';
import PrintPage from '.';

import cellStyles from '../PrintCell/styles.module.css';
import dataDisplayStyles from '../PrintDataDisplay/styles.module.css';
import diffTextStyles from '../PrintDiffText/styles.module.css';
import gridStyles from '../PrintGrid/styles.module.css';
import headingStyles from '../PrintHeading/styles.module.css';
import imageStyles from '../PrintImage/styles.module.css';
import sectionStyles from '../PrintSection/styles.module.css';
import tocStyles from '../PrintTableOfContents/styles.module.css';

const segments = [
    { type: 'same', text: 'Floods in ' },
    { type: 'removed', text: 'Koshi' },
    { type: 'added', text: 'Narayani' },
] as const;

function forbiddenCombinations() {
    return (
        <>
            <PrintDataDisplay
                label="Appeal"
                value="MDRNP015"
                layout="block"
                variant="strong-value"
            />
            <PrintDataDisplay
                label="Category"
                value="Red"
                variant="strong-value"
                severity="red"
            />
            <PrintDataDisplay
                label="People"
                valueType="number"
                value={3}
                withDiffView
                prevValue={2}
            />
            <PrintDescription
                value="Floods"
                withDiffView
                prevValue="Rains"
            />
            <PrintDescription><ol><li>Item</li></ol></PrintDescription>
            <PrintSection
                heading="Event"
                headingLevel={3}
                icon="i"
            >
                c
            </PrintSection>
            <PrintDataDisplay
                label="Appeal"
                value="MDRNP015"
                layout="block"
                withoutLabelColon
            />
            <PrintDataDisplay
                label="Concern"
                value="x"
                spacing={{ block: 'sm', inline: 'xs' }}
            />
            <PrintCell
                variant="strong"
                spacing="sm"
                withoutGapAbove
            />
            <PrintHeading
                icon={(
                    <img
                        src="a.svg"
                        alt=""
                    />
                )}
                spacing="xs"
            >
                Shelter
            </PrintHeading>
            <PrintDescription
                value="Risk"
                spacing="2xs"
            />
            <PrintDataDisplay
                label="Hazard"
                value="Flood"
                layout="cells"
                withLabelColon
            />
            <PrintDescription segments={[...segments]} />
            <PrintGrid
                columns={2}
                gap={{ block: 'xs', inline: '2xs' }}
                withSpacingOpticalCorrection
            >
                c
            </PrintGrid>
            <PrintCell variant="plain">Title</PrintCell>
            {/* @ts-expect-error inline and block labels have a colon unless it is left out */}
            <PrintDataDisplay
                label="Appeal"
                value="MDRNP015"
                withLabelColon
            />
            {/* @ts-expect-error text comes as the value or as segments, not both */}
            <PrintDescription
                value="x"
                segments={[...segments]}
            />
            {/* @ts-expect-error segments are already a diff */}
            <PrintDescription
                segments={[...segments]}
                withDiffView
                prevValue="x"
            />
            {/* @ts-expect-error cells are spaced apart by a gap or by the hairline, not both */}
            <PrintGrid
                columns={2}
                gap="2xs"
                withThinGap
            >
                c
            </PrintGrid>
            {/* @ts-expect-error the cells layout never has a colon */}
            <PrintDataDisplay
                label="Appeal"
                value="MDRNP015"
                layout="cells"
                withoutLabelColon
            />
            {/* @ts-expect-error a cell spacing per axis needs both axes */}
            <PrintCell spacing={{ block: 'sm' }} />
            <PrintDataDisplay
                label="Total"
                value="9"
                variant="brand-value"
                // @ts-expect-error a brand value has its own colour
                severity="red"
            />
            {/* @ts-expect-error the previous value has the type of the value */}
            <PrintDataDisplay
                label="People"
                valueType="number"
                value={3}
                withDiffView
                prevValue="2"
            />
            {/* @ts-expect-error a node value has no diff view */}
            <PrintDataDisplay
                label="Note"
                value={<b>x</b>}
                withDiffView
                prevValue="x"
            />
            {/* @ts-expect-error structured text has no diff view */}
            <PrintDescription
                withDiffView
                prevValue="x"
            >
                <b>x</b>
            </PrintDescription>
            {/* @ts-expect-error text comes as the value or as children, not both */}
            <PrintDescription value="x">y</PrintDescription>
            {/* @ts-expect-error the icon spacing needs an icon */}
            <PrintHeading spacing="xs">Shelter</PrintHeading>
            {/* @ts-expect-error a heading level needs a heading */}
            <PrintSection headingLevel={3}>c</PrintSection>
            {/* @ts-expect-error an image needs a text alternative */}
            <PrintImage src="a.png" />
        </>
    );
}

test('the forbidden combinations are compile errors', () => {
    expect(forbiddenCombinations).toBeTypeOf('function');
});

test('the page has the logo, the title at level 1 and the description', () => {
    const html = renderToStaticMarkup(
        <PrintPage
            heading="DREF Operation"
            description="Floods"
            logo={(
                <img
                    src="logo.png"
                    alt="IFRC"
                />
            )}
            readyMarkerId="pdf-preview-ready"
        >
            <PrintSection heading="Previous Operations">c</PrintSection>
        </PrintPage>,
    );
    expect(html).toContain('<main ');
    expect(html).toContain('<img src="logo.png" alt="IFRC"/>');
    expect(html).toMatch(new RegExp(`<h1 class="[^"]*${headingStyles.levelOne}[^"]*">DREF Operation</h1>`));
    expect(html).toContain('>Floods</div>');
    expect(html).toMatch(/<h2 [^>]*>Previous Operations<\/h2>/);
});

test('the ready marker waits for the data (and then the images)', () => {
    const html = renderToStaticMarkup(
        <PrintPage
            heading="DREF Operation"
            readyMarkerId="pdf-preview-ready"
            ready={false}
        >
            c
        </PrintPage>,
    );
    expect(html).not.toContain('pdf-preview-ready');
});

test('waiting for images settles even when an image fails to load', async () => {
    const loaded = { decode: () => Promise.resolve() };
    const broken = { decode: () => Promise.reject(new Error('EncodingError')) };
    await expect(waitForImages([loaded, broken])).resolves.toBeUndefined();
    await expect(waitForImages([])).resolves.toBeUndefined();
});

test('section headings follow nesting unless a level is forced', () => {
    const html = renderToStaticMarkup(
        <PrintPage readyMarkerId="ready">
            <PrintSection heading="Planned Intervention">
                <PrintSection heading="Shelter">
                    <PrintSection
                        heading="Indicators"
                        headingLevel={5}
                    >
                        c
                    </PrintSection>
                </PrintSection>
            </PrintSection>
        </PrintPage>,
    );
    expect(html).toMatch(new RegExp(`<h2 class="[^"]*${headingStyles.levelTwo}[^"]*">Planned Intervention</h2>`));
    expect(html).toMatch(/<h3 [^>]*>Shelter<\/h3>/);
    expect(html).toMatch(/<h5 [^>]*>Indicators<\/h5>/);
});

test('a section without a heading is a plain block that keeps the level', () => {
    const html = renderToStaticMarkup(
        <PrintSection breakBefore>
            <PrintSection heading="Budget Overview">c</PrintSection>
        </PrintSection>,
    );
    expect(html).toMatch(new RegExp(`^<div class="[^"]*${sectionStyles.breakBefore}`));
    expect(html).toMatch(/<section [^>]*><h2 /);
});

test('a heading can carry an icon and renders nothing without text', () => {
    const html = renderToStaticMarkup(
        <PrintHeading
            level={3}
            icon={(
                <img
                    src="shelter.svg"
                    alt=""
                />
            )}
        >
            Shelter
        </PrintHeading>,
    );
    expect(html).toContain(headingStyles.withIcon);
    expect(html).toContain('<img src="shelter.svg" alt=""/></span>Shelter</h3>');
    expect(renderToStaticMarkup(<PrintHeading>{undefined}</PrintHeading>)).toBe('');
});

test('the space between a heading icon and its text defaults to sm', () => {
    const defaultSpacing = renderToStaticMarkup(
        <PrintHeading
            icon={(
                <img
                    src="shelter.svg"
                    alt=""
                />
            )}
        >
            Shelter
        </PrintHeading>,
    );
    expect(defaultSpacing).toContain(specs.spacingSm);
    expect(defaultSpacing).toContain(specs.spacingColumnGap);
    const xs = renderToStaticMarkup(
        <PrintHeading
            icon={(
                <img
                    src="shelter.svg"
                    alt=""
                />
            )}
            spacing="xs"
        >
            Shelter
        </PrintHeading>,
    );
    expect(xs).toContain(specs.spacingXs);
    expect(xs).not.toContain(specs.spacingSm);
    expect(renderToStaticMarkup(<PrintHeading>Shelter</PrintHeading>))
        .not.toContain(specs.spacingColumnGap);
});

test('a grid sets its columns from a count or from relative widths', () => {
    const equal = renderToStaticMarkup(<PrintGrid columns={4}>c</PrintGrid>);
    expect(equal).toContain('grid-template-columns:repeat(4, minmax(0, 1fr))');
    expect(equal).toContain(gridStyles.cellsVariant);
    const weighted = renderToStaticMarkup(<PrintGrid columns={[2, 1, 2, 1]}>c</PrintGrid>);
    expect(weighted).toContain('grid-template-columns:minmax(0, 2fr) minmax(0, 1fr) minmax(0, 2fr) minmax(0, 1fr)');
    const plain = renderToStaticMarkup(
        <PrintGrid
            columns={3}
            variant="plain"
        >
            c
        </PrintGrid>,
    );
    expect(plain).not.toContain(gridStyles.cellsVariant);
});

test('in a grid of cells, displays and cells are grey cells that can span columns', () => {
    const html = renderToStaticMarkup(
        <PrintGrid
            columns={4}
            spacing="sm"
        >
            <PrintDataDisplay
                label="Appeal"
                value="MDRNP015"
                layout="block"
            />
            <PrintDataDisplay
                label="Budget"
                valueType="number"
                value={250000}
                layout="block"
                span={2}
            />
            <PrintCell withoutGapAbove />
        </PrintGrid>,
    );
    expect(html.match(new RegExp(gridStyles.withCellLook, 'g'))).toHaveLength(3);
    expect(html).toContain('grid-column:span 2');
    expect(html).toContain('padding-block:var(--go-ui-spacing-sm)');
    expect(html).toContain(gridStyles.withoutGapAbove);
});

test('outside a grid, a display is a plain block and a cell does not join', () => {
    const display = renderToStaticMarkup(
        <PrintDataDisplay
            label="Budget"
            value="x"
        />,
    );
    expect(display).not.toContain(gridStyles.withCellLook);
    const cell = renderToStaticMarkup(<PrintCell withoutGapAbove>x</PrintCell>);
    expect(cell).not.toContain(gridStyles.withoutGapAbove);
});

test('the cells layout renders the label and the value as two cells', () => {
    const html = renderToStaticMarkup(
        <PrintGrid columns={[2, 1, 2, 1]}>
            <PrintDataDisplay
                label="Total targeted population"
                valueType="number"
                value={1200}
                layout="cells"
                span={4}
                variant="brand-value"
            />
        </PrintGrid>,
    );
    expect(html).toContain(dataDisplayStyles.cellsLayout);
    expect(html).toMatch(/<dt class="[^"]*"[^>]*>Total targeted population<\/dt><dd /);
    expect(html).toContain('grid-column:span 3');
    expect(html).not.toContain(dataDisplayStyles.withColon);
});

test('in the cells layout, the label of long text breaks across pages with it', () => {
    const text = renderToStaticMarkup(
        <PrintGrid columns={[1, 2]}>
            <PrintDataDisplay
                label="Secretariat"
                value="Long text"
                valueType="text"
                layout="cells"
            />
        </PrintGrid>,
    );
    expect(text.match(new RegExp(gridStyles.withBreakInside, 'g'))).toHaveLength(2);
    const number = renderToStaticMarkup(
        <PrintGrid columns={[1, 2]}>
            <PrintDataDisplay
                label="Women"
                value={12}
                valueType="number"
                layout="cells"
            />
        </PrintGrid>,
    );
    expect(number).not.toContain(gridStyles.withBreakInside);
});

test('inline and block labels have a colon unless it is left out', () => {
    expect(renderToStaticMarkup(
        <PrintDataDisplay
            label="Budget"
            value="x"
        />,
    ))
        .toContain(dataDisplayStyles.withColon);
    expect(renderToStaticMarkup(
        <PrintDataDisplay
            label="Appeal"
            value="x"
            layout="block"
        />,
    ))
        .toContain(dataDisplayStyles.withColon);
    expect(renderToStaticMarkup(
        <PrintDataDisplay
            label="Is it?"
            value="x"
            withoutLabelColon
        />,
    ))
        .not.toContain(dataDisplayStyles.withColon);
});

test('dates use the print format and numbers take a prefix and suffix', () => {
    expect(renderToStaticMarkup(
        <PrintDataDisplay
            valueType="date"
            value="2026-03-01"
        />,
    ))
        .toContain('>01-03-2026</time>');
    expect(renderToStaticMarkup(
        <PrintDataDisplay
            valueType="number"
            value={250000}
            formatOptions={{ prefix: 'CHF ' }}
        />,
    )).toContain('>CHF 250,000</data>');
});

test('missing values show "-" and numbers have one decimal, as the v2 exports did', () => {
    expect(renderToStaticMarkup(
        <PrintDataDisplay
            label="Glide"
            value={undefined}
        />,
    ))
        .toContain('>-</span>');
    expect(renderToStaticMarkup(
        <PrintDataDisplay
            valueType="number"
            value={null}
        />,
    ))
        .toContain('>-</data>');
    expect(renderToStaticMarkup(
        <PrintDataDisplay
            valueType="number"
            value={33.333}
            formatOptions={{ suffix: '%' }}
        />,
    )).toContain('>33.3%</data>');
    expect(renderToStaticMarkup(
        <PrintDataDisplay
            valueType="number"
            value={1234.56}
        />,
    ))
        .toContain('>1,234.6</data>');
});

test('a heading cell has its own shade and padding, a strong cell black text', () => {
    const html = renderToStaticMarkup(
        <PrintGrid
            columns={[5, 3]}
            withThinGap
        >
            <PrintCell variant="heading">Title</PrintCell>
            <PrintCell
                variant="strong"
                spacing={{ block: 'sm', inline: 'xs' }}
            >
                Risks
            </PrintCell>
        </PrintGrid>,
    );
    expect(html).toContain(gridStyles.withThinGap);
    expect(html).toContain(cellStyles.headingBackground);
    expect(html).toContain('padding-block:var(--go-ui-spacing-sm);padding-inline:var(--go-ui-spacing-sm)');
    expect(html).toContain(cellStyles.strong);
    expect(html).toContain('padding-block:var(--go-ui-spacing-sm);padding-inline:var(--go-ui-spacing-xs)');
});

test('an inline display with its own spacing spaces its label, value and wrapped lines', () => {
    const html = renderToStaticMarkup(
        <PrintGrid columns={2}>
            <PrintDataDisplay
                label="Lessons learned"
                value="x"
                span={2}
                spacing="sm"
            />
            <PrintDataDisplay
                label="Coordination"
                value="y"
                span={2}
            />
            <PrintDataDisplay
                label="Concern"
                value="z"
                span={2}
                spacing={{ block: 'xs', inline: '2xs' }}
            />
        </PrintGrid>,
    );
    expect(html.match(/;gap:var\(--go-ui-spacing-sm\)/g)).toHaveLength(1);
    expect(html.match(/;gap:var\(--go-ui-spacing-xs\)/g)).toHaveLength(1);
    expect(html).not.toContain('row-gap');
});

test('a grid can put its gap above every row, so joined cells drop it', () => {
    const html = renderToStaticMarkup(
        <PrintGrid
            columns={[4, 4]}
            withGapAbove
        >
            <PrintCell>Early Actions</PrintCell>
            <PrintCell>Shelter</PrintCell>
            <PrintCell withoutGapAbove />
            <PrintCell>Health</PrintCell>
        </PrintGrid>,
    );
    expect(html).toContain(gridStyles.withGapAbove);
    expect(html).toContain(gridStyles.withoutGapAbove);
    const plain = renderToStaticMarkup(
        <PrintGrid
            columns={2}
            variant="plain"
            withGapAbove
        >
            c
        </PrintGrid>,
    );
    expect(plain).not.toContain(gridStyles.withGapAbove);
});

test('a dark-cells grid has darker cells and keeps the heading shade', () => {
    const html = renderToStaticMarkup(
        <PrintGrid
            columns={[5, 2, 2]}
            variant="dark-cells"
            spacing="sm"
            withThinGap
        >
            <PrintCell variant="heading">Title</PrintCell>
            <PrintDataDisplay
                label="Households reached"
                valueType="number"
                value={2400}
                layout="cells"
            />
            <PrintDataDisplay
                valueType="number"
                value={1800}
            />
        </PrintGrid>,
    );
    expect(html).toContain(gridStyles.cellsVariant);
    expect(html).toContain(gridStyles.withThinGap);
    expect(html.match(new RegExp(gridStyles.withDarkCellLook, 'g'))).toHaveLength(4);
    expect(html).not.toContain(gridStyles.withCellLook);
    expect(html).toContain(cellStyles.headingBackground);
});

test('a cell takes a text size, and with an icon the icon follows its label', () => {
    const plain = renderToStaticMarkup(<PrintCell textSize="xs">Activity</PrintCell>);
    expect(plain).toContain(specs.textSizeXs);

    const rowHeading = renderToStaticMarkup(
        <PrintCell
            icon={(
                <img
                    src="early.svg"
                    alt=""
                />
            )}
        >
            Early Actions
        </PrintCell>,
    );
    expect(rowHeading).toContain(cellStyles.iconHeight2Xl);
    expect(rowHeading).toMatch(new RegExp(`class="[^"]*${specs.textSizeMd}[^"]*">Early Actions</span>`));

    const smaller = renderToStaticMarkup(
        <PrintCell
            icon={(
                <img
                    src="early.svg"
                    alt=""
                />
            )}
            textSize="sm"
        >
            Early Actions
        </PrintCell>,
    );
    expect(smaller).toContain(cellStyles.iconHeightXl);
    expect(smaller).toMatch(new RegExp(`class="[^"]*${specs.textSizeSm}[^"]*">Early Actions</span>`));
    expect(smaller).not.toMatch(new RegExp(`^<div class="[^"]*${specs.textSizeSm}`));
});

test('severity colours the value', () => {
    const html = renderToStaticMarkup(
        <PrintDataDisplay
            label="Crisis Category"
            value="Orange"
            severity="orange"
            variant="strong-value"
        />,
    );
    expect(html).toContain(dataDisplayStyles.orangeSeverity);
});

test('a changed value shows the previous value struck through, then the value, as the v2 exports did', () => {
    const updated = renderToStaticMarkup(
        <PrintDataDisplay
            label="People"
            valueType="number"
            value={1200}
            withDiffView
            prevValue={900}
        />,
    );
    expect(updated).toContain(`${diffTextStyles.valueChange} ${diffTextStyles.added}`);
    expect(updated).toMatch(new RegExp(`<del class="${diffTextStyles.removed}"><data[^>]*>900</data></del><ins class="${diffTextStyles.added}"><data[^>]*>1,200</data></ins>`));
    expect(updated).not.toContain(rawDisplayStyles.highlightUpdate);
    expect(updated).not.toContain(rawDisplayStyles.previousValue);

    const added = renderToStaticMarkup(
        <PrintDataDisplay
            label="Lead time"
            valueType="text"
            value="3 days"
            withDiffView
            prevValue={undefined}
        />,
    );
    expect(added).not.toContain('<del');
    expect(added).toContain('3 days</span></ins>');

    const removed = renderToStaticMarkup(
        <PrintDescription
            value=""
            withDiffView
            prevValue="Heavy rains"
        />,
    );
    expect(removed).toContain(`${diffTextStyles.valueChange} ${diffTextStyles.removed}`);
    expect(removed).toContain(`<del class="${diffTextStyles.removed}">Heavy rains</del></div>`);
    expect(removed).not.toContain('<ins');

    const unchanged = renderToStaticMarkup(
        <PrintDataDisplay
            label="Budget"
            valueType="number"
            value={5}
            withDiffView
            prevValue={5}
        />,
    );
    expect(unchanged).not.toContain(diffTextStyles.valueChange);
});

test('an empty description renders nothing, so its section disappears', () => {
    expect(renderToStaticMarkup(<PrintDescription value="" />)).toBe('');
    expect(renderToStaticMarkup(<PrintDescription value={null} />)).toBe('');
    const html = renderToStaticMarkup(
        <PrintSection heading="Gaps"><PrintDescription value={undefined} /></PrintSection>,
    );
    expect(html).toMatch(/<div class="[^"]*"><\/div><\/section>$/);
});

test('a description in a grid can set its own cell padding', () => {
    const html = renderToStaticMarkup(
        <PrintGrid columns={2}>
            <PrintDescription
                value="Roads cut off"
                spacing="2xs"
            />
            <PrintDescription value="Pre-position stock" />
        </PrintGrid>,
    );
    expect(html).toContain('padding-block:var(--go-ui-spacing-2xs);padding-inline:var(--go-ui-spacing-2xs)');
    expect(html).toContain('padding-block:var(--go-ui-spacing-xs);padding-inline:var(--go-ui-spacing-xs)');
});

test('in a grid an empty description keeps its cell, so the next cells stay in line', () => {
    const html = renderToStaticMarkup(
        <PrintGrid
            columns={2}
            withoutPageBreak
        >
            <PrintDescription value="" />
            <PrintDescription value="Pre-position stock" />
        </PrintGrid>,
    );
    expect(html).toContain(gridStyles.withoutPageBreak);
    expect(html.match(new RegExp(gridStyles.withCellLook, 'g'))).toHaveLength(2);
});

test('a word-level diff marks added and removed text and keeps the rest', () => {
    const html = renderToStaticMarkup(<PrintDiffText segments={[...segments]} />);
    expect(html).toContain(diffTextStyles.printDiffText);
    expect(html).toContain(`<del class="${diffTextStyles.removed}">Koshi</del>`);
    expect(html).toContain(`<ins class="${diffTextStyles.added}">Narayani</ins>`);
    expect(html).toContain('<span>Floods in </span>');
});

test('a description shows a word-level diff, and nothing when it has no text', () => {
    const html = renderToStaticMarkup(<PrintDescription segments={[...segments]} />);
    expect(html).toContain('<ins');
    expect(html).not.toContain(rawDisplayStyles.highlightUpdate);
    expect(renderToStaticMarkup(<PrintDescription segments={[{ type: 'same', text: '' }]} />)).toBe('');
    expect(renderToStaticMarkup(<PrintDescription segments={[]} />)).toBe('');
});

test('the outline lists sections with their subsections, in order', () => {
    const headings = [
        { tagName: 'H3', textContent: 'Summary' },
        { tagName: 'H2', textContent: 'Overview' },
        { tagName: 'H3', textContent: 'Contacts' },
        { tagName: 'H2', textContent: 'Risk Analysis' },
    ];
    const page = { querySelectorAll: () => headings } as unknown as ParentNode;
    expect(readOutline(page)).toEqual([
        { id: '1', text: 'Overview', subsections: [{ id: '2', text: 'Contacts' }] },
        { id: '3', text: 'Risk Analysis', subsections: [] },
    ]);
});

test('the table of contents waits for the outline of its page', () => {
    expect(renderToStaticMarkup(<PrintTableOfContents />)).toBe('');
    const html = renderToStaticMarkup(
        <PrintOutlineContext.Provider
            value={[
                { id: '1', text: 'Overview', subsections: [{ id: '2', text: 'Contacts' }] },
                { id: '3', text: 'Risk Analysis', subsections: [] },
            ]}
        >
            <PrintTableOfContents />
        </PrintOutlineContext.Provider>,
    );
    expect(html.match(new RegExp(tocStyles.section, 'g'))).toHaveLength(2);
    expect(html.match(new RegExp(tocStyles.subsections, 'g'))).toHaveLength(1);
    expect(html).toContain(`<li class="${tocStyles.subsection}">Contacts</li>`);
});

test('cells can stand apart by a gap instead of the hairline', () => {
    const html = renderToStaticMarkup(
        <PrintGrid
            columns={2}
            gap={{ block: 'xs', inline: '2xs' }}
        >
            <PrintCell>Name</PrintCell>
        </PrintGrid>,
    );
    expect(html).toContain('row-gap:var(--go-ui-spacing-xs);column-gap:var(--go-ui-spacing-2xs)');
    expect(html).not.toContain(gridStyles.cellsVariant);
    expect(html).toContain(gridStyles.withCellLook);
});

test('with the optical correction, cells pad and displays space their parts as next layouts do', () => {
    const corrected = 'calc(var(--go-ui-spacing-2xs) + var(--go-ui-spacing-optical-correction))';
    const html = renderToStaticMarkup(
        <PrintGrid
            columns={2}
            spacing="2xs"
            withSpacingOpticalCorrection
        >
            <PrintDataDisplay
                label="Name"
                value="GloFAS"
            />
            <PrintDataDisplay
                label="Lead time"
                value="3 days"
                layout="block"
            />
            <PrintDataDisplay
                label="Target"
                value="120"
                layout="cells"
            />
        </PrintGrid>,
    );
    expect(html).toContain(`padding-block:${corrected};padding-inline:var(--go-ui-spacing-2xs);row-gap:${corrected};column-gap:var(--go-ui-spacing-2xs)`);
    expect(html).toContain(`padding-block:${corrected};padding-inline:var(--go-ui-spacing-2xs);row-gap:${corrected}"`);
    expect(html.match(/row-gap/g)).toHaveLength(2);
    const plain = renderToStaticMarkup(
        <PrintGrid
            columns={3}
            variant="plain"
            spacing="2xs"
            withSpacingOpticalCorrection
        >
            <PrintDataDisplay
                label="Budget"
                value="CHF 150,000"
            />
        </PrintGrid>,
    );
    expect(plain).not.toContain('padding-block');
    expect(plain).toContain(`row-gap:${corrected};column-gap:var(--go-ui-spacing-2xs)`);
});

test('a plain cell has no cell look, and a label cell can take a colon', () => {
    const html = renderToStaticMarkup(
        <PrintGrid columns={[2, 1]}>
            <PrintCell variant="plain">Title</PrintCell>
            <PrintDataDisplay
                label="Hazard"
                value="Flood"
                layout="cells"
                withLabelColon
            />
        </PrintGrid>,
    );
    expect(html.match(new RegExp(gridStyles.withCellLook, 'g'))).toHaveLength(2);
    expect(html).toContain(`${dataDisplayStyles.label} ${dataDisplayStyles.withColon}`);
});

test('print components inside a cell are not cells of the grid', () => {
    const html = renderToStaticMarkup(
        <PrintGrid columns={2}>
            <PrintCell><ol><li><PrintDescription value="Waterborne diseases" /></li></ol></PrintCell>
            <PrintDataDisplay
                label="Objective"
                value={<PrintDescription value="Act early" />}
                layout="cells"
            />
        </PrintGrid>,
    );
    expect(html.match(new RegExp(`${gridStyles.cell}\\b`, 'g'))).toHaveLength(3);
    expect(html.match(/padding-block/g)).toHaveLength(3);
});

test('an image needs a source and keeps its caption', () => {
    expect(renderToStaticMarkup(
        <PrintImage
            src={undefined}
            alt=""
        />,
    )).toBe('');
    const html = renderToStaticMarkup(
        <PrintImage
            src="budget.png"
            alt=""
            caption="Budget"
            size="page"
        />,
    );
    expect(html).toContain(imageStyles.pageSize);
    expect(html).toContain('<figcaption');
    expect(html).not.toContain('loading="lazy"');
    expect(renderToStaticMarkup(
        <PrintImage
            src="report.png"
            alt=""
            size="large"
        />,
    ))
        .toContain(imageStyles.largeSize);
});

test('a link needs an address and prints it without a label', () => {
    expect(renderToStaticMarkup(<PrintLink href={undefined}>Doc</PrintLink>)).toBe('');
    expect(renderToStaticMarkup(<PrintLink href="https://ifrc.org/a" />))
        .toContain('>https://ifrc.org/a</a>');
    expect(renderToStaticMarkup(<PrintLink href="https://ifrc.org/a">Doc</PrintLink>))
        .toContain('target="_blank"');
});

test('a signature is a line with its label', () => {
    expect(renderToStaticMarkup(<PrintSignature label="Date" />)).toContain('>Date</div>');
});
