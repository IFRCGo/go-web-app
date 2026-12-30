import {
    ColorPreview,
    type ColorPreviewProps,
    Tooltip,
} from '@ifrc-go/ui/next';
import {
    isNotDefined,
    isTruthyString,
} from '@togglecorp/fujs';

import { disasterCategoryColorMap } from '#utils/constants';

const severityColorMap: Record<number, string | undefined> = disasterCategoryColorMap;

interface Props {
    /** The IFRC disaster category (severity level) */
    level: number | null | undefined;
    /** The name of the level, shown as a tooltip */
    label?: string | null;
    size?: ColorPreviewProps['size'];
}

/** The colour of an emergency's severity level, or nothing for an unknown level */
function SeverityIndicator(props: Props) {
    const {
        level,
        label,
        size,
    } = props;

    const color = isNotDefined(level) ? undefined : severityColorMap[level];
    if (isNotDefined(color)) {
        return null;
    }

    return (
        // NOTE: the tooltip belongs to its parent element, so the swatch gets one
        <span>
            <ColorPreview
                value={color}
                size={size}
            />
            {isTruthyString(label) && <Tooltip description={label} />}
        </span>
    );
}

export default SeverityIndicator;
