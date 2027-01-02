import { isNotDefined } from '@togglecorp/fujs';

type MarkdownHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type MarkdownInline = {
    type: 'text';
    key: string;
    value: string;
} | {
    type: 'strong';
    key: string;
    children: MarkdownInline[];
} | {
    type: 'em';
    key: string;
    children: MarkdownInline[];
} | {
    type: 'code';
    key: string;
    value: string;
} | {
    type: 'link';
    key: string;
    href: string;
    children: MarkdownInline[];
};

interface MarkdownListItem {
    key: string;
    content: MarkdownInline[];
}

interface MarkdownParagraphLine {
    key: string;
    content: MarkdownInline[];
}

type MarkdownBlock = {
    type: 'heading';
    key: string;
    level: MarkdownHeadingLevel;
    content: MarkdownInline[];
} | {
    type: 'paragraph';
    key: string;
    lines: MarkdownParagraphLine[];
} | {
    type: 'unordered-list';
    key: string;
    items: MarkdownListItem[];
} | {
    type: 'ordered-list';
    key: string;
    start: number;
    items: MarkdownListItem[];
};

const MAX_INLINE_DEPTH = 4;
const ESCAPABLE_CHARS = new Set([
    '\\',
    '`',
    '*',
    '_',
    '{',
    '}',
    '[',
    ']',
    '(',
    ')',
    '#',
    '+',
    '-',
    '.',
    '!',
    '>',
]);

const OUTER_FENCE_RE = /^(`{3,}|~{3,})[ \t]*[a-zA-Z0-9_-]*[ \t]*\n([\s\S]*?)\n\1[ \t]*$/;
const ATX_HEADING_RE = /^[ \t]{0,3}(#{1,6})[ \t]+(.+?)[ \t]*$/;
const SETEXT_HEADING_RE = /^[ \t]{0,3}(={3,}|-{3,})[ \t]*$/;
const THEMATIC_BREAK_RE = /^[ \t]{0,3}(?:(?:-[ \t]*){3,}|(?:\*[ \t]*){3,}|(?:_[ \t]*){3,})$/;
const UNORDERED_LIST_RE = /^[ \t]*[-*+][ \t]+(.+)$/;
const ORDERED_LIST_RE = /^[ \t]*(\d{1,3})[.)][ \t]+(.+)$/;
const BLOCKQUOTE_PREFIX_RE = /^(?:[ \t]{0,3}>[ \t]?)+/;
const CONTINUATION_LINE_RE = /^[ \t]{2,}\S/;
const WORD_CHAR_RE = /[A-Za-z0-9]/;

function isWordChar(char: string | undefined): boolean {
    return isNotDefined(char) ? false : WORD_CHAR_RE.test(char);
}

function isSafeHttpUrl(rawUrl: string): boolean {
    if (!/^https?:\/\/\S+$/i.test(rawUrl)) {
        return false;
    }

    try {
        const parsed = new URL(rawUrl);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
        return false;
    }
}

function unwrapOuterCodeFence(raw: string): string {
    const trimmed = raw.trim();
    const match = OUTER_FENCE_RE.exec(trimmed);
    return match?.[2] !== undefined ? match[2] : trimmed;
}

function findCodeSpanEnd(
    text: string,
    startIndex: number,
): { content: string; endIndex: number } | undefined {
    let tickCount = 0;
    while (text[startIndex + tickCount] === '`') {
        tickCount += 1;
    }
    if (tickCount === 0) {
        return undefined;
    }

    let pos = startIndex + tickCount;
    while (pos <= text.length - tickCount) {
        if (text[pos] === '`') {
            let runEnd = pos;
            while (runEnd < text.length && text[runEnd] === '`') {
                runEnd += 1;
            }
            if (runEnd - pos === tickCount) {
                const inner = text.slice(startIndex + tickCount, pos);
                if (inner.length > 0) {
                    const stripped = inner.length >= 2
                        && inner.startsWith(' ')
                        && inner.endsWith(' ')
                        && /[^ ]/.test(inner)
                        ? inner.slice(1, -1)
                        : inner;
                    return {
                        content: stripped,
                        endIndex: runEnd,
                    };
                }
            }
            pos = runEnd;
        } else {
            pos += 1;
        }
    }

    return undefined;
}

function findClosingDelimiter(
    text: string,
    delimChar: string,
    delimLen: 1 | 2 | 3,
    startIndex: number,
    requireWordBoundary: boolean,
): number {
    let pos = startIndex;

    while (pos <= text.length - delimLen) {
        if (text[pos] === '\\' && pos + 1 < text.length) {
            pos += 2;
        } else if (text[pos] === '`') {
            const codeSpan = findCodeSpanEnd(text, pos);
            if (codeSpan) {
                pos = codeSpan.endIndex;
            } else {
                while (pos < text.length && text[pos] === '`') {
                    pos += 1;
                }
            }
        } else if (text[pos] === delimChar) {
            let runEnd = pos;
            while (runEnd < text.length && text[runEnd] === delimChar) {
                runEnd += 1;
            }
            const runLen = runEnd - pos;
            const prevChar = text[pos - 1];
            const nextChar = text[runEnd];
            const hasInterior = pos > startIndex && prevChar !== undefined && !/\s/.test(prevChar);
            const boundaryOk = !requireWordBoundary || !isWordChar(nextChar);

            const canClose = (delimLen === 1 && (runLen === 1 || runLen === 3))
                || (delimLen === 2 && runLen >= 2)
                || (delimLen === 3 && runLen >= 3);

            if (canClose && hasInterior && boundaryOk) {
                return runEnd - delimLen;
            }

            pos = runEnd;
        } else {
            pos += 1;
        }
    }

    return -1;
}

function matchEmphasisAt(
    text: string,
    index: number,
    delimChar: '*' | '_',
): { delimLen: 1 | 2 | 3; inner: string; endIndex: number } | undefined {
    const isUnderscore = delimChar === '_';
    if (isUnderscore && isWordChar(text[index - 1])) {
        return undefined;
    }

    const candidates: Array<1 | 2 | 3> = [3, 2, 1];
    for (let c = 0; c < candidates.length; c += 1) {
        const delimLen = candidates[c];
        if (delimLen !== undefined) {
            const delim = delimChar.repeat(delimLen);
            const startsExact = delimLen === 1
                ? text[index] === delimChar && text[index + 1] !== delimChar
                : text.startsWith(delim, index);

            if (startsExact && !/\s/.test(text[index + delimLen] ?? '')) {
                const closeIdx = findClosingDelimiter(
                    text,
                    delimChar,
                    delimLen,
                    index + delimLen,
                    isUnderscore,
                );
                if (closeIdx !== -1) {
                    return {
                        delimLen,
                        inner: text.slice(index + delimLen, closeIdx),
                        endIndex: closeIdx + delimLen,
                    };
                }
            }
        }
    }

    return undefined;
}

function parseLinkAt(
    text: string,
    startIndex: number,
): { label: string; href: string; endIndex: number } | undefined {
    let bracketDepth = 0;
    let labelEnd = -1;

    for (let i = startIndex; i < text.length; i += 1) {
        const ch = text[i];
        if (ch === '\\' && i + 1 < text.length) {
            i += 1;
        } else if (ch === '[') {
            bracketDepth += 1;
        } else if (ch === ']') {
            bracketDepth -= 1;
            if (bracketDepth === 0) {
                labelEnd = i;
                break;
            }
        }
    }

    if (labelEnd <= startIndex + 1 || text[labelEnd + 1] !== '(') {
        return undefined;
    }

    const urlStart = labelEnd + 2;
    let parenDepth = 1;
    let urlEnd = -1;
    for (let i = urlStart; i < text.length; i += 1) {
        const ch = text[i];
        if (ch === '\\' && i + 1 < text.length) {
            i += 1;
        } else if (ch === '(') {
            parenDepth += 1;
        } else if (ch === ')') {
            parenDepth -= 1;
            if (parenDepth === 0) {
                urlEnd = i;
                break;
            }
        }
    }
    if (urlEnd === -1) {
        return undefined;
    }

    const label = text.slice(startIndex + 1, labelEnd);
    const href = text.slice(urlStart, urlEnd).trim();
    if (!isSafeHttpUrl(href)) {
        return undefined;
    }

    return {
        label,
        href,
        endIndex: urlEnd + 1,
    };
}

export function parseInlineMarkdown(
    text: string,
    keyPrefix = 'in',
    depth = 0,
    allowLinks = true,
): MarkdownInline[] {
    if (depth >= MAX_INLINE_DEPTH) {
        return text.length > 0 ? [{ type: 'text', key: `${keyPrefix}-t0`, value: text }] : [];
    }

    const nodes: MarkdownInline[] = [];
    let buffer = '';
    let nodeCounter = 0;

    const flushText = () => {
        if (buffer.length > 0) {
            nodes.push({
                type: 'text',
                key: `${keyPrefix}-t${nodeCounter}`,
                value: buffer,
            });
            nodeCounter += 1;
            buffer = '';
        }
    };

    let i = 0;
    while (i < text.length) {
        const ch = text[i];

        const nextCh = text[i + 1];
        if (ch === '\\' && nextCh !== undefined && ESCAPABLE_CHARS.has(nextCh)) {
            buffer += nextCh;
            i += 2;
        } else if (ch === '`') {
            const codeSpan = findCodeSpanEnd(text, i);
            if (codeSpan) {
                flushText();
                nodes.push({
                    type: 'code',
                    key: `${keyPrefix}-c${nodeCounter}`,
                    value: codeSpan.content,
                });
                nodeCounter += 1;
                i = codeSpan.endIndex;
            } else {
                while (i < text.length && text[i] === '`') {
                    buffer += '`';
                    i += 1;
                }
            }
        } else if (ch === '[' && allowLinks) {
            const link = parseLinkAt(text, i);
            if (link) {
                flushText();
                const linkKey = `${keyPrefix}-l${nodeCounter}`;
                nodeCounter += 1;
                nodes.push({
                    type: 'link',
                    key: linkKey,
                    href: link.href,
                    children: parseInlineMarkdown(link.label, linkKey, depth + 1, false),
                });
                i = link.endIndex;
            } else {
                buffer += ch;
                i += 1;
            }
        } else if (ch === '*' || ch === '_') {
            const match = matchEmphasisAt(text, i, ch);
            if (match) {
                flushText();
                const nodeKey = `${keyPrefix}-m${nodeCounter}`;
                nodeCounter += 1;
                if (match.delimLen === 3) {
                    const emKey = `${nodeKey}-em`;
                    nodes.push({
                        type: 'strong',
                        key: nodeKey,
                        children: [{
                            type: 'em',
                            key: emKey,
                            children: parseInlineMarkdown(
                                match.inner,
                                emKey,
                                depth + 1,
                                allowLinks,
                            ),
                        }],
                    });
                } else {
                    nodes.push({
                        type: match.delimLen === 2 ? 'strong' : 'em',
                        key: nodeKey,
                        children: parseInlineMarkdown(
                            match.inner,
                            nodeKey,
                            depth + 1,
                            allowLinks,
                        ),
                    });
                }
                i = match.endIndex;
            } else {
                buffer += ch;
                i += 1;
            }
        } else {
            buffer += ch;
            i += 1;
        }
    }

    flushText();
    return nodes;
}

export function parseDrefSummaryMarkdown(value: string | null | undefined): MarkdownBlock[] {
    if (isNotDefined(value)) {
        return [];
    }

    const normalized = unwrapOuterCodeFence(value.replace(/\r\n?/g, '\n'));
    if (normalized.length === 0) {
        return [];
    }

    const rawLines = normalized.split('\n');
    const blocks: MarkdownBlock[] = [];
    let blockCounter = 0;

    let paragraphLines: string[] = [];
    let activeListType: 'unordered-list' | 'ordered-list' | undefined;
    let activeOrderedStart = 1;
    let activeListItems: string[] = [];

    const nextKey = (prefix: string) => {
        const key = `${prefix}-${blockCounter}`;
        blockCounter += 1;
        return key;
    };

    const flushParagraph = () => {
        if (paragraphLines.length === 0) {
            return;
        }
        const blockKey = nextKey('p');
        blocks.push({
            type: 'paragraph',
            key: blockKey,
            lines: paragraphLines.map((line, idx) => ({
                key: `${blockKey}-l${idx}`,
                content: parseInlineMarkdown(line, `${blockKey}-l${idx}`),
            })),
        });
        paragraphLines = [];
    };

    const flushList = () => {
        if (!activeListType || activeListItems.length === 0) {
            activeListType = undefined;
            activeListItems = [];
            return;
        }
        const blockKey = nextKey(activeListType === 'unordered-list' ? 'ul' : 'ol');
        const items = activeListItems.map((itemText, idx) => ({
            key: `${blockKey}-i${idx}`,
            content: parseInlineMarkdown(itemText, `${blockKey}-i${idx}`),
        }));
        if (activeListType === 'ordered-list') {
            blocks.push({
                type: 'ordered-list',
                key: blockKey,
                start: activeOrderedStart,
                items,
            });
        } else {
            blocks.push({
                type: 'unordered-list',
                key: blockKey,
                items,
            });
        }
        activeListType = undefined;
        activeOrderedStart = 1;
        activeListItems = [];
    };

    for (let i = 0; i < rawLines.length; i += 1) {
        const line = (rawLines[i] ?? '').replace(BLOCKQUOTE_PREFIX_RE, '');

        if (/^[ \t]*$/.test(line)) {
            flushParagraph();
            if (activeListType) {
                let nextNonBlankLine: string | undefined;
                for (let j = i + 1; j < rawLines.length; j += 1) {
                    const candidate = (rawLines[j] ?? '').replace(BLOCKQUOTE_PREFIX_RE, '');
                    if (!/^[ \t]*$/.test(candidate)) {
                        nextNonBlankLine = candidate;
                        break;
                    }
                }
                const continuesSameList = nextNonBlankLine !== undefined && (
                    (activeListType === 'unordered-list' && UNORDERED_LIST_RE.test(nextNonBlankLine))
                    || (activeListType === 'ordered-list' && ORDERED_LIST_RE.test(nextNonBlankLine))
                );
                if (!continuesSameList) {
                    flushList();
                }
            }
        } else {
            const setextMatch = paragraphLines.length === 1
                ? SETEXT_HEADING_RE.exec(line)
                : null;

            if (setextMatch && setextMatch[1] !== undefined) {
                const headingText = (paragraphLines[0] ?? '').trim();
                paragraphLines = [];
                if (headingText.length > 0) {
                    const blockKey = nextKey('h');
                    blocks.push({
                        type: 'heading',
                        key: blockKey,
                        level: setextMatch[1].startsWith('=') ? 1 : 2,
                        content: parseInlineMarkdown(headingText, blockKey),
                    });
                }
            } else if (THEMATIC_BREAK_RE.test(line)) {
                flushParagraph();
                flushList();
            } else {
                const atxMatch = ATX_HEADING_RE.exec(line);
                if (atxMatch && atxMatch[1] !== undefined && atxMatch[2] !== undefined) {
                    const headingText = atxMatch[2].replace(/[ \t]+#+[ \t]*$/, '').trim();
                    flushParagraph();
                    flushList();
                    if (headingText.length > 0) {
                        const blockKey = nextKey('h');
                        blocks.push({
                            type: 'heading',
                            key: blockKey,
                            level: atxMatch[1].length as MarkdownHeadingLevel,
                            content: parseInlineMarkdown(headingText, blockKey),
                        });
                    }
                } else {
                    const ulMatch = UNORDERED_LIST_RE.exec(line);
                    const olMatch = ulMatch ? null : ORDERED_LIST_RE.exec(line);

                    if (ulMatch && ulMatch[1] !== undefined) {
                        flushParagraph();
                        if (activeListType && activeListType !== 'unordered-list') {
                            flushList();
                        }
                        activeListType = 'unordered-list';
                        activeListItems.push(ulMatch[1].trim());
                    } else if (olMatch && olMatch[1] !== undefined && olMatch[2] !== undefined) {
                        flushParagraph();
                        if (activeListType && activeListType !== 'ordered-list') {
                            flushList();
                        }
                        if (activeListType !== 'ordered-list') {
                            activeOrderedStart = Number.parseInt(olMatch[1], 10);
                        }
                        activeListType = 'ordered-list';
                        activeListItems.push(olMatch[2].trim());
                    } else if (
                        activeListType
                        && activeListItems.length > 0
                        && CONTINUATION_LINE_RE.test(line)
                    ) {
                        const lastIdx = activeListItems.length - 1;
                        activeListItems[lastIdx] = `${activeListItems[lastIdx]} ${line.trim()}`;
                    } else {
                        flushList();
                        paragraphLines.push(line.trimEnd());
                    }
                }
            }
        }
    }

    flushParagraph();
    flushList();

    return blocks;
}

export function getMinHeadingLevel(
    blocks: MarkdownBlock[],
): MarkdownHeadingLevel | undefined {
    let minLevel: MarkdownHeadingLevel | undefined;
    blocks.forEach((block) => {
        if (block.type === 'heading') {
            if (isNotDefined(minLevel) || block.level < minLevel) {
                minLevel = block.level;
            }
        }
    });
    return minLevel;
}

export function resolveHeadingLevel(
    level: MarkdownHeadingLevel,
    minLevel: MarkdownHeadingLevel,
    baseLevel: MarkdownHeadingLevel,
): MarkdownHeadingLevel {
    const offset = Math.max(0, level - minLevel);
    return Math.min(6, baseLevel + offset) as MarkdownHeadingLevel;
}
