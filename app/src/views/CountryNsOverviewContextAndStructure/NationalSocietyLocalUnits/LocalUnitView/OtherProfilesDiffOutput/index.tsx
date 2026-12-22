import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DataDisplay,
    Section,
} from '@ifrc-go/ui/next';

import { isChanged } from '../../common';
import { type PartialLocalUnits } from '../../LocalUnitsFormModal/schema';

import i18n from './i18n.json';

type OtherProfile = NonNullable<
    NonNullable<PartialLocalUnits['health']>['other_profiles']
>[number];

interface Props {
    newValue: OtherProfile;
    oldValue: OtherProfile | undefined;
}

function OtherProfilesDiffOutput(props: Props) {
    const {
        newValue,
        oldValue,
    } = props;

    const strings = useTranslation(i18n);

    return (
        <Section
            surface="contrast"
            layout="grid"
        >
            {isChanged(newValue?.position, oldValue?.position) && (
                <DataDisplay
                    value={newValue.position}
                    valueType="text"
                    label={strings.otherProfilePositionOutputLabel}
                    variant="strong-value"
                />
            )}
            {isChanged(newValue?.number, oldValue?.number) && (
                <DataDisplay
                    value={newValue.number}
                    valueType="number"
                    label={strings.otherProfileNumberOutputLabel}
                    variant="strong-value"
                />
            )}
        </Section>
    );
}

export default OtherProfilesDiffOutput;
