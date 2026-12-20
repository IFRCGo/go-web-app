import { InformationLineIcon } from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Description,
    Section,
} from '@ifrc-go/ui/next';

import i18n from './i18n.json';

interface Props {
    /** Uses the plural wording when the note covers more than one summary */
    multiple?: boolean;
}

/** Says that the summaries above were written with the help of AI */
function DrefSummaryDisclaimer(props: Props) {
    const { multiple = false } = props;
    const strings = useTranslation(i18n);

    return (
        <Section surface="contrast">
            <Description
                variant="light"
                textSize="sm"
                icon={<InformationLineIcon />}
            >
                {multiple
                    ? strings.drefSummaryDisclaimerMultiple
                    : strings.drefSummaryDisclaimerSingle}
            </Description>
        </Section>
    );
}

export default DrefSummaryDisclaimer;
