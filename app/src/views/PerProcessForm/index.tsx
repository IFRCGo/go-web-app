import {
    useMemo,
    useRef,
} from 'react';
import {
    Outlet,
    useParams,
} from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { NavigationTabList } from '@ifrc-go/ui/next';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import FormFailedToLoadMessage from '#components/next/domain/FormFailedToLoadMessage';
import LanguageMismatchMessage from '#components/next/domain/LanguageMismatchMessage';
import Link from '#components/next/Link';
import NavigationTab from '#components/next/NavigationTab';
import Page from '#components/next/Page';
import useCurrentLanguage from '#hooks/domain/useCurrentLanguage';
import {
    getCurrentPerProcessStep,
    PER_PHASE_ASSESSMENT,
    PER_PHASE_OVERVIEW,
    PER_PHASE_PRIORITIZATION,
    PER_PHASE_WORKPLAN,
} from '#utils/domain/per';
import { type PerProcessOutletContext } from '#utils/outletContext';
import { useRequest } from '#utils/restRequest';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const { perId } = useParams<{ perId: string }>();
    const currentLanguage = useCurrentLanguage();

    const {
        pending: statusResponsePending,
        response: statusResponse,
        retrigger: refetchStatusResponse,
        error: statusResponseError,
    } = useRequest({
        skip: isNotDefined(perId),
        url: '/api/v2/per-process-status/{id}/',
        pathVariables: {
            id: Number(perId),
        },
        preserveResponse: true,
    });

    // NOTE: To prevent page layout change, fetchingStatus should only be true
    // when there is not statusResponse
    const fetchingStatus = statusResponsePending && !statusResponse;

    const currentStep = statusResponse?.phase
        ?? getCurrentPerProcessStep(statusResponse)
        ?? PER_PHASE_OVERVIEW;

    const contentOriginalLanguage = statusResponse
        ?.translation_module_original_language;
    const languageMismatch = isDefined(perId)
        && isDefined(contentOriginalLanguage)
        && (currentLanguage !== contentOriginalLanguage);
    const shouldHideForm = isDefined(statusResponseError);

    const actionDivRef = useRef<HTMLDivElement>(null);
    const outletContext = useMemo<PerProcessOutletContext>(
        () => ({
            fetchingStatus,
            statusResponse,
            refetchStatusResponse,
            actionDivRef,
            readOnly: languageMismatch,
        }),
        [fetchingStatus, statusResponse, refetchStatusResponse, actionDivRef, languageMismatch],
    );

    const urlParams = isDefined(perId) ? { perId } : undefined;

    return (
        <Page
            title={strings.perFormTitle}
            heading={strings.perFormHeading}
            description={strings.perFormProcessDescription}
            contentOriginalLanguage={contentOriginalLanguage}
            variant="form"
            actions={(
                <>
                    <Link
                        to="accountMyFormsPer"
                        variant="secondary"
                    >
                        {strings.perProcessBackButtonLabel}
                    </Link>
                    {/* NOTE: the active step form portals its save button here */}
                    <div ref={actionDivRef} />
                </>
            )}
            headerTabs={!shouldHideForm && (
                <NavigationTabList
                    ariaLabel={strings.perFormStepsLabel}
                    variant="step"
                >
                    <NavigationTab
                        to={isDefined(perId) ? 'perOverviewForm' : 'newPerOverviewForm'}
                        urlParams={urlParams}
                        completed={currentStep > PER_PHASE_OVERVIEW}
                    >
                        {strings.perFormTabOverviewLabel}
                    </NavigationTab>
                    <NavigationTab
                        to={isDefined(perId) && currentStep >= PER_PHASE_ASSESSMENT
                            ? 'perAssessmentForm'
                            : undefined}
                        urlParams={urlParams}
                        completed={currentStep > PER_PHASE_ASSESSMENT}
                    >
                        {strings.perFormTabAssessmentLabel}
                    </NavigationTab>
                    <NavigationTab
                        to={isDefined(perId) && currentStep >= PER_PHASE_PRIORITIZATION
                            ? 'perPrioritizationForm'
                            : undefined}
                        urlParams={urlParams}
                        completed={currentStep > PER_PHASE_PRIORITIZATION}
                    >
                        {strings.perFormTabPrioritizationLabel}
                    </NavigationTab>
                    <NavigationTab
                        to={isDefined(perId) && currentStep >= PER_PHASE_WORKPLAN
                            ? 'perWorkPlanForm'
                            : undefined}
                        urlParams={urlParams}
                        completed={currentStep > PER_PHASE_WORKPLAN}
                    >
                        {strings.perFormTabWorkPlanLabel}
                    </NavigationTab>
                </NavigationTabList>
            )}
        >
            {languageMismatch && (
                <LanguageMismatchMessage
                    originalLanguage={contentOriginalLanguage}
                    selectedLanguage={currentLanguage}
                />
            )}
            {isDefined(statusResponseError) && (
                <FormFailedToLoadMessage
                    description={statusResponseError.value.messageForNotification}
                />
            )}
            {!shouldHideForm && (
                <Outlet context={outletContext} />
            )}
        </Page>
    );
}

Component.displayName = 'PerProcessForm';
