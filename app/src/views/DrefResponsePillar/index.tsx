import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    DataDisplay,
    Description,
    ListView,
    Tag,
} from '@ifrc-go/ui/next';
import { isDefined } from '@togglecorp/fujs';

import DrefDecisionTreeCallout from '#components/next/domain/DrefDecisionTreeCallout';
import DrefDocumentLink from '#components/next/domain/DrefDocumentLink';
import DrefKeyResources from '#components/next/domain/DrefKeyResources';
import Faq from '#components/next/domain/Faq';
import FaqHeading from '#components/next/domain/Faq/FaqHeading';
import TermText from '#components/next/domain/Faq/TermText';
import FaqList from '#components/next/domain/FaqList';
import Link from '#components/next/Link';
import { DREF_TYPE_RESPONSE } from '#utils/constants';
import {
    DREF_ADVANCE_PAYMENT_FORM_URL,
    DREF_GUIDELINES_DROUGHT_URL,
    DREF_GUIDELINES_LOAN_URL,
    DREF_GUIDELINES_READINESS_URL,
    DREF_RESPONSE_GUIDANCE_URL,
    getNewDrefRouteState,
} from '#utils/domain/dref';

import DrefOperationsMap from './DrefOperationsMap';
import DrefOperationsTable from './DrefOperationsTable';

import i18n from './i18n.json';

const responseDrefRouteState = getNewDrefRouteState(DREF_TYPE_RESPONSE);

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    return (
        <ListView
            layout="block"
            spacing="3xl"
        >
            <ListView
                layout="grid"
                layoutOptions={{ sidebar: { position: 'end', size: 'sm' } }}
            >
                <Description>
                    {strings.responseIntro}
                </Description>
                <ListView layoutOptions={{ wrap: true, alignItems: 'start' }}>
                    <Link
                        to="newDrefApplicationForm"
                        state={responseDrefRouteState}
                        variant="primary"
                    >
                        {strings.drefApplicationFormLink}
                    </Link>
                    <DrefDocumentLink
                        url={DREF_RESPONSE_GUIDANCE_URL}
                        label={strings.fullResponseGuidanceLink}
                        variant="text"
                    />
                </ListView>
            </ListView>
            <FaqList>
                <Faq
                    name="responseDref"
                    question={strings.faqResponseDrefQuestion}
                >
                    <p>{strings.faqResponseDrefParaOne}</p>
                    <p>{strings.faqResponseDrefParaTwo}</p>
                    <p>{strings.faqResponseDrefParaThree}</p>
                </Faq>
                <Faq
                    name="characteristics"
                    question={strings.faqCharacteristicsQuestion}
                >
                    <ul>
                        <li>
                            <TermText
                                term={strings.faqCharTimeframeTerm}
                                variant="bold"
                            >
                                {strings.faqCharTimeframeDetail}
                            </TermText>
                        </li>
                        <li>
                            <TermText
                                term={strings.faqCharTriggerTerm}
                                variant="bold"
                            >
                                {strings.faqCharTriggerDetail}
                            </TermText>
                        </li>
                        <li>
                            <TermText
                                term={strings.faqCharThresholdsTerm}
                                variant="bold"
                            >
                                {strings.faqCharThresholdsDetail}
                            </TermText>
                        </li>
                        <li>
                            <TermText
                                term={strings.faqCharComponentsTerm}
                                variant="bold"
                            >
                                {strings.faqCharComponentsDetail}
                            </TermText>
                            <ul>
                                <li>{strings.faqCharComponentsDirect}</li>
                                <li>{strings.faqCharComponentsAssessments}</li>
                                <li>{strings.faqCharComponentsHumanResources}</li>
                                <li>{strings.faqCharComponentsEarlyRecovery}</li>
                            </ul>
                        </li>
                        <li>
                            <TermText
                                term={strings.faqCharPlanningTerm}
                                variant="bold"
                            >
                                {strings.faqCharPlanningDetail}
                            </TermText>
                        </li>
                        <li>
                            <TermText
                                term={strings.faqCharCostTerm}
                                variant="bold"
                            >
                                {strings.faqCharCostDetail}
                            </TermText>
                        </li>
                        <li>
                            <TermText
                                term={strings.faqCharConsiderations}
                                variant="bold"
                            />
                            <ul>
                                <li>
                                    <Link
                                        href={DREF_GUIDELINES_DROUGHT_URL}
                                        variant="underline"
                                    >
                                        {strings.faqCharConsiderationDroughtLink}
                                    </Link>
                                    &nbsp;
                                    {strings.faqCharConsiderationDrought}
                                </li>
                                <li>
                                    <TermText
                                        variant="underline"
                                        term={strings.faqCharConsiderationAssessmentsTerm}
                                    />
                                    &nbsp;
                                    {strings.faqCharConsiderationAssessmentsDescription}
                                </li>
                                <li>
                                    <Link
                                        href={DREF_GUIDELINES_READINESS_URL}
                                        variant="underline"
                                    >
                                        {strings.faqCharConsiderationReadinessLink}
                                    </Link>
                                    &nbsp;
                                    {strings.faqCharConsiderationReadiness}
                                </li>
                                <li>
                                    <Link
                                        href={DREF_GUIDELINES_LOAN_URL}
                                        variant="underline"
                                    >
                                        {strings.faqCharConsiderationLoanLink}
                                    </Link>
                                    &nbsp;
                                    {strings.faqCharConsiderationLoan}
                                </li>
                            </ul>
                        </li>
                    </ul>
                </Faq>
                <Faq
                    name="responseProcess"
                    question={strings.faqResponseProcessQuestion}
                >
                    <ListView
                        layout="block"
                        spacing="sm"
                    >
                        <FaqHeading variant="section">
                            {strings.faqProcessPlanningHeading}
                        </FaqHeading>
                        <p>{strings.faqProcessPlanningIntro}</p>
                        <p>{strings.faqProcessPlanningSupported}</p>
                        <ul>
                            <li>{strings.faqProcessPlanningTrigger}</li>
                            <li>{strings.faqProcessPlanningCapacity}</li>
                            <li>{strings.faqProcessPlanningReview}</li>
                            <li>{strings.faqProcessPlanningGaps}</li>
                            <li>{strings.faqProcessPlanningAssessment}</li>
                            <li>{strings.faqProcessPlanningOption}</li>
                            <li>{strings.faqProcessPlanningStrategy}</li>
                            <li>{strings.faqProcessPlanningEligible}</li>
                        </ul>
                        <p>{strings.faqProcessPlanningLink}</p>
                        <p>{strings.faqProcessPlanningSubmitted}</p>
                        <ul>
                            <li>{strings.faqProcessPlanningOnline}</li>
                            <li>{strings.faqProcessPlanningOffline}</li>
                        </ul>
                        <p>{strings.faqProcessPlanningTiming}</p>
                        <p>{strings.faqProcessPlanningAdvance}</p>
                    </ListView>
                    <ListView
                        layout="block"
                        spacing="sm"
                    >
                        <FaqHeading variant="section">
                            {strings.faqProcessReviewHeading}
                        </FaqHeading>
                        <p>{strings.faqProcessReviewIntro}</p>
                        <ListView layout="block">
                            <ListView
                                layout="block"
                                spacing="2xs"
                            >
                                <FaqHeading variant="subsection">
                                    {strings.faqProcessReviewEligibilityHeading}
                                </FaqHeading>
                                <p>{strings.faqProcessReviewEligibilityIntro}</p>
                                <ul>
                                    <li>{strings.faqProcessReviewEligibilityRules}</li>
                                    <li>{strings.faqProcessReviewEligibilityCompliance}</li>
                                    <li>{strings.faqProcessReviewEligibilityBudget}</li>
                                    <li>{strings.faqProcessReviewEligibilityRisks}</li>
                                </ul>
                                <p>{strings.faqProcessReviewEligibilityTiming}</p>
                            </ListView>
                            <ListView
                                layout="block"
                                spacing="2xs"
                            >
                                <FaqHeading variant="subsection">
                                    {strings.faqProcessReviewQualityHeading}
                                </FaqHeading>
                                <p>{strings.faqProcessReviewQualityIntro}</p>
                                <ul>
                                    <li>{strings.faqProcessReviewQualityNeeds}</li>
                                    <li>{strings.faqProcessReviewQualityTargeting}</li>
                                    <li>{strings.faqProcessReviewQualityCoherence}</li>
                                    <li>{strings.faqProcessReviewQualityFeasibility}</li>
                                    <li>{strings.faqProcessReviewQualityTechnical}</li>
                                    <li>{strings.faqProcessReviewQualityMonitoring}</li>
                                    <li>{strings.faqProcessReviewQualityCapacity}</li>
                                </ul>
                            </ListView>
                        </ListView>
                        <p>{strings.faqProcessReviewFinance}</p>
                        <p>{strings.faqProcessReviewComments}</p>
                        <p>{strings.faqProcessReviewCompleteIntro}</p>
                        <ul>
                            <li>{strings.faqProcessReviewChecklist}</li>
                            <li>{strings.faqProcessReviewAllocation}</li>
                            <li>{strings.faqProcessReviewPackage}</li>
                            <li>{strings.faqProcessReviewApproval}</li>
                            <li>{strings.faqProcessReviewAgreement}</li>
                        </ul>
                    </ListView>
                    <ListView
                        layout="block"
                        spacing="sm"
                    >
                        <FaqHeading variant="section">
                            {strings.faqProcessImplementationHeading}
                        </FaqHeading>
                        <p>{strings.faqProcessImplementationIntro}</p>
                        <ul>
                            <li>{strings.faqProcessImplementationDeliver}</li>
                            <li>{strings.faqProcessImplementationFunds}</li>
                            <li>{strings.faqProcessImplementationMonitor}</li>
                            <li>{strings.faqProcessImplementationCoordinate}</li>
                            <li>{strings.faqProcessImplementationCommunity}</li>
                            <li>{strings.faqProcessImplementationUpdates}</li>
                            <li>{strings.faqProcessImplementationReporting}</li>
                        </ul>
                        <p>{strings.faqProcessImplementationOutro}</p>
                    </ListView>
                </Faq>
                <Faq
                    name="advancePayment"
                    question={strings.faqAdvancePaymentQuestion}
                >
                    <p>{strings.faqAdvancePaymentIntro}</p>
                    <ListView
                        layout="grid"
                        layoutOptions={{ numPreferredColumns: 2 }}
                    >
                        <Card
                            heading={strings.faqAdvancePaymentWhenToUseTitle}
                            actions={(
                                <Tag label={strings.faqAdvancePaymentSuddenOnsetChip} />
                            )}
                        >
                            <ul>
                                <li>{strings.faqAdvancePaymentBulletSuddenOnset}</li>
                                <li>{strings.faqAdvancePaymentBulletGoodStanding}</li>
                                <li>{strings.faqAdvancePaymentBulletCriteria}</li>
                                <li>{strings.faqAdvancePaymentBulletPlanning}</li>
                            </ul>
                        </Card>
                        <Card heading={strings.faqAdvancePaymentFunding}>
                            <DataDisplay
                                label={strings.faqAdvancePaymentYellowLabel}
                                value={strings.faqAdvancePaymentYellowAmount}
                                variant="strong-value"
                                surface="contrast"
                            />
                            <DataDisplay
                                label={strings.faqAdvancePaymentOrangeRedLabel}
                                value={strings.faqAdvancePaymentOrangeRedAmount}
                                variant="strong-value"
                                surface="contrast"
                            />
                        </Card>
                    </ListView>
                    {/* Hidden until the form is published (LPC25): an advance payment
                        cannot be requested through the platform yet. */}
                    {isDefined(DREF_ADVANCE_PAYMENT_FORM_URL) && (
                        <ListView layoutOptions={{ wrap: true, alignItems: 'start' }}>
                            <DrefDocumentLink
                                url={DREF_ADVANCE_PAYMENT_FORM_URL}
                                label={strings.faqAdvancePaymentFormLink}
                            />
                        </ListView>
                    )}
                </Faq>
            </FaqList>
            <DrefDecisionTreeCallout />
            <DrefOperationsMap />
            <DrefOperationsTable />
            <DrefKeyResources pillar="response" />
        </ListView>
    );
}

Component.displayName = 'DrefResponsePillar';
