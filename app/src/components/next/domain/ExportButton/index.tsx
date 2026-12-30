import { DownloadTwoLineIcon } from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    NumberDisplay,
} from '@ifrc-go/ui/next';
import { resolveToComponent } from '@ifrc-go/ui/utils';

import i18n from './i18n.json';

interface Props {
    onClick: () => void;
    disabled?: boolean;
    /** Share of the export downloaded so far, from 0 to 1 */
    progress?: number;
    pendingExport: boolean;
    /** Number of records the export holds; nothing to export disables the button */
    totalCount: number | undefined;
}

/** Starts a CSV export of a list and shows its progress while it downloads */
function ExportButton(props: Props) {
    const {
        onClick,
        disabled,
        progress,
        pendingExport,
        totalCount = 0,
    } = props;

    const strings = useTranslation(i18n);

    const getLabel = () => {
        if (!pendingExport) {
            return strings.exportButtonLabel;
        }
        if (progress) {
            return resolveToComponent(
                strings.exportButtonDownloadingLabel,
                {
                    progress: (
                        <NumberDisplay
                            value={progress * 100}
                            formatOptions={{ maximumFractionDigits: 0 }}
                        />
                    ),
                },
            );
        }
        return strings.exportButtonPendingLabel;
    };

    return (
        <Button
            name={undefined}
            onClick={onClick}
            before={<DownloadTwoLineIcon />}
            disabled={totalCount < 1 || pendingExport || disabled}
        >
            {getLabel()}
        </Button>
    );
}

export default ExportButton;
