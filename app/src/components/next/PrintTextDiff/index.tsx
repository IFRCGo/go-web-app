import {
    PrintDescription,
    type PrintDiffSegment,
    PrintDiffText,
} from '@ifrc-go/ui/next/print';
import DiffMatchPatch from 'diff-match-patch';

const diffMatch = new DiffMatchPatch();

const diffTypeToSegmentType: Record<number, PrintDiffSegment['type']> = {
    [DiffMatchPatch.DIFF_INSERT]: 'added',
    [DiffMatchPatch.DIFF_DELETE]: 'removed',
    [DiffMatchPatch.DIFF_EQUAL]: 'same',
};

function getTextDiffSegments(
    value: string | null | undefined,
    prevValue: string | null | undefined,
): PrintDiffSegment[] {
    const diffs = diffMatch.diff_main(prevValue ?? '', value ?? '');
    diffMatch.diff_cleanupSemantic(diffs);

    return diffs.map(([diffType, text]) => ({
        type: diffTypeToSegmentType[diffType] ?? 'same',
        text,
    }));
}

interface Props {
    value: string | null | undefined;
    /** Shows the changes against the previous value word by word */
    withDiffView: boolean | undefined;
    prevValue: string | null | undefined;
    /**
     * Flows as text, for a label, a heading or a list item; otherwise it is
     * a paragraph (PrintDescription)
     */
    inline?: boolean;
}

/**
 * Text of an export that can show its word-level changes against the
 * previous version (the EAP exports' diff view), computed here with
 * diff-match-patch and drawn by the print family
 */
function PrintTextDiff(props: Props) {
    const {
        value,
        withDiffView,
        prevValue,
        inline,
    } = props;

    if (!withDiffView) {
        return inline ? (value ?? null) : <PrintDescription value={value} />;
    }

    const segments = getTextDiffSegments(value, prevValue);

    return inline
        ? <PrintDiffText segments={segments} />
        : <PrintDescription segments={segments} />;
}

export default PrintTextDiff;
