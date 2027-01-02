import { useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    DataDisplay,
    DataDisplayList,
    DateDisplay,
    Description,
    Dropdown,
    HtmlDisplay,
    KeyFigureCard,
    ListView,
    Message,
    MoreInfo,
    Section,
    TabPage,
    Text,
} from '@ifrc-go/ui/next';
import {
    resolveToComponent,
    resolveToString,
} from '@ifrc-go/ui/utils';
import {
    compareDate,
    isDefined,
    isFalsyString,
    isNotDefined,
    isTruthyString,
    listToMap,
} from '@togglecorp/fujs';

import EmergencyOperationType from '#components/domain/EmergencyOperationType';
import EventTimeline, { type EventTimelineItem } from '#components/EventTimeline';
import ClampedContent from '#components/next/ClampedContent';
import DrefSummaryDisclaimer from '#components/next/domain/DrefSummaryDisclaimer';
import DrefSummarySourceLabel from '#components/next/domain/DrefSummarySourceLabel';
import DrefSummaryText from '#components/next/domain/DrefSummaryText';
import EmergencyLessonsLearnedFromPreviousOperations from '#components/next/domain/EmergencyLessonsLearnedFromPreviousOperations';
import SeverityIndicator from '#components/next/domain/SeverityIndicator';
import Link from '#components/next/Link';
import useAuth from '#hooks/domain/useAuth';
import useDisasterType from '#hooks/domain/useDisasterType';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import usePermissions from '#hooks/domain/usePermissions';
import { joinStrings } from '#utils/common';
import {
    DREF_TYPE_IMMINENT,
    FIELD_REPORT_STATUS_EARLY_WARNING,
    FIELD_REPORT_STATUS_EVENT,
} from '#utils/constants';
import {
    getDrefAppealDocumentUrls,
    getDrefSummary,
    getEmergencyAppealDocuments,
    getEmergencyDrefStrategy,
    getEmergencyOperationType,
    STAGE_DREF_APPEAL_ONLY,
    STAGE_DREF_APPLICATION,
    STAGE_EMERGENCY_APPEAL,
    STAGE_FIELD_REPORT,
    STAGE_FINAL_REPORT,
    STAGE_OPERATIONAL_UPDATE,
} from '#utils/domain/emergency';
import { type EmergencyOutletContext } from '#utils/outletContext';
import { useRequest } from '#utils/restRequest';

import CustomKeyFigure from './CustomKeyFigure';
import EmergencyMap from './EmergencyMap';

import i18n from './i18n.json';

const IFRC_EMAIL_DOMAIN = 'ifrc.org';

// NOTE: about the length that stays within the map's height beside it at two
// fifths of the row
const SHORT_SITUATIONAL_OVERVIEW_LENGTH = 1200;

// NOTE: a field report summary is HTML, so only its text is counted; parsing
// it does not run its scripts, and nothing parsed here is rendered
function getPlainTextLength(html: string | null | undefined) {
    if (isFalsyString(html)) {
        return 0;
    }
    const { body } = new DOMParser().parseFromString(html, 'text/html');
    return body.textContent?.trim().length ?? 0;
}

// NOTE: the domain is compared whole rather than matched as a suffix, so a
// look-alike domain such as "notifrc.org" is not grouped under IFRC
function isIfrcEmail(email: string) {
    return email.slice(email.lastIndexOf('@') + 1).toLowerCase() === IFRC_EMAIL_DOMAIN;
}

interface DisplayContact {
    id: string | number;
    ctype: string;
    name: string;
    title: string;
    email: string;
    phone: string | null | undefined;
}

interface TimelineDocumentProps {
    label: string;
    url: string | undefined;
}

// the published file only exists once ERP has it, and the agreement is that
// there is no link until then
function TimelineDocument(props: TimelineDocumentProps) {
    const { label, url } = props;

    if (isFalsyString(url)) {
        return null;
    }

    return (
        <Link
            external
            href={url}
            download
        >
            {label}
        </Link>
    );
}

interface TimelineFiguresProps {
    targetedPopulation: number | null | undefined;
    fundingRequirements: number | null | undefined;
}

function TimelineFigures(props: TimelineFiguresProps) {
    const {
        targetedPopulation,
        fundingRequirements,
    } = props;

    const strings = useTranslation(i18n);

    return (
        <DataDisplayList variant="strong-value">
            <DataDisplay
                label={strings.timelineTargetedPopulationLabel}
                value={targetedPopulation}
                valueType="number"
            />
            <DataDisplay
                label={strings.timelineFundingRequirementsLabel}
                value={fundingRequirements}
                valueType="number"
            />
        </DataDisplayList>
    );
}

interface TimelineDrefApplicationProps {
    label: string;
    popupHeading: React.ReactNode;
    targetedPopulation: number | null | undefined;
    fundingRequirements: number | null | undefined;
}

// mirrors the final-report entry: the milestone title opens a popup with the
// application's own figures, and the published file hangs below it
function TimelineDrefApplication(props: TimelineDrefApplicationProps) {
    const {
        label,
        popupHeading,
        targetedPopulation,
        fundingRequirements,
    } = props;

    return (
        <Dropdown
            label={label}
            variant="tertiary"
            popupSize="md"
        >
            <Section heading={popupHeading}>
                <TimelineFigures
                    targetedPopulation={targetedPopulation}
                    fundingRequirements={fundingRequirements}
                />
            </Section>
        </Dropdown>
    );
}

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const disasterTypes = useDisasterType();
    const { isAuthenticated } = useAuth();
    const { isGuestUser } = usePermissions();
    const {
        emergencyResponse,
        emergencyResponsePending,
    } = useOutletContext<EmergencyOutletContext>();
    const {
        api_request_choices,
        api_visibility_choices,
    } = useGlobalEnums();

    const visibilityMap = useMemo(
        () => listToMap(
            api_visibility_choices,
            ({ key }) => key,
            ({ value }) => value,
        ),
        [api_visibility_choices],
    );

    const requestMap = useMemo(
        () => listToMap(
            api_request_choices,
            ({ key }) => key,
            ({ value }) => value,
        ),
        [api_request_choices],
    );

    const latestFieldReport = emergencyResponse?.field_report;

    const latestAppeal = emergencyResponse?.appeal;
    // FIXME(frozenhelium): go-api, dref (and field_report, appeal) on the
    // emergency detail response can be null but the schema marks them
    // non-nullable; add allow_null to the extend_schema_field annotations on
    // DetailEmergencySerializer and regenerate the types
    const dref = emergencyResponse?.dref;
    const drefOpsUpdate = dref?.operational_update_details;
    const drefFinalReport = dref?.final_report_details;
    // TODO: fall back to ops update event_date when the dref has none
    const drefDisasterStartDate = dref?.event_date;

    const stage = emergencyResponse?.stage;
    const isFieldReportStage = stage === STAGE_FIELD_REPORT;
    // STAGE_DREF_APPEAL_ONLY behaves like Emergency Appeal, no embedded DREF
    // data is available
    // FIXME: variable name should be more generic
    const isEmergencyAppealStage = stage === STAGE_EMERGENCY_APPEAL
        || stage === STAGE_DREF_APPEAL_ONLY;
    // an ERP-only DREF appeal shares the emergency-appeal branch of the
    // timeline, so its document milestones must not read as an appeal's
    const isErpOnlyDrefAppeal = stage === STAGE_DREF_APPEAL_ONLY;
    const isDrefStage = stage === STAGE_DREF_APPLICATION
        || stage === STAGE_OPERATIONAL_UPDATE
        || stage === STAGE_FINAL_REPORT;

    // the field report stage is the only one without a DREF to continue
    const showCreateDrefApplication = isAuthenticated
        && !isGuestUser
        && isFieldReportStage;

    // event.dtype is copied from the dref once at approval and not resynced,
    // so prefer the latest revision's disaster type at DREF stages
    const disasterType = (isDrefStage
        ? drefFinalReport?.disaster_type_details
            ?? drefOpsUpdate?.disaster_type_details
            ?? dref?.disaster_type_details
        : undefined)
        ?? disasterTypes?.find(
            (typeOfDisaster) => typeOfDisaster.id === emergencyResponse?.dtype,
        );

    // an appeal_code filled in a revision is not synced back to the dref
    const mdrCode = emergencyResponse?.appeal?.code
        ?? [
            drefFinalReport?.appeal_code,
            drefOpsUpdate?.appeal_code,
            dref?.appeal_code,
        ].find(isTruthyString);

    // FIXME(frozenhelium): go-api, an operational update / final report
    // glide code is not synced to event.glide (nor dref.glide_codes) on
    // approval; until it is, read the latest non-empty revision glide here.
    // event.glide only ever holds the primary code, so it ranks last
    const glideNumber = [
        joinStrings(drefFinalReport?.glide_codes ?? []),
        joinStrings(drefOpsUpdate?.glide_codes ?? []),
        joinStrings(dref?.glide_codes ?? []),
        emergencyResponse?.glide,
    ].find(isTruthyString);

    // the emergency payload carries no appeal at DREF stages, so the published
    // documents are fetched for the whole event and narrowed to the operation's
    // own MDR code below
    const { response: appealDocumentsResponse } = useRequest({
        skip: (!isDrefStage && !isEmergencyAppealStage)
            || isNotDefined(mdrCode)
            || isNotDefined(emergencyResponse?.id),
        url: '/api/v2/appeal_document/',
        query: {
            event_id: emergencyResponse?.id,
            limit: 9999,
            ordering: 'created_at',
        },
    });

    const drefDocumentUrls = useMemo(
        () => getDrefAppealDocumentUrls(appealDocumentsResponse?.results, mdrCode),
        [appealDocumentsResponse, mdrCode],
    );

    const emergencyAppealDocuments = useMemo(
        () => getEmergencyAppealDocuments(appealDocumentsResponse?.results, mdrCode),
        [appealDocumentsResponse, mdrCode],
    );

    // an imminent DREF holds its budget in total_cost and its reach in
    // people_targeted_with_early_actions, matching getEmergencyMeta
    const drefApplicationTargetedPopulation = dref?.total_targeted_population
        ?? dref?.people_targeted_with_early_actions;
    const drefApplicationFundingRequirements = dref?.type_of_dref === DREF_TYPE_IMMINENT
        ? dref?.total_cost
        : dref?.amount_requested ?? dref?.total_cost;

    const drefStrategy = useMemo(
        () => getEmergencyDrefStrategy(emergencyResponse),
        [emergencyResponse],
    );

    const operationType = useMemo(
        () => getEmergencyOperationType(emergencyResponse),
        [emergencyResponse],
    );

    // an imminent operation converts to a response in its first approved ops
    // update, so the anticipatory sources only apply before that
    const isAnticipatoryPhase = (drefStrategy?.beganAsImminent ?? false)
        && !drefStrategy?.hasApprovedOpsUpdate;

    // A disaster_category changed in an operational update / final report is not
    // synced onto the event, so read it per stage, falling back to the event's
    // severity level. An imminent DREF captures no categorization at all, so
    // the event severity must not stand in for one there.
    const disasterCategoryLevel = isAnticipatoryPhase
        ? undefined
        : (isDrefStage
            ? drefFinalReport?.disaster_category
                ?? drefOpsUpdate?.disaster_category
                ?? dref?.disaster_category
            : undefined)
            ?? emergencyResponse?.ifrc_severity_level;

    const disasterCategoryDisplay = isAnticipatoryPhase
        ? undefined
        : (isDrefStage
            ? drefFinalReport?.disaster_category_display
                ?? drefOpsUpdate?.disaster_category_display
                ?? dref?.disaster_category_display
            : undefined)
            ?? emergencyResponse?.ifrc_severity_level_display;

    const hasDisasterCategory = isDefined(disasterCategoryLevel)
        || isTruthyString(disasterCategoryDisplay);

    // FIXME(frozenhelium): go-api, expose hazard_vulnerabilities_and_risks for
    // the imminent situational overview (only hazard_date_and_location for now)
    const situationalOverviewText = useMemo(() => {
        if (!isDrefStage) {
            return emergencyResponse?.summary;
        }

        // imminent DREFs use the base dref hazard fields, not event_scope
        if (isAnticipatoryPhase) {
            return dref?.hazard_date_and_location;
        }

        // latest revision first; event_scope is null for Assessment DREFs, so
        // fall through to event_description
        let eventScope = dref?.event_scope;
        let eventDescription = dref?.event_description;
        if (stage === STAGE_FINAL_REPORT && isDefined(drefFinalReport)) {
            eventScope = drefFinalReport.event_scope;
            eventDescription = drefFinalReport.event_description;
        } else if (stage === STAGE_OPERATIONAL_UPDATE && isDefined(drefOpsUpdate)) {
            eventScope = drefOpsUpdate.event_scope;
            eventDescription = drefOpsUpdate.event_description;
        }

        return isTruthyString(eventScope) ? eventScope : eventDescription;
    }, [
        isDrefStage,
        isAnticipatoryPhase,
        stage,
        dref,
        drefOpsUpdate,
        drefFinalReport,
        emergencyResponse,
    ]);

    const drefSummary = getDrefSummary(emergencyResponse);

    // AI-generated situational overview replaces the raw text when available;
    // otherwise fall back to the raw event scope/description resolved above.
    const situationalOverviewSummary = isDrefStage
        ? drefSummary?.situational_overview
        : undefined;
    const showSituationalOverviewSummary = isTruthyString(situationalOverviewSummary);
    const displayedSituationalOverview = showSituationalOverviewSummary
        ? situationalOverviewSummary
        : situationalOverviewText;

    const showLearnings = stage === STAGE_FINAL_REPORT
        && (isTruthyString(drefSummary?.challenges_identified)
            || isTruthyString(drefSummary?.lessons_learned));

    // Emergency admins can suppress field-report-sourced content when the
    // reported numbers are unreliable or the emergency is sensitive.
    const showFieldReportKeyFigures = !emergencyResponse?.hide_attached_field_reports;
    const showEmergencyMap = !emergencyResponse?.hide_field_report_map;

    const showEarlyWarningKeyFigures = showFieldReportKeyFigures
        && isFieldReportStage
        && latestFieldReport?.status === FIELD_REPORT_STATUS_EARLY_WARNING;

    const showEventKeyFigures = showFieldReportKeyFigures
        && ((isFieldReportStage && latestFieldReport?.status === FIELD_REPORT_STATUS_EVENT)
            || isEmergencyAppealStage);

    const customKeyFigures = emergencyResponse?.key_figures;
    const showCustomKeyFigures = isDefined(customKeyFigures) && customKeyFigures.length > 0;

    const showKeyFigures = showEarlyWarningKeyFigures
        || showEventKeyFigures
        || showCustomKeyFigures;

    // The map is the only other occupant of this section, so without it an
    // empty summary would leave a bare heading behind.
    const showSituationalOverview = showEmergencyMap
        || !isFalsyString(displayedSituationalOverview);
    const showSituationalOverviewBesideMap = showEmergencyMap
        && !isFalsyString(displayedSituationalOverview);
    // NOTE: a short overview gives the map beside it more room
    const isShortSituationalOverview = getPlainTextLength(displayedSituationalOverview)
        < SHORT_SITUATIONAL_OVERVIEW_LENGTH;
    // Only the AI-generated summary is Markdown; the raw text is shown as typed
    let situationalOverviewContent = <HtmlDisplay value={emergencyResponse?.summary} />;
    if (showSituationalOverviewSummary) {
        situationalOverviewContent = (
            <DrefSummaryText
                value={situationalOverviewSummary}
                baseHeadingLevel={3}
            />
        );
    } else if (isDrefStage) {
        situationalOverviewContent = (
            <Description withLineBreaks>
                {displayedSituationalOverview}
            </Description>
        );
    }

    // The new endpoint encodes the first field report's assistance flags on the
    // attached field_report via `first_fr_*` fields.
    // FIXME(frozenhelium): go-api, the dref payload does not expose whether
    // the National Society requested international assistance, so the value
    // stays empty for DREF stage emergencies
    const assistanceIsRequestedByNS = isDrefStage
        ? undefined
        : latestFieldReport?.first_fr_ns_request_assistance;
    const assistanceIsRequestedByCountry = isDrefStage
        ? drefFinalReport?.government_requested_assistance
            ?? drefOpsUpdate?.government_requested_assistance
            ?? dref?.government_requested_assistance
            ?? undefined
        : latestFieldReport?.first_fr_request_assistance;

    const emergencyContacts = emergencyResponse?.contacts;

    const displayContacts = useMemo(
        (): DisplayContact[] => {
            // DREF-origin emergencies have no event/field-report contacts, so
            // fall back to the dref payload's contacts
            const eventContacts = (emergencyContacts && emergencyContacts.length > 0)
                ? emergencyContacts
                : latestFieldReport?.contacts;

            if (eventContacts && eventContacts.length > 0) {
                return eventContacts
                    .map((contact) => {
                        if (isNotDefined(contact) || isNotDefined(contact.ctype)) {
                            return undefined;
                        }
                        return {
                            id: contact.id,
                            ctype: contact.ctype,
                            name: contact.name,
                            title: contact.title,
                            email: contact.email,
                            phone: contact.phone,
                        };
                    })
                    .filter(isDefined);
            }

            // contacts edited in a revision are not synced back to the
            // dref, so read the latest non-empty revision
            return [
                drefFinalReport?.dref_contacts,
                drefOpsUpdate?.dref_contacts,
                dref?.dref_contacts,
            ].find((contacts) => isDefined(contacts) && contacts.length > 0) ?? [];
        },
        [emergencyContacts, latestFieldReport, dref, drefOpsUpdate, drefFinalReport],
    );

    // FIXME: dref_contacts already carry their group in `ctype` (IFRC Appeal
    // Manager, National Society Contact, ...), so those should be grouped on
    // that instead of the email domain
    const contactGroups = [
        {
            key: 'ifrc',
            heading: strings.contactsIfrcHeading,
            contacts: displayContacts.filter((contact) => isIfrcEmail(contact.email)),
        },
        {
            key: 'nationalSocieties',
            heading: strings.contactsNationalSocietiesHeading,
            contacts: displayContacts.filter((contact) => !isIfrcEmail(contact.email)),
        },
    ].filter((group) => group.contacts.length > 0);

    const timelineEvents = useMemo(
        () => {
            if (isFieldReportStage) {
                return undefined;
            }

            const events: EventTimelineItem[] = [];

            if (dref?.type_of_dref === DREF_TYPE_IMMINENT
                && isDefined(dref.date_of_approval)
            ) {
                events.push({
                    key: `imminent-dref-start-${dref.id}`,
                    date: new Date(dref.date_of_approval),
                    label: (
                        <>
                            <Text
                                variant="brand"
                                textSize="md"
                            >
                                {strings.timelineImminentDrefStart}
                            </Text>
                            <TimelineDrefApplication
                                label={strings.timelineImminentDrefApplication}
                                popupHeading={resolveToComponent(
                                    strings.timelineImminentDrefApplicationPopupHeading,
                                    {
                                        date: (
                                            <DateDisplay
                                                value={dref.date_of_approval}
                                            />
                                        ),
                                    },
                                )}
                                targetedPopulation={drefApplicationTargetedPopulation}
                                fundingRequirements={drefApplicationFundingRequirements}
                            />
                            <TimelineDocument
                                label={strings.timelineDrefApplicationDownload}
                                url={drefDocumentUrls.application}
                            />
                        </>
                    ),
                });
            }

            if (dref?.type_of_dref === DREF_TYPE_IMMINENT
                && emergencyResponse?.stage === STAGE_DREF_APPLICATION
                && isDefined(dref.hazard_date)
            ) {
                events.push({
                    key: `event-forecasted-${dref.id}`,
                    date: new Date(dref.hazard_date),
                    label: (
                        <Text variant="strong">
                            {strings.timelineForecastedEvent}
                        </Text>
                    ),
                });
            }

            emergencyResponse?.timeline_field_reports.forEach((fr) => {
                if (isDefined(fr.report_date)) {
                    events.push({
                        key: `fr-${fr.id}`,
                        date: new Date(fr.report_date),
                        label: (
                            <>
                                <Text variant="strong">
                                    {resolveToString(
                                        strings.timelineFieldReport,
                                        { fieldReportNumber: fr.fr_num ?? 1 },
                                    )}
                                </Text>
                                <Link
                                    to="fieldReportDetails"
                                    urlParams={{ fieldReportId: fr.id }}
                                    variant="underline"
                                    withLinkIcon
                                >
                                    {strings.timelineViewFieldReport}
                                </Link>
                            </>
                        ),
                    });
                }
            });

            if (isEmergencyAppealStage) {
                if (isDefined(emergencyResponse)
                    && isDefined(emergencyResponse.disaster_start_date)
                ) {
                    events.push({
                        key: `ea-start-${emergencyResponse.id}`,
                        date: new Date(emergencyResponse.disaster_start_date),
                        label: (
                            <Text variant="strong">
                                {strings.timelineDisasterStart}
                            </Text>
                        ),
                    });
                }

                if (isDefined(latestAppeal?.start_date)) {
                    events.push({
                        key: `ea-operation-start-${latestAppeal.id}`,
                        date: new Date(latestAppeal.start_date),
                        label: (
                            <Text
                                variant="brand"
                                textSize="md"
                            >
                                {strings.timelineOperationStart}
                            </Text>
                        ),
                    });
                }

                // the appeal is published days after the operation starts, so
                // it sits on the timeline at its own date
                if (isDefined(emergencyAppealDocuments.appeal)) {
                    events.push({
                        key: 'ea-appeal-application',
                        date: new Date(emergencyAppealDocuments.appeal.date),
                        label: (
                            <>
                                <Text variant="strong">
                                    {isErpOnlyDrefAppeal
                                        ? strings.timelineDrefApplication
                                        : strings.timelineEmergencyAppealApplication}
                                </Text>
                                <TimelineDocument
                                    label={strings.timelineDownloadFile}
                                    url={emergencyAppealDocuments.appeal.url}
                                />
                            </>
                        ),
                    });
                }

                if (isDefined(latestAppeal?.end_date)) {
                    events.push({
                        key: `ea-operation-end-${latestAppeal.id}`,
                        date: new Date(latestAppeal.end_date),
                        label: (
                            <Text
                                variant="brand"
                                textSize="md"
                            >
                                {strings.timelineOperationEnd}
                            </Text>
                        ),
                    });
                }

                if (isDefined(emergencyAppealDocuments.finalReport)) {
                    events.push({
                        key: 'ea-appeal-final-report',
                        date: new Date(emergencyAppealDocuments.finalReport.date),
                        label: (
                            <>
                                <Text variant="strong">
                                    {isErpOnlyDrefAppeal
                                        ? strings.timelineDrefFinalReport
                                        : strings.timelineEmergencyAppealFinalReport}
                                </Text>
                                <TimelineDocument
                                    label={strings.timelineDownloadFile}
                                    url={emergencyAppealDocuments.finalReport.url}
                                />
                            </>
                        ),
                    });
                }
            }

            if (isDrefStage && isDefined(dref)) {
                if (dref?.type_of_dref !== DREF_TYPE_IMMINENT
                    && isDefined(drefDisasterStartDate)
                ) {
                    events.push({
                        key: `dref-event-start-${dref.id}`,
                        date: new Date(drefDisasterStartDate),
                        label: (
                            <Text variant="strong">
                                {strings.timelineDisasterStart}
                            </Text>
                        ),
                    });
                }

                if (dref?.type_of_dref !== DREF_TYPE_IMMINENT
                    && isDefined(dref?.date_of_approval)
                ) {
                    events.push({
                        key: `dref-operation-start-${dref.id}`,
                        date: new Date(dref.date_of_approval),
                        label: (
                            <>
                                <Text
                                    variant="brand"
                                    textSize="md"
                                >
                                    {strings.timelineOperationStart}
                                </Text>
                                <TimelineDrefApplication
                                    label={strings.timelineDrefApplication}
                                    popupHeading={resolveToComponent(
                                        strings.timelineDrefApplicationPopupHeading,
                                        {
                                            date: (
                                                <DateDisplay
                                                    value={dref.date_of_approval}
                                                />
                                            ),
                                        },
                                    )}
                                    targetedPopulation={drefApplicationTargetedPopulation}
                                    fundingRequirements={drefApplicationFundingRequirements}
                                />
                                <TimelineDocument
                                    label={strings.timelineDrefApplicationDownload}
                                    url={drefDocumentUrls.application}
                                />
                            </>
                        ),
                    });
                }

                dref.timeline_operational_updates.forEach((opsUpdate) => {
                    const opsUpdateDate = opsUpdate.date_of_approval ?? opsUpdate.modified_at;
                    const hasSummary = isTruthyString(opsUpdate.summary_of_change);

                    if (isDefined(opsUpdateDate)) {
                        events.push({
                            key: `dref-operation-update-${opsUpdate.id}`,
                            date: new Date(opsUpdateDate),
                            label: (
                                <>
                                    <Dropdown
                                        label={resolveToString(
                                            strings.timelineOperationalUpdate,
                                            {
                                                updateNumber:
                                                    opsUpdate.operational_update_number ?? 1,
                                            },
                                        )}
                                        variant="tertiary"
                                        popupSize="md"
                                    >
                                        <Section
                                            heading={resolveToComponent(
                                                strings.timelineOperationalUpdatePopupHeading,
                                                {
                                                    updateNumber:
                                                        opsUpdate.operational_update_number ?? 1,
                                                    date: (
                                                        <DateDisplay
                                                            value={opsUpdateDate}
                                                        />
                                                    ),
                                                },
                                            )}
                                        >
                                            <TimelineFigures
                                                targetedPopulation={opsUpdate
                                                    .total_targeted_population}
                                                fundingRequirements={opsUpdate
                                                    .total_dref_allocation}
                                            />
                                            {hasSummary && (
                                                <DataDisplay
                                                    label="Summary of Updates"
                                                    layout="block"
                                                    value={opsUpdate.summary_of_change}
                                                    valueType="text"
                                                />
                                            )}
                                        </Section>
                                    </Dropdown>
                                    <TimelineDocument
                                        label={resolveToString(
                                            strings.timelineOperationalUpdateDownload,
                                            {
                                                updateNumber:
                                                    opsUpdate.operational_update_number ?? 1,
                                            },
                                        )}
                                        url={drefDocumentUrls.operationalUpdates[
                                            (opsUpdate.operational_update_number ?? 1) - 1
                                        ]}
                                    />
                                </>
                            ),
                        });
                    }
                });

                const endDate = drefFinalReport?.operation_end_date
                    ?? drefOpsUpdate?.new_operational_end_date
                    ?? dref.end_date;

                if (isDefined(endDate)) {
                    events.push({
                        key: 'end-of-dref-operations',
                        date: new Date(endDate),
                        label: (
                            <Text
                                variant="brand"
                                textSize="md"
                            >
                                {strings.timelineOperationEnd}
                            </Text>
                        ),
                    });
                }

                const lastFinalReportUpdate = drefFinalReport?.date_of_approval
                    ?? drefFinalReport?.modified_at;

                if (isDefined(drefFinalReport) && isDefined(lastFinalReportUpdate)) {
                    events.push({
                        key: `final-report-${drefFinalReport.id}`,
                        date: new Date(lastFinalReportUpdate),
                        label: (
                            <>
                                <Dropdown
                                    label={strings.timelineDrefFinalReport}
                                    variant="tertiary"
                                    popupSize="sm"
                                >
                                    <Section
                                        heading={resolveToComponent(
                                            strings.timelineDrefFinalReportPopupHeading,
                                            {
                                                date: (
                                                    <DateDisplay
                                                        value={lastFinalReportUpdate}
                                                    />
                                                ),
                                            },
                                        )}
                                    >
                                        <TimelineFigures
                                            targetedPopulation={drefFinalReport
                                                .total_targeted_population}
                                            fundingRequirements={drefFinalReport
                                                .total_dref_allocation}
                                        />
                                    </Section>
                                </Dropdown>
                                <TimelineDocument
                                    label={strings.timelineDrefFinalReportDownload}
                                    url={drefDocumentUrls.finalReport}
                                />
                            </>
                        ),
                    });
                }
            }

            return events.toSorted((a, b) => compareDate(a.date, b.date));
        },
        [
            isFieldReportStage,
            isEmergencyAppealStage,
            isErpOnlyDrefAppeal,
            isDrefStage,
            latestAppeal,
            emergencyResponse,
            dref,
            drefOpsUpdate,
            drefFinalReport,
            drefDisasterStartDate,
            drefDocumentUrls,
            emergencyAppealDocuments,
            drefApplicationTargetedPopulation,
            drefApplicationFundingRequirements,
            strings,
        ],
    );

    const country = emergencyResponse?.countries?.[0];

    // NOTE: the event's disaster_start_date falls back to the dref's hazard_date,
    // so a DREF response skips it to match the timeline disaster start
    const eventStartDate = isDrefStage && !isAnticipatoryPhase
        ? drefDisasterStartDate
        : emergencyResponse?.disaster_start_date;
    const startDate = isFieldReportStage
        ? latestFieldReport?.start_date
        : eventStartDate;

    const drefEndDate = drefFinalReport?.operation_end_date
        ?? drefOpsUpdate?.new_operational_end_date
        ?? dref?.end_date;

    const lfrDisasterTypeName = latestFieldReport?.dtype?.name;

    const numInjured = emergencyResponse?.num_injured
        ?? latestFieldReport?.num_injured
        ?? latestFieldReport?.gov_num_injured
        ?? latestFieldReport?.other_num_injured;
    const numDead = emergencyResponse?.num_dead
        ?? latestFieldReport?.num_dead
        ?? latestFieldReport?.gov_num_dead
        ?? latestFieldReport?.other_num_dead;
    const numMissing = emergencyResponse?.num_missing
        ?? latestFieldReport?.num_missing
        ?? latestFieldReport?.gov_num_missing
        ?? latestFieldReport?.other_num_missing;
    const numAffected = emergencyResponse?.num_affected
        ?? latestFieldReport?.num_affected
        ?? latestFieldReport?.gov_num_affected
        ?? latestFieldReport?.other_num_affected;
    const numDisplaced = emergencyResponse?.num_displaced
        ?? latestFieldReport?.num_displaced
        ?? latestFieldReport?.gov_num_displaced
        ?? latestFieldReport?.other_num_displaced;
    const numPotentiallyAffected = latestFieldReport?.num_potentially_affected
        ?? latestFieldReport?.gov_num_potentially_affected
        ?? latestFieldReport?.other_num_potentially_affected;
    const numHighestRisk = latestFieldReport?.num_highest_risk
        ?? latestFieldReport?.gov_num_highest_risk
        ?? latestFieldReport?.other_num_highest_risk;

    if (isNotDefined(emergencyResponse)) {
        return (
            <Message
                pending={emergencyResponsePending}
            />
        );
    }

    return (
        <TabPage
            actions={isFieldReportStage ? (
                showCreateDrefApplication && (
                    <Link
                        to="newDrefApplicationForm"
                        state={{ event: emergencyResponse.id }}
                        variant="primary"
                    >
                        {strings.createDrefApplicationLink}
                    </Link>
                )
            ) : (
                <DataDisplayList variant="strong-value">
                    <DataDisplay
                        label={strings.GLIDENumber}
                        value={glideNumber}
                        valueType="text"
                    />
                    <DataDisplay
                        label={strings.MDRCode}
                        value={mdrCode}
                        valueType="text"
                    />
                </DataDisplayList>
            )}
        >
            {showKeyFigures && (
                <Section
                    heading={strings.emergencyKeyFiguresTitle}
                    layout="grid"
                    layoutOptions={{
                        numPreferredColumns: 5,
                        // NOTE: cards have visible edges, so their rows need no text correction
                        withoutSpacingOpticalCorrection: true,
                    }}
                >
                    {showEarlyWarningKeyFigures && (
                        <>
                            <KeyFigureCard
                                label={strings.keyFigurePotentiallyAffectedLabel}
                                value={numPotentiallyAffected}
                                textSize="xl"
                            />
                            <KeyFigureCard
                                label={strings.keyFigureHighestRiskLabel}
                                value={numHighestRisk}
                                textSize="xl"
                            />
                        </>
                    )}
                    {showEventKeyFigures && (
                        <>
                            <KeyFigureCard
                                label={strings.keyFigureInjuredLabel}
                                value={numInjured}
                                textSize="xl"
                            />
                            <KeyFigureCard
                                label={strings.keyFigureDeadLabel}
                                value={numDead}
                                textSize="xl"
                            />
                            <KeyFigureCard
                                label={strings.keyFigureMissingLabel}
                                value={numMissing}
                                textSize="xl"
                            />
                            <KeyFigureCard
                                label={strings.keyFigureAffectedLabel}
                                value={numAffected}
                                textSize="xl"
                            />
                            <KeyFigureCard
                                label={strings.keyFigureDisplacedLabel}
                                value={numDisplaced}
                                textSize="xl"
                            />
                        </>
                    )}
                    {showCustomKeyFigures && customKeyFigures.map((keyFigure) => (
                        <CustomKeyFigure
                            key={keyFigure.id}
                            keyFigure={keyFigure}
                        />
                    ))}
                </Section>
            )}
            <Section
                heading={strings.emergencyOverviewTitle}
                layout="grid"
                layoutOptions={{ numPreferredColumns: 3 }}
            >
                <DataDisplayList variant="strong-value">
                    <DataDisplay
                        label={strings.overviewCountryLabel}
                        value={country?.name}
                        valueType="text"
                    />
                    <DataDisplay
                        label={strings.disasterType}
                        value={isFieldReportStage ? lfrDisasterTypeName : disasterType?.name}
                        valueType="text"
                    />
                    {!isFieldReportStage && (
                        <>
                            <DataDisplay
                                label={strings.overviewOperationTypeLabel}
                                value={isDefined(operationType) ? (
                                    <EmergencyOperationType type={operationType} />
                                ) : undefined}
                            />
                            <DataDisplay
                                label={strings.disasterCategorization}
                                value={hasDisasterCategory ? (
                                    <ListView
                                        spacing="2xs"
                                        layoutOptions={{ wrap: true }}
                                    >
                                        <SeverityIndicator
                                            level={disasterCategoryLevel}
                                        />
                                        {disasterCategoryDisplay}
                                        {emergencyResponse.ifrc_severity_level_update_date && (
                                            <MoreInfo heading={strings.disasterCategorization}>
                                                <DataDisplay
                                                    label={strings.severityLevelUpdateDateLabel}
                                                    value={
                                                        emergencyResponse
                                                            .ifrc_severity_level_update_date
                                                    }
                                                    valueType="date"
                                                    variant="plain"
                                                />
                                            </MoreInfo>
                                        )}
                                    </ListView>
                                ) : undefined}
                            />
                        </>
                    )}
                </DataDisplayList>
                <DataDisplayList variant="strong-value">
                    <DataDisplay
                        label={strings.startDate}
                        valueType="date"
                        value={startDate}
                    />
                    {isDrefStage && (
                        <DataDisplay
                            label={strings.endDate}
                            valueType="date"
                            value={drefEndDate}
                        />
                    )}
                    {isFieldReportStage && (
                        <>
                            <DataDisplay
                                label={strings.overviewDREFLabel}
                                value={isDefined(latestFieldReport?.dref)
                                    ? requestMap?.[latestFieldReport.dref]
                                    : undefined}
                                valueType="text"
                            />
                            <DataDisplay
                                label={strings.overviewEmergencyAppealLabel}
                                value={isDefined(latestFieldReport?.appeal)
                                    ? requestMap?.[latestFieldReport.appeal]
                                    : undefined}
                                valueType="text"
                            />
                        </>
                    )}
                    {isDrefStage && (
                        <DataDisplay
                            label={strings.overviewEmergencyAppealLabel}
                            value={isDefined(dref?.emergency_appeal_planned)
                                // NOTE: in api_request_choices, 2 is
                                // 'Planned' and 0 is 'No'
                                ? requestMap?.[dref.emergency_appeal_planned ? 2 : 0]
                                : undefined}
                            valueType="text"
                        />
                    )}
                    <DataDisplay
                        label={strings.visibility}
                        value={isDefined(emergencyResponse.visibility)
                            ? visibilityMap?.[emergencyResponse.visibility]
                            : '--'}
                        valueType="text"
                    />
                </DataDisplayList>
                <DataDisplayList variant="strong-value">
                    <DataDisplay
                        label={strings.assistanceRequestedByGovernment}
                        valueType="boolean"
                        value={assistanceIsRequestedByCountry}
                    />
                    <DataDisplay
                        label={strings.assistanceRequestedByNS}
                        valueType="boolean"
                        value={assistanceIsRequestedByNS}
                    />
                </DataDisplayList>
            </Section>
            {isDefined(timelineEvents) && timelineEvents.length > 0 && (
                <Section heading={strings.operationalTimelineTitle}>
                    <EventTimeline
                        events={timelineEvents}
                    />
                </Section>
            )}
            {showLearnings && (
                <Section heading={strings.learningsFromOperationTitle}>
                    <ListView
                        layout="grid"
                        layoutOptions={{ numPreferredColumns: 2, minColumnSize: 'md' }}
                    >
                        {isTruthyString(drefSummary?.challenges_identified) && (
                            <Card heading={strings.challengesIdentifiedHeading}>
                                <DrefSummaryText
                                    value={drefSummary?.challenges_identified}
                                    baseHeadingLevel={4}
                                />
                            </Card>
                        )}
                        {isTruthyString(drefSummary?.lessons_learned) && (
                            <Card heading={strings.lessonsLearnedHeading}>
                                <DrefSummaryText
                                    value={drefSummary?.lessons_learned}
                                    baseHeadingLevel={4}
                                />
                            </Card>
                        )}
                    </ListView>
                    <DrefSummaryDisclaimer multiple />
                </Section>
            )}
            {showSituationalOverview && (
                <Section
                    heading={strings.situationalOverviewTitle}
                    layout="grid"
                    layoutOptions={showSituationalOverviewBesideMap ? {
                        columnProportions: isShortSituationalOverview ? [2, 3] : [1, 1],
                        minColumnSize: 'md',
                    } : {
                        numPreferredColumns: 1,
                    }}
                >
                    {/* FIXME(frozenhelium): handle condition where there is no summary */}
                    <ListView layout="block">
                        {showSituationalOverviewSummary && (isAnticipatoryPhase ? (
                            <Description
                                textSize="sm"
                                variant="light"
                            >
                                {strings.situationalOverviewSourceImminent}
                            </Description>
                        ) : (
                            <DrefSummarySourceLabel
                                source={drefSummary?.source}
                                section={strings.situationalOverviewSource}
                            />
                        ))}
                        {/* NOTE: the clamp keeps the text level with the map */}
                        {showEmergencyMap ? (
                            <ClampedContent
                                size="lg"
                                resetKey={displayedSituationalOverview}
                            >
                                {situationalOverviewContent}
                            </ClampedContent>
                        ) : situationalOverviewContent}
                        {showSituationalOverviewSummary && <DrefSummaryDisclaimer />}
                    </ListView>
                    {showEmergencyMap && (
                        <EmergencyMap event={emergencyResponse} />
                    )}
                </Section>
            )}
            {isFieldReportStage
                && isDefined(country) && (
                <EmergencyLessonsLearnedFromPreviousOperations
                    country={country.id}
                    disasterType={emergencyResponse?.dtype}
                />
            )}
            {isDefined(emergencyResponse?.links)
                && emergencyResponse.links.length > 0
                && (
                    <Section
                        heading={strings.linksTitle}
                        layout="grid"
                        layoutOptions={{ minColumnSize: 'md' }}
                    >
                        {emergencyResponse.links.map((link) => (
                            <ListView
                                key={link.id}
                                layout="block"
                                spacing="sm"
                            >
                                <Link
                                    href={link.url}
                                    external
                                >
                                    {link.title}
                                </Link>
                                <Description
                                    textSize="sm"
                                    variant="light"
                                >
                                    {link.description}
                                </Description>
                            </ListView>
                        ))}
                    </Section>
                )}
            {contactGroups.length > 0 && (
                <Section
                    heading={strings.contactsTitle}
                    contentSpacing="xl"
                >
                    {contactGroups.map((group) => (
                        <Section
                            key={group.key}
                            heading={group.heading}
                            layout="grid"
                            layoutOptions={{ numPreferredColumns: 4, minColumnSize: 'md' }}
                        >
                            {group.contacts.map((contact) => (
                                <Card
                                    key={contact.id}
                                    heading={contact.name}
                                    withCompactHeading
                                    withoutHeaderBorder
                                >
                                    <ListView
                                        layout="block"
                                        spacing="3xs"
                                    >
                                        <Description>{contact.title}</Description>
                                        <Description
                                            textSize="sm"
                                            variant="light"
                                        >
                                            {contact.ctype}
                                        </Description>
                                    </ListView>
                                    <ListView
                                        layout="block"
                                        spacing="sm"
                                    >
                                        {isTruthyString(contact.email) && (
                                            <Link
                                                href={`mailto:${contact.email}`}
                                                variant="underline"
                                                withEllipsis
                                            >
                                                {contact.email}
                                            </Link>
                                        )}
                                        {isTruthyString(contact.phone) && (
                                            <Link
                                                href={`tel:${contact.phone}`}
                                                variant="underline"
                                                withEllipsis
                                            >
                                                {contact.phone}
                                            </Link>
                                        )}
                                    </ListView>
                                </Card>
                            ))}
                        </Section>
                    ))}
                </Section>
            )}
        </TabPage>
    );
}

Component.displayName = 'EmergencyOverview';
