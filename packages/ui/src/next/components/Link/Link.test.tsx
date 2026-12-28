import { renderToStaticMarkup } from 'react-dom/server';
import {
    AddLineIcon,
    QuestionLineIcon,
} from '@ifrc-go/icons';
import {
    expect,
    test,
} from 'vitest';

import LinkContext, { type InternalLinkRendererProps } from '#contexts/link';
import buttonLayoutStyles from '#next/base/ButtonLayout/styles.module.css';
import specs from '#utils/specs.module.css';

import Link from '.';

import styles from './styles.module.css';

function forbiddenCombinations() {
    return (
        <>
            <Link
                href="/a"
                variant="icon"
                ariaLabel="Wiki"
            >
                <QuestionLineIcon />
            </Link>
            {/* @ts-expect-error an icon link needs a name */}
            <Link
                href="/a"
                variant="icon"
            >
                <QuestionLineIcon />
            </Link>
            <Link
                href="https://ifrc.org/plan.pdf"
                download
            >
                Plan
            </Link>
            {/* @ts-expect-error a download link shows the download icon */}
            <Link
                href="https://ifrc.org/plan.pdf"
                download
                before={<AddLineIcon />}
            >
                Plan
            </Link>
            {/* @ts-expect-error an icon link shows only its icon */}
            <Link
                href="https://ifrc.org/plan.pdf"
                variant="icon"
                ariaLabel="Plan"
                download
            >
                <AddLineIcon />
            </Link>
            {/* @ts-expect-error a text link is named by its text */}
            <Link
                href="/a"
                ariaLabel="Wiki"
            >
                Wiki
            </Link>
            {/* @ts-expect-error a text link is named by its text */}
            <Link
                href="/a"
                variant="secondary"
                ariaLabel="Wiki"
            >
                Wiki
            </Link>
            {/* @ts-expect-error an icon link shows only its icon */}
            <Link
                href="/a"
                variant="icon"
                ariaLabel="Wiki"
                before={<AddLineIcon />}
            >
                <QuestionLineIcon />
            </Link>
            {/* @ts-expect-error an icon link shows only its icon */}
            <Link
                href="/a"
                variant="icon"
                ariaLabel="Wiki"
                withLinkIcon
            >
                <QuestionLineIcon />
            </Link>
        </>
    );
}

test('the forbidden combinations are compile errors', () => {
    expect(forbiddenCombinations).toBeTypeOf('function');
});

function RouterLink(props: InternalLinkRendererProps) {
    const { href, className, children } = props;
    return (
        <a
            data-router
            href={href}
            className={className}
        >
            {children}
        </a>
    );
}

test('internal links render through the router from context', () => {
    const html = renderToStaticMarkup(
        <LinkContext.Provider value={{ renderInternal: RouterLink }}>
            <Link href="/emergencies/">Emergencies</Link>
        </LinkContext.Provider>,
    );
    expect(html).toContain('data-router');
    expect(html).not.toContain('target="_blank"');
});

test('external links open in a new tab with the arrow', () => {
    const html = renderToStaticMarkup(<Link href="https://ifrc.org">IFRC</Link>);
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain('<svg');
});

test('mailto links are plain anchors', () => {
    const html = renderToStaticMarkup(<Link href="mailto:a@b.org">Mail</Link>);
    expect(html).toContain('href="mailto:a@b.org"');
    expect(html).not.toContain('target=');
});

test('without an href the content renders as text', () => {
    const missingHref: string | undefined = undefined;
    const html = renderToStaticMarkup(<Link href={missingHref}>Nowhere</Link>);
    expect(html).not.toContain('<a');
});

test('the underline variant underlines', () => {
    const html = renderToStaticMarkup(
        <Link
            href="/a"
            variant="underline"
        >
            A
        </Link>,
    );
    expect(html).toContain(buttonLayoutStyles.withUnderline);
});

test('a status colours the link in place of its variant', () => {
    const html = renderToStaticMarkup(
        <Link
            href="/a"
            status="negative"
        >
            Report
        </Link>,
    );
    expect(html).toContain(buttonLayoutStyles.toneNegative);
    expect(html).not.toContain(buttonLayoutStyles.toneNeutral);
});

test('an icon link is named by ariaLabel, has the icon shape and no arrow', () => {
    const html = renderToStaticMarkup(
        <Link
            href="https://go-wiki.ifrc.org"
            variant="icon"
            ariaLabel="Wiki"
        >
            <QuestionLineIcon />
        </Link>,
    );
    expect(html).toContain('aria-label="Wiki"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain(buttonLayoutStyles.shapeIcon);
    expect(html.match(/<svg/g)).toHaveLength(1);
});

test('a download link shows the download icon after its text, instead of the external arrow', () => {
    const html = renderToStaticMarkup(
        <Link
            href="https://ifrc.org/plan.pdf"
            download
        >
            Plan
        </Link>,
    );
    expect(html).toContain('target="_blank"');
    expect(html).toContain('download=""');
    expect(html.match(/<svg/g)).toHaveLength(1);
    expect(html.indexOf('<svg')).toBeGreaterThan(html.indexOf('Plan'));
});

test('a link can keep to one line, with its full text on hover', () => {
    const html = renderToStaticMarkup(
        <Link
            href="https://ifrc.org/plan.pdf"
            download
            withEllipsis
        >
            Response plan
        </Link>,
    );
    expect(html).toContain('title="Response plan"');
    expect(html).not.toContain(styles.withTextFlow);
});

test('a link takes the size around it unless given one', () => {
    const icon = <QuestionLineIcon />;
    expect(renderToStaticMarkup(
        <Link
            href="/a"
            variant="icon"
            ariaLabel="Wiki"
        >
            {icon}
        </Link>,
    )).not.toContain('text-size');
    expect(renderToStaticMarkup(
        <Link
            href="/a"
            variant="icon"
            ariaLabel="Wiki"
            textSize="xl"
        >
            {icon}
        </Link>,
    )).toContain(specs.textSizeXl);
});

test('text links flow as running text, with the arrow kept on the last word', () => {
    const html = renderToStaticMarkup(<Link href="https://ifrc.org">IFRC website</Link>);
    expect(html).toContain(styles.withTextFlow);
    expect(html).toContain(buttonLayoutStyles.withTextFlow);
    expect(html).not.toContain('<div');
    expect(html).toContain(`<span class="${buttonLayoutStyles.flowAfter}">\u2060<span`);
});

test('button-like links keep their pill layout', () => {
    const html = renderToStaticMarkup(
        <Link
            href="/a"
            variant="primary"
        >
            Open
        </Link>,
    );
    expect(html).not.toContain(buttonLayoutStyles.withTextFlow);
    expect(html).not.toContain(styles.withTextFlow);
});
