/** A run of text of a word-level diff: added in the new text, removed from the old, or the same */
export interface PrintDiffSegment {
    type: 'added' | 'removed' | 'same';
    text: string;
}

/** True when the segments hold no text at all, as for a missing value without a previous one */
export function isEmptyDiff(segments: PrintDiffSegment[]) {
    return segments.every(({ text }) => text.length === 0);
}
