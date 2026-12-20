import { useOutletContext } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    DataDisplay,
    KeyFigure,
    Section,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    unique,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import { type components } from '#generated/types';
import { type CountryOutletContext } from '#utils/outletContext';

import OCACListItem from './OCACListItem';

import i18n from './i18n.json';

type AssessmentTypeEnum = components<'read'>['schemas']['AssessmentTypeEnum'];

const TYPE_BOCA = 1 satisfies AssessmentTypeEnum;
const TYPE_OCAC = 0 satisfies AssessmentTypeEnum;

function CountryNsCapacityStrengthening() {
    const strings = useTranslation(i18n);

    const { countryResponse, countryResponsePending } = useOutletContext<CountryOutletContext>();

    const ocacAssessments = countryResponse?.capacity?.filter(
        (item) => item.assessment_type === TYPE_OCAC,
    );

    const bocaAssessments = countryResponse?.capacity?.filter(
        (item) => item.assessment_type === TYPE_BOCA,
    );

    const uniqueLocalUnits = unique(
        bocaAssessments?.map(
            (bocaAssessment) => bocaAssessment.branch_name,
        ).filter(isDefined) ?? [],
    );

    const hasOcacAssessments = isDefined(ocacAssessments) && ocacAssessments.length > 0;
    const hasBocaAssessments = isDefined(bocaAssessments) && bocaAssessments.length > 0;

    const isEmpty = !hasOcacAssessments && !hasBocaAssessments;

    return (
        <Section
            heading={strings.countryNsCapacityStrengtheningHeading}
            description={strings.countryNsCapacityStrengtheningDescription}
            footerActions={!isEmpty ? (
                <DataDisplay
                    label={strings.moreDetailsLabel}
                    variant="plain"
                    value={(
                        <Link
                            href="https://data.ifrc.org/en/ocac"
                            external
                            variant="underline"
                        >
                            {strings.globalOCAC}
                        </Link>
                    )}
                />
            ) : undefined}
            pending={countryResponsePending}
            empty={isEmpty}
            layout="grid"
            layoutOptions={{ numPreferredColumns: 3 }}
        >
            {ocacAssessments?.map((capacity) => (
                <OCACListItem
                    key={capacity.id}
                    capacity={capacity}
                />
            ))}
            {hasBocaAssessments && (
                <Card
                    heading={strings.bocaAssessment}
                >
                    <KeyFigure
                        value={uniqueLocalUnits.length}
                        label={strings.localUnits}
                        format="compact"
                    />
                </Card>
            )}
        </Section>
    );
}

export default CountryNsCapacityStrengthening;
