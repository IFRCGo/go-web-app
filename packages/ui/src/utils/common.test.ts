import { isNotDefined } from '@togglecorp/fujs';
import {
    afterEach,
    describe,
    expect,
    test,
    vi,
} from 'vitest';

import {
    addNumDaysToDate,
    addNumMonthsToDate,
    ceilToEndOfMonth,
    denormalizeList,
    formatDate,
    formatNumber,
    getWordCount,
    splitList,
    trimToWordLimit,
} from './common';

test('Split list', () => {
    const list1 = [1, 2, 3, undefined, 2, 3, 5, 6, undefined, 10];
    const separatedList1Expected = [
        [1, 2, 3],
        [2, 3, 5, 6],
        [10],
    ];
    const separatedList1Result = splitList(list1, isNotDefined);
    expect(separatedList1Result).toEqual(separatedList1Expected);

    const list2 = [undefined, 1, 2, 3];
    const separatedList2Expected = [
        [1, 2, 3],
    ];
    const separatedList2Result = splitList(list2, isNotDefined);
    expect(separatedList2Result).toEqual(separatedList2Expected);

    const list3 = [undefined, 1, 2, 3, undefined];
    const separatedList3Expected = [
        [1, 2, 3],
    ];
    const separatedList3Result = splitList(list3, isNotDefined);
    expect(separatedList3Result).toEqual(separatedList3Expected);

    const list4 = [
        undefined, undefined, 1, 2, 3,
        undefined, 6, 8,
        undefined, 10,
        undefined, 13, 1, 2, 3, undefined];
    const separatedList4Expected = [
        [1, 2, 3],
        [6, 8],
        [10],
        [13, 1, 2, 3],
    ];
    const separatedList4Result = splitList(list4, isNotDefined);
    expect(separatedList4Result).toEqual(separatedList4Expected);

    const list5 = [1, 2, 3, undefined, undefined, undefined, 2];
    const separatedList5Expected = [
        [1, 2, 3],
        [2],
    ];
    const separatedList5Result = splitList(list5, isNotDefined);
    expect(separatedList5Result).toEqual(separatedList5Expected);

    const list6 = [1, 2, 3];
    const separatedList6Expected = [
        [1, 2, 3],
    ];
    const separatedList6Result = splitList(list6, isNotDefined);
    expect(separatedList6Result).toEqual(separatedList6Expected);
});

test('Denormalize List', () => {
    const list = [{
        id: 1,
        country: 'Nepal',
        districts: [1, 2, 3],
    }, {
        id: 2,
        country: 'Afghanistan',
        districts: [1, 2, 3, 4, 5],
    }];
    const expected = [
        {
            id: 1,
            country: 'Nepal',
            district: 1,
        },
        {
            id: 1,
            country: 'Nepal',
            district: 2,
        },
        {
            id: 1,
            country: 'Nepal',
            district: 3,
        },
        {
            id: 2,
            country: 'Afghanistan',
            district: 1,
        },
        {
            id: 2,
            country: 'Afghanistan',
            district: 2,
        },
        {
            id: 2,
            country: 'Afghanistan',
            district: 3,
        },
        {
            id: 2,
            country: 'Afghanistan',
            district: 4,
        },
        {
            id: 2,
            country: 'Afghanistan',
            district: 5,
        },
    ];
    const result = denormalizeList(
        list,
        (li) => li.districts,
        (li, sli) => ({ id: li.id, country: li.country, district: sli }),
    );
    expect(result).toEqual(expected);

    interface User {
        id: number;
        name: string;
    }

    interface Post {
        id: number;
        userId: number;
        title: string;
    }

    const users: User[] = [
        { id: 1, name: 'Alice' },
        { id: 2, name: 'Bob' },
    ];

    const posts: Post[] = [
        { id: 1, userId: 1, title: 'Post by Alice 1' },
        { id: 2, userId: 1, title: 'Post by Alice 2' },
        { id: 3, userId: 2, title: 'Post by Bob 1' },
    ];

    const userToPostsSelector = (user: User) => posts.filter((post) => post.userId === user.id);
    const combineUserAndPost = (user: User, post: Post) => ({
        userId: user.id,
        userName: user.name,
        postId: post.id,
        postTitle: post.title,
    });

    const denormalizedData = denormalizeList(users, userToPostsSelector, combineUserAndPost);

    expect(denormalizedData).toEqual([
        {
            userId: 1, userName: 'Alice', postId: 1, postTitle: 'Post by Alice 1',
        },
        {
            userId: 1, userName: 'Alice', postId: 2, postTitle: 'Post by Alice 2',
        },
        {
            userId: 2, userName: 'Bob', postId: 3, postTitle: 'Post by Bob 1',
        },
    ]);

    const userToPostsSelectorTwo = () => [];
    const combineUserAndPostTwo = () => ({});

    const denormalizedData2 = denormalizeList(users, userToPostsSelectorTwo, combineUserAndPostTwo);
    expect(denormalizedData2).toEqual([]);

    const capitalizePostTitle = (user: User, post: Post) => ({
        userId: user.id, userName: user.name, postId: post.id, postTitle: post.title.toUpperCase(),
    });

    const denormalizedData3 = denormalizeList(users, userToPostsSelector, capitalizePostTitle);
    expect(denormalizedData3).toEqual([
        {
            userId: 1, userName: 'Alice', postId: 1, postTitle: 'POST BY ALICE 1',
        },
        {
            userId: 1, userName: 'Alice', postId: 2, postTitle: 'POST BY ALICE 2',
        },
        {
            userId: 2, userName: 'Bob', postId: 3, postTitle: 'POST BY BOB 1',
        },
    ]);
});

test('Get word count', () => {
    expect(getWordCount(undefined)).toBe(0);
    expect(getWordCount(null)).toBe(0);
    expect(getWordCount('')).toBe(0);
    expect(getWordCount('   \n  ')).toBe(0);
    expect(getWordCount('hello')).toBe(1);
    expect(getWordCount('  hello   world  ')).toBe(2);
    expect(getWordCount('hello\nworld\tagain')).toBe(3);
    expect(getWordCount('• one\n• two')).toBe(4);
});

test('Trim to word limit', () => {
    expect(trimToWordLimit(undefined, 5)).toBe(undefined);
    expect(trimToWordLimit('one two', 5)).toBe('one two');
    expect(trimToWordLimit('one two three', 3)).toBe('one two three');
    expect(trimToWordLimit('one two three', 2)).toBe('one two');
    expect(trimToWordLimit('  one   two   three  ', 2)).toBe('  one   two');
    expect(trimToWordLimit('one two three', 0)).toBe(undefined);
    expect(trimToWordLimit('one\ntwo\nthree', 2)).toBe('one\ntwo');
});

test('Format number as currency', () => {
    // previously threw: style 'currency' without a currency code
    expect(() => formatNumber(2400000, { currency: true, language: 'en' })).not.toThrow();
    expect(formatNumber(2400000, { currency: true, language: 'en' })).toContain('2,400,000');
    expect(formatNumber(2400000, { currency: true, language: 'en' })).toContain('CHF');
    expect(formatNumber(1500, { currency: 'USD', language: 'en' })).toBe('$1,500');
    expect(formatNumber(2400000, { currency: true, compact: true, language: 'en' })).toContain('2.4M');
});

test('Format number with unit', () => {
    // previously ignored: unit without style 'unit'
    expect(formatNumber(12, { unit: 'kilometer', language: 'en' })).toBe('12 km');
    expect(formatNumber(64, { unit: 'percent', language: 'en' })).toBe('64%');
});

function toDateOnly(date: Date | undefined) {
    return formatDate(date, 'yyyy-MM-dd');
}

describe.each([
    'America/Panama',
    'UTC',
    'Asia/Kathmandu',
])('Date-only strings in %s', (timeZone) => {
    afterEach(() => {
        vi.unstubAllEnvs();
    });

    test('Add number of months to date', () => {
        vi.stubEnv('TZ', timeZone);

        expect(toDateOnly(addNumMonthsToDate('2026-03-01', 3))).toEqual('2026-06-30');
        expect(toDateOnly(addNumMonthsToDate('2026-03-15', 3))).toEqual('2026-06-30');
        expect(toDateOnly(addNumMonthsToDate('2026-03-31', 3))).toEqual('2026-06-30');
        expect(toDateOnly(addNumMonthsToDate('2026-01-01', 1))).toEqual('2026-02-28');
    });

    test('Add number of days to date', () => {
        vi.stubEnv('TZ', timeZone);

        expect(toDateOnly(addNumDaysToDate('2026-03-01', 0))).toEqual('2026-03-01');
        expect(toDateOnly(addNumDaysToDate('2026-03-17', 45))).toEqual('2026-05-01');
    });

    test('Ceil to the end of month', () => {
        vi.stubEnv('TZ', timeZone);

        expect(toDateOnly(ceilToEndOfMonth('2026-03-01'))).toEqual('2026-03-31');
        expect(toDateOnly(ceilToEndOfMonth(addNumDaysToDate('2026-03-17', 45)))).toEqual('2026-05-31');
    });
});

test('Add number of days to date with time', () => {
    const date = new Date(2026, 2, 1, 15, 30);
    const nextDay = new Date(2026, 2, 2, 15, 30);

    expect(addNumDaysToDate(date, 1)).toEqual(nextDay);
    expect(addNumDaysToDate(date.toISOString(), 1)).toEqual(nextDay);
});

test('Add to invalid date', () => {
    expect(addNumDaysToDate('invalid', 1)).toBeUndefined();
    expect(addNumMonthsToDate('invalid', 1)).toBeUndefined();
});
