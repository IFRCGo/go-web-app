export function stripSummaryHeadings(text: string) {
    return text.replace(/^ {0,3}#{1,6}[ \t]+/gm, '');
}
