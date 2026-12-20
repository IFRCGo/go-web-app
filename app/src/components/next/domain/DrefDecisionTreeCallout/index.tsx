import { useTranslation } from '@ifrc-go/ui/hooks';
import { Card } from '@ifrc-go/ui/next';

import DrefDecisionTreeButton from '../DrefDecisionTreeButton';

import i18n from './i18n.json';

/** Points to the DREF Decision Tree for those unsure which DREF application fits */
function DrefDecisionTreeCallout() {
    const strings = useTranslation(i18n);

    return (
        <Card
            heading={strings.drefDecisionTreeCalloutHeading}
            actions={<DrefDecisionTreeButton />}
            withoutHeaderBorder
            withCenteredContent
        >
            {strings.drefDecisionTreeCalloutDescription}
        </Card>
    );
}

export default DrefDecisionTreeCallout;
