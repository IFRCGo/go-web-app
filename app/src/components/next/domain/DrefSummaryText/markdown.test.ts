import {
    describe,
    expect,
    test,
} from 'vitest';

import {
    getMinHeadingLevel,
    parseDrefSummaryMarkdown,
    parseInlineMarkdown,
    resolveHeadingLevel,
} from './markdown';

describe('parseDrefSummaryMarkdown', () => {
    test('returns empty list for undefined, null, and whitespace', () => {
        expect(parseDrefSummaryMarkdown(undefined)).toEqual([]);
        expect(parseDrefSummaryMarkdown(null)).toEqual([]);
        expect(parseDrefSummaryMarkdown('   \n\t  ')).toEqual([]);
    });

    test('parses ATX headings from the staging DREF situational overview bug', () => {
        const input = [
            '### Humanitarian Summary: DREF Operation MDRAR026 - Flood Response in Argentina',
            '#### Situational Overview',
            '',
            'Heavy rainfall caused severe flooding affecting 1,500 households.',
        ].join('\n');

        const blocks = parseDrefSummaryMarkdown(input);
        expect(blocks).toHaveLength(3);

        expect(blocks[0]).toMatchObject({
            type: 'heading',
            level: 3,
            content: [{
                type: 'text',
                value: 'Humanitarian Summary: DREF Operation MDRAR026 - Flood Response in Argentina',
            }],
        });

        expect(blocks[1]).toMatchObject({
            type: 'heading',
            level: 4,
            content: [{
                type: 'text',
                value: 'Situational Overview',
            }],
        });

        expect(blocks[2]).toMatchObject({
            type: 'paragraph',
            lines: [{
                content: [{
                    type: 'text',
                    value: 'Heavy rainfall caused severe flooding affecting 1,500 households.',
                }],
            }],
        });
    });

    test('preserves plain multi-paragraph summaries separated by blank lines', () => {
        const input = [
            'First paragraph describing the flood impact.',
            '',
            'Second paragraph describing National Society mobilization.',
        ].join('\n');

        const blocks = parseDrefSummaryMarkdown(input);
        expect(blocks).toHaveLength(2);
        expect(blocks[0]?.type).toBe('paragraph');
        expect(blocks[1]?.type).toBe('paragraph');
    });

    test('preserves single line breaks inside a paragraph', () => {
        const input = 'Line one.\nLine two.';
        const blocks = parseDrefSummaryMarkdown(input);

        expect(blocks).toHaveLength(1);
        expect(blocks[0]).toMatchObject({
            type: 'paragraph',
            lines: [
                { content: [{ type: 'text', value: 'Line one.' }] },
                { content: [{ type: 'text', value: 'Line two.' }] },
            ],
        });
    });

    test('strips optional closing hashes and ignores non-heading hash tokens', () => {
        const input = [
            '## Summary ###',
            '',
            '#1 priority is shelter support for C# teams.',
        ].join('\n');

        const blocks = parseDrefSummaryMarkdown(input);
        expect(blocks).toHaveLength(2);
        expect(blocks[0]).toMatchObject({
            type: 'heading',
            level: 2,
            content: [{ type: 'text', value: 'Summary' }],
        });
        expect(blocks[1]).toMatchObject({
            type: 'paragraph',
            lines: [{
                content: [{ type: 'text', value: '#1 priority is shelter support for C# teams.' }],
            }],
        });
    });

    test('parses unordered and ordered lists with continuation lines', () => {
        const input = [
            '- **1,200 people** displaced',
            '  across three districts',
            '* Clean water kits distributed',
            '',
            '1. Needs assessment completed',
            '2. Emergency shelter deployed',
        ].join('\n');

        const blocks = parseDrefSummaryMarkdown(input);
        expect(blocks).toHaveLength(2);
        expect(blocks[0]).toMatchObject({
            type: 'unordered-list',
            items: [
                {
                    content: [
                        { type: 'strong', children: [{ type: 'text', value: '1,200 people' }] },
                        { type: 'text', value: ' displaced across three districts' },
                    ],
                },
                {
                    content: [{ type: 'text', value: 'Clean water kits distributed' }],
                },
            ],
        });
        expect(blocks[1]).toMatchObject({
            type: 'ordered-list',
            items: [
                { content: [{ type: 'text', value: 'Needs assessment completed' }] },
                { content: [{ type: 'text', value: 'Emergency shelter deployed' }] },
            ],
        });
    });

    test('does not misparse a 4-digit year at line start as an ordered list', () => {
        const blocks = parseDrefSummaryMarkdown('2026. The floods affected coastal towns.');
        expect(blocks).toHaveLength(1);
        expect(blocks[0]?.type).toBe('paragraph');
    });

    test('unwraps outer markdown code fences and strips blockquote prefixes', () => {
        const input = [
            '```markdown',
            '> ### Overview',
            '> Response underway.',
            '```',
        ].join('\n');

        const blocks = parseDrefSummaryMarkdown(input);
        expect(blocks).toHaveLength(2);
        expect(blocks[0]).toMatchObject({
            type: 'heading',
            level: 3,
            content: [{ type: 'text', value: 'Overview' }],
        });
        expect(blocks[1]).toMatchObject({
            type: 'paragraph',
            lines: [{ content: [{ type: 'text', value: 'Response underway.' }] }],
        });
    });

    test('supports setext headings and drops thematic breaks', () => {
        const input = [
            'Operation Summary',
            '---',
            'Body paragraph.',
            '',
            '---',
            '',
            'Next paragraph.',
        ].join('\n');

        const blocks = parseDrefSummaryMarkdown(input);
        expect(blocks.map((b) => b.type)).toEqual(['heading', 'paragraph', 'paragraph']);
        expect(blocks[0]).toMatchObject({
            type: 'heading',
            level: 2,
            content: [{ type: 'text', value: 'Operation Summary' }],
        });
    });
});

describe('parseInlineMarkdown', () => {
    test('parses strong, emphasis, nested emphasis, and inline code', () => {
        const nodes = parseInlineMarkdown(
            '**Bold**, *italic*, ***both***, **bold *nested***, and `MDRAR026`.',
        );
        expect(nodes).toMatchObject([
            { type: 'strong', children: [{ type: 'text', value: 'Bold' }] },
            { type: 'text', value: ', ' },
            { type: 'em', children: [{ type: 'text', value: 'italic' }] },
            { type: 'text', value: ', ' },
            {
                type: 'strong',
                children: [{ type: 'em', children: [{ type: 'text', value: 'both' }] }],
            },
            { type: 'text', value: ', ' },
            {
                type: 'strong',
                children: [
                    { type: 'text', value: 'bold ' },
                    { type: 'em', children: [{ type: 'text', value: 'nested' }] },
                ],
            },
            { type: 'text', value: ', and ' },
            { type: 'code', value: 'MDRAR026' },
            { type: 'text', value: '.' },
        ]);
    });

    test('preserves snake_case identifiers and arithmetic asterisks', () => {
        const nodes = parseInlineMarkdown('Code MDR_AR_026 used 5 * 3 = 15 kits.');
        expect(nodes).toEqual([
            { type: 'text', key: 'in-t0', value: 'Code MDR_AR_026 used 5 * 3 = 15 kits.' },
        ]);
    });

    test('allows https links and rejects javascript links', () => {
        const safe = parseInlineMarkdown('See [IFRC GO](https://go.ifrc.org) for details.');
        expect(safe).toMatchObject([
            { type: 'text', value: 'See ' },
            {
                type: 'link',
                href: 'https://go.ifrc.org',
                children: [{ type: 'text', value: 'IFRC GO' }],
            },
            { type: 'text', value: ' for details.' },
        ]);

        const unsafe = parseInlineMarkdown('Ignore [bad](javascript:alert(1)).');
        expect(unsafe).toEqual([
            { type: 'text', key: 'in-t0', value: 'Ignore [bad](javascript:alert(1)).' },
        ]);
    });
});

describe('heading level resolution', () => {
    test('maps relative heading hierarchy under the parent container level', () => {
        const blocks = parseDrefSummaryMarkdown('### Title\n#### Section\n##### Detail');
        const minLevel = getMinHeadingLevel(blocks);
        expect(minLevel).toBe(3);

        expect(resolveHeadingLevel(3, 3, 4)).toBe(4);
        expect(resolveHeadingLevel(4, 3, 4)).toBe(5);
        expect(resolveHeadingLevel(5, 3, 4)).toBe(6);
        expect(resolveHeadingLevel(6, 3, 4)).toBe(6);
        expect(resolveHeadingLevel(3, 3, 6)).toBe(6);
    });

    test('keeps loose ordered lists contiguous and preserves non-1 start ordinals', () => {
        const loose = [
            '1. **First**: item one.',
            '',
            '2. **Second**: item two.',
            '',
            '3. **Third**: item three.',
        ].join('\n');
        const looseBlocks = parseDrefSummaryMarkdown(loose);
        expect(looseBlocks).toHaveLength(1);
        expect(looseBlocks[0]).toMatchObject({
            type: 'ordered-list',
            start: 1,
            items: [
                { content: [{ type: 'strong' }, { type: 'text', value: ': item one.' }] },
                { content: [{ type: 'strong' }, { type: 'text', value: ': item two.' }] },
                { content: [{ type: 'strong' }, { type: 'text', value: ': item three.' }] },
            ],
        });

        const offset = '5. Fifth item\n6. Sixth item';
        const offsetBlocks = parseDrefSummaryMarkdown(offset);
        expect(offsetBlocks).toHaveLength(1);
        expect(offsetBlocks[0]).toMatchObject({
            type: 'ordered-list',
            start: 5,
            items: [
                { content: [{ type: 'text', value: 'Fifth item' }] },
                { content: [{ type: 'text', value: 'Sixth item' }] },
            ],
        });

        const interrupted = [
            '1. Phase one:',
            '   - Action A',
            '2. Phase two:',
            '   - Action B',
        ].join('\n');
        const interruptedBlocks = parseDrefSummaryMarkdown(interrupted);
        expect(interruptedBlocks).toHaveLength(4);
        expect(interruptedBlocks[0]).toMatchObject({ type: 'ordered-list', start: 1 });
        expect(interruptedBlocks[2]).toMatchObject({ type: 'ordered-list', start: 2 });
    });

    test('supports balanced parentheses in link URLs and prevents nested links', () => {
        const wiki = parseInlineMarkdown(
            '[Flood report](https://en.wikipedia.org/wiki/Flood_(Argentina))',
        );
        expect(wiki).toMatchObject([{
            type: 'link',
            href: 'https://en.wikipedia.org/wiki/Flood_(Argentina)',
            children: [{ type: 'text', value: 'Flood report' }],
        }]);

        const nested = parseInlineMarkdown('[outer [inner](https://a.example)](https://b.example)');
        expect(nested).toMatchObject([{
            type: 'link',
            href: 'https://b.example',
            children: [{ type: 'text', value: 'outer [inner](https://a.example)' }],
        }]);
    });

    test('skips inline code spans during emphasis matching and supports double backticks', () => {
        const emWithCode = parseInlineMarkdown('*em with `code*inside` end*');
        expect(emWithCode).toMatchObject([{
            type: 'em',
            children: [
                { type: 'text', value: 'em with ' },
                { type: 'code', value: 'code*inside' },
                { type: 'text', value: ' end' },
            ],
        }]);

        const doubleTicks = parseInlineMarkdown('``double `backtick` code``');
        expect(doubleTicks).toMatchObject([{
            type: 'code',
            value: 'double `backtick` code',
        }]);
    });
});
