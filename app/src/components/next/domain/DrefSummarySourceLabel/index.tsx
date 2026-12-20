import { useTranslation } from '@ifrc-go/ui/hooks';
import { Description } from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';
import { isNotDefined } from '@togglecorp/fujs';

import {
    DREF_SUMMARY_SOURCE_FINAL_REPORT,
    DREF_SUMMARY_SOURCE_OPERATIONAL_UPDATE,
    type DrefSummarySource,
} from '#utils/domain/emergency';

import i18n from './i18n.json';

interface Props {
    // NOTE: regenerated from the latest approved revision, so the caption must
    // name that revision rather than always the application
    source: DrefSummarySource | undefined;
    /** Localised name of the field the summary was built from */
    section: string;
}

/** Names the DREF revision and field an AI summary was built from */
function DrefSummarySourceLabel(props: Props) {
    const {
        source,
        section,
    } = props;

    const strings = useTranslation(i18n);

    if (isNotDefined(source)) {
        return null;
    }

    let sourceName = strings.drefSummarySourceLabelApplication;
    if (source === DREF_SUMMARY_SOURCE_OPERATIONAL_UPDATE) {
        sourceName = strings.drefSummarySourceLabelOperationalUpdate;
    } else if (source === DREF_SUMMARY_SOURCE_FINAL_REPORT) {
        sourceName = strings.drefSummarySourceLabelFinalReport;
    }

    return (
        <Description
            textSize="sm"
            variant="light"
        >
            {resolveToString(
                strings.drefSummarySourceLabelTemplate,
                { source: sourceName, section },
            )}
        </Description>
    );
}

export default DrefSummarySourceLabel;
