import {
    describe,
    expect,
    test,
} from 'vitest';

import { stripSummaryHeadings } from './summary';

describe('stripSummaryHeadings', () => {
    test('keeps the titles and line breaks of generated summaries', () => {
        expect(stripSummaryHeadings('### Flood response\r\n#### Overview\n\nRoad #3'))
            .toBe('Flood response\r\nOverview\n\nRoad #3');
    });

    test('handles one to six hashes and up to three spaces of indentation', () => {
        expect(stripSummaryHeadings('# Response\n   ######\tNeeds')).toBe('Response\nNeeds');
    });

    test('preserves identifiers, inline hashes, indented code and empty text', () => {
        const text = '#123\nArea ## 2\n####### Notes\n    ### code';
        expect(stripSummaryHeadings(text)).toBe(text);
        expect(stripSummaryHeadings('')).toBe('');
    });
});
