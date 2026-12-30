import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import SurfaceContext from '#contexts/surface';
import TextLayout from '#next/base/TextLayout';
import specs from '#utils/specs.module.css';

import ButtonLayout from '.';

import styles from './styles.module.css';

test('maps tone, fill, border and shape to their classes', () => {
    const html = renderToStaticMarkup(
        <ButtonLayout
            tone="primary"
            fill="solid"
            withBorder
            shape="inline"
            withUnderline
        >
            Create
        </ButtonLayout>,
    );
    [
        styles.tonePrimary,
        styles.fillSolid,
        styles.withBorder,
        styles.shapeInline,
        styles.withUnderline,
    ].forEach((className) => expect(html).toContain(className));
});

test('switches to on-dark colours inside a dark surface', () => {
    const html = renderToStaticMarkup(
        <SurfaceContext.Provider value={{ background: 'foreground', dark: true }}>
            <ButtonLayout tone="primary">Apply</ButtonLayout>
        </SurfaceContext.Provider>,
    );
    expect(html).toContain(styles.onDark);
});

test('takes the light look inside light text, until a nearer text sets its own colour', () => {
    const light = renderToStaticMarkup(
        <TextLayout textColor="light">
            <ButtonLayout shape="inline">Methodology</ButtonLayout>
        </TextLayout>,
    );
    expect(light).toContain(styles.inLightText);

    const reset = renderToStaticMarkup(
        <TextLayout textColor="light">
            <TextLayout textColor="default">
                <ButtonLayout shape="inline">Methodology</ButtonLayout>
            </TextLayout>
        </TextLayout>,
    );
    expect(reset).not.toContain(styles.inLightText);
});

test('pills sit three spacing steps below md (2xs), text-like buttons five (4xs)', () => {
    expect(renderToStaticMarkup(<ButtonLayout>Save</ButtonLayout>)).toContain(specs.spacing2Xs);
    expect(renderToStaticMarkup(<ButtonLayout shape="inline">Save</ButtonLayout>))
        .toContain(specs.spacing4Xs);
});

test('the icon shape has its own class and the spacing of text-like buttons', () => {
    const html = renderToStaticMarkup(<ButtonLayout shape="icon">×</ButtonLayout>);
    expect(html).toContain(styles.shapeIcon);
    expect(html).toContain(specs.spacing4Xs);
});

test('text flow lays an inline button out as running text; pills keep their row', () => {
    const flowing = renderToStaticMarkup(
        <ButtonLayout
            shape="inline"
            withTextFlow
            before="<"
            after=">"
        >
            Back
        </ButtonLayout>,
    );
    expect(flowing).toContain(styles.withTextFlow);
    expect(flowing).not.toContain('<div');
    expect(flowing).toContain(`<span class="${styles.flowBefore}"><span class="${styles.flowIcon}">&lt;</span>⁠</span>`);
    expect(flowing).toContain(`<span class="${styles.flowAfter}">⁠<span class="${styles.flowIcon}">&gt;</span></span>`);

    const pill = renderToStaticMarkup(<ButtonLayout withTextFlow>Save</ButtonLayout>);
    expect(pill).not.toContain(styles.withTextFlow);
});
