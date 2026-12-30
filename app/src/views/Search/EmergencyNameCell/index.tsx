import { InlineView } from '@ifrc-go/ui/next';

import SeverityIndicator from '#components/next/domain/SeverityIndicator';
import Link from '#components/next/Link';

export interface Props {
    emergencyId: number;
    emergencyName: string;
    severityLevel: number;
    severityLabel: string;
}

/** An emergency's name, linked to its page, after its severity colour */
function EmergencyNameCell(props: Props) {
    const {
        emergencyId,
        emergencyName,
        severityLevel,
        severityLabel,
    } = props;

    return (
        <InlineView
            before={(
                <SeverityIndicator
                    level={severityLevel}
                    label={severityLabel}
                />
            )}
            spacing="xs"
            wrapBreakpoint="none"
        >
            <Link
                to="emergenciesLayout"
                urlParams={{ emergencyId }}
                variant="underline"
            >
                {emergencyName}
            </Link>
        </InlineView>
    );
}

export default EmergencyNameCell;
