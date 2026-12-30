import { Fragment } from 'react';
import { useParams } from 'react-router-dom';
import { CheckboxCircleLineIcon } from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Breadcrumbs,
    DataDisplay,
    DataDisplayList,
    DateDisplay,
    Description,
    Heading,
    HtmlDisplay,
    InlineView,
    ListView,
    Message,
    Section,
    Text,
} from '@ifrc-go/ui/next';
import {
    joinList,
    resolveToComponent,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isFalsyString,
    isNotDefined,
    isTruthyString,
    listToGroupList,
    listToMap,
    mapToList,
} from '@togglecorp/fujs';

import DetailsFailedToLoadMessage from '#components/next/domain/DetailsFailedToLoadMessage';
import Link from '#components/next/Link';
import Page from '#components/next/Page';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import {
    type CategoryType,
    DISASTER_TYPE_EPIDEMIC,
    FIELD_REPORT_STATUS_EARLY_WARNING,
    type ReportType,
} from '#utils/constants';
import { getUserName } from '#utils/domain/user';
import { useRequest } from '#utils/restRequest';

import CovidNumericDetails from './CovidNumericDetails';
import EarlyWarningNumericDetails from './EarlyWarningNumericDetails';
import EpidemicNumericDetails from './EpidemicNumericDetails';
import EventNumericDetails from './EventNumericDetails';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const { fieldReportId } = useParams<{ fieldReportId: string }>();

    const {
        api_region_name,
        api_action_org,
        api_field_report_bulletin,
        api_request_choices,
    } = useGlobalEnums();

    const requestChoicesMap = listToMap(
        api_request_choices,
        // NOTE: we are converting the type of option.key to number
        (option) => Number(option.key),
        (option) => option.value,
    );

    const regionNameMap = listToMap(
        api_region_name,
        (option) => option.key,
        (option) => option.value,
    );

    const bulletinMap = listToMap(
        api_field_report_bulletin,
        (option) => option.key,
        (option) => option.value,
    );

    const organizationMap = listToMap(
        api_action_org,
        (option) => option.key,
        (option) => option.value,
    );

    const {
        pending: fetchingFieldReport,
        response: fieldReportResponse,
        error: fieldReportResponseError,
    } = useRequest({
        skip: isNotDefined(fieldReportId),
        url: '/api/v2/field-report/{id}/',
        pathVariables: {
            id: Number(fieldReportId),
        },
    });

    // ALWAYS

    const disasterType = fieldReportResponse?.dtype_details?.name;
    const actionsTaken = fieldReportResponse?.actions_taken;
    const countries = fieldReportResponse?.countries_details;
    const districts = fieldReportResponse?.districts_details;
    const eventDetails = fieldReportResponse?.event_details;
    const summary = fieldReportResponse?.summary;
    const contacts = fieldReportResponse?.contacts;
    const requestAssistance = fieldReportResponse?.request_assistance;
    const nsRequestAssistance = fieldReportResponse?.ns_request_assistance;
    const visibility = fieldReportResponse?.visibility_display;
    const startDate = fieldReportResponse?.start_date;
    const otherSources = fieldReportResponse?.other_sources;
    const description = fieldReportResponse?.description;
    const actionsOthers = fieldReportResponse?.actions_others;
    const sources = fieldReportResponse?.sources;

    // NOTE: Only in EPIDEMIC or EVENT or EARLY WARNING

    const bulletin = fieldReportResponse?.bulletin;

    // NOTE: Only in EPIDEMIC or COVID

    const epiNotesSinceLastFr = fieldReportResponse?.epi_notes_since_last_fr;
    const sitFieldsDate = fieldReportResponse?.sit_fields_date;

    // NOTE: Only in COVID
    const externalPartners = fieldReportResponse?.external_partners_details;
    const supportedActivities = fieldReportResponse?.supported_activities_details;
    const notesHealth = fieldReportResponse?.notes_health;
    const notesNs = fieldReportResponse?.notes_ns;
    const notesSocioeco = fieldReportResponse?.notes_socioeco;
    const dref = fieldReportResponse?.dref;
    const appeal = fieldReportResponse?.appeal;
    const fact = fieldReportResponse?.fact;
    const emergencyResponseUnit = fieldReportResponse?.emergency_response_unit;

    // NOTE: Only in EW

    const forecastBasedAction = fieldReportResponse?.forecast_based_action;
    // const forecastBasedResponse: number | undefined = fieldReportResponse
    //     ?.forecast_based_response;

    // NOTE: Not coming from form
    const regions = fieldReportResponse?.regions_details;
    const reportDate = fieldReportResponse?.report_date;

    const user = getUserName(fieldReportResponse?.user_details);

    const lastTouchedAt = fieldReportResponse?.updated_at ?? fieldReportResponse?.created_at;
    const rdrt = fieldReportResponse?.rdrt;
    const epiSources = fieldReportResponse?.epi_figures_source_display;

    const getReportType = (): ReportType => {
        if (fieldReportResponse?.status === FIELD_REPORT_STATUS_EARLY_WARNING) {
            return 'EW';
        }

        if (fieldReportResponse?.is_covid_report) {
            return 'COVID';
        }

        if (fieldReportResponse?.dtype === DISASTER_TYPE_EPIDEMIC) {
            return 'EPI';
        }

        return 'EVT';
    };
    const reportType = getReportType();
    const isEpidemicOrCovid = reportType === 'EPI' || reportType === 'COVID';

    const plannedResponses = [
        {
            key: 'dref',
            title: strings.fieldReportDREFTitle,
            value: reportType !== 'COVID' ? dref : undefined,
        },
        {
            key: 'appeal',
            title: strings.fieldReportEmergencyAppealTitle,
            value: reportType !== 'COVID' ? appeal : undefined,
        },
        {
            key: 'rdrt',
            title: strings.fieldReportRDRTTitle,
            // FIXME: We do not know when to hide this field
            value: rdrt,
        },
        {
            key: 'fact',
            title: strings.fieldReportRapidResponseTitle,
            value: reportType !== 'COVID' ? fact : undefined,
        },
        {
            key: 'ifrc-staff',
            title: strings.fieldReportEmergencyResponseTitle,
            value: reportType !== 'COVID' ? emergencyResponseUnit : undefined,
        },
        /*
        {
            key: 'forecast-based-response',
            title: 'Forecast Based Response',
            // FIXME: We do not know when to hide this field
            value: forecastBasedResponse,
        },
        */
        {
            key: 'forecast-based-action',
            title: strings.fieldReportForecastBasedTitle,
            value: reportType === 'EW' ? forecastBasedAction : undefined,
        },
    ].filter((plannedResponse) => isDefined(plannedResponse.value) && plannedResponse.value !== 0);

    // FIXME: Translation Warning Banner should be shown
    // FIXME: Breadcrumbs

    const shouldHideDetails = fetchingFieldReport
        || isDefined(fieldReportResponseError);

    const regionNames = regions
        ?.map((region) => (
            isDefined(region.name)
                ? regionNameMap?.[region.name]
                : undefined
        ))
        .filter(isDefined)
        .join(', ');
    const districtNames = districts
        ?.map((district) => district.name)
        .join(', ');

    const showDateOfData = isEpidemicOrCovid && isTruthyString(sitFieldsDate);
    const showEpiSource = isEpidemicOrCovid && isTruthyString(epiSources);

    return (
        <Page
            title={strings.fieldReportTitle}
            heading={shouldHideDetails ? strings.fieldReportDefaultHeading : summary}
            breadcrumbs={(
                <Breadcrumbs>
                    <Link to="home">
                        {strings.home}
                    </Link>
                    <Link to="emergencies">
                        {strings.emergencies}
                    </Link>
                    {fieldReportResponse?.summary}
                </Breadcrumbs>
            )}
            actions={(
                <Link
                    to="fieldReportFormEdit"
                    urlParams={{ fieldReportId }}
                    variant="secondary"
                    disabled={shouldHideDetails}
                >
                    {strings.editReportButtonLabel}
                </Link>
            )}
            description={!shouldHideDetails && (
                <ListView
                    layout="block"
                    spacing="sm"
                >
                    <ListView
                        spacing="sm"
                        layoutOptions={{ wrap: true }}
                    >
                        <Text>{disasterType}</Text>
                        <Text>/</Text>
                        <Text>
                            {countries?.map((country, i) => (
                                <Fragment key={country.id}>
                                    <Link
                                        to="countriesLayout"
                                        urlParams={{ countryId: country.id }}
                                    >
                                        {country.name}
                                    </Link>
                                    {i !== countries.length - 1 ? ', ' : null}
                                </Fragment>
                            ))}
                        </Text>
                        {eventDetails && (
                            <>
                                <Text>/</Text>
                                <Link
                                    to="emergenciesLayout"
                                    urlParams={{ emergencyId: eventDetails.id }}
                                >
                                    {eventDetails.name}
                                </Link>
                            </>
                        )}
                    </ListView>
                    <Description variant="light">
                        {resolveToComponent(strings.lastUpdatedByLabel, {
                            user: user || '--',
                            date: <DateDisplay value={lastTouchedAt} />,
                            region: regionNames || '--',
                            district: districtNames || '--',
                        })}
                    </Description>
                </ListView>
            )}
            contentOriginalLanguage={fieldReportResponse?.translation_module_original_language}
        >
            {fetchingFieldReport && (
                <Message pending />
            )}
            {isDefined(fieldReportResponseError) && (
                <DetailsFailedToLoadMessage
                    description={fieldReportResponseError.value.messageForNotification}
                />
            )}
            {!shouldHideDetails && (
                <>
                    <DataDisplayList
                        layout="grid"
                        layoutOptions={{ numPreferredColumns: 3 }}
                        variant="strong-value"
                    >
                        <DataDisplay
                            label={strings.visibilityLabel}
                            value={visibility}
                        />
                        <DataDisplay
                            label={reportType === 'EW'
                                ? strings.forecastedDateLabel
                                : strings.startDateLabel}
                            value={startDate}
                            valueType="date"
                        />
                        <DataDisplay
                            label={strings.reportDateLabel}
                            value={reportDate}
                            valueType="date"
                        />
                        {reportType === 'COVID' && (
                            <DataDisplay
                                label={strings.covidFieldReportLabel}
                                value
                                valueType="boolean"
                            />
                        )}
                    </DataDisplayList>
                    <Section heading={strings.numericDetailsTitle}>
                        {(showDateOfData || showEpiSource) && (
                            <DataDisplayList
                                layout="grid"
                                layoutOptions={{ numPreferredColumns: 3 }}
                                variant="plain"
                            >
                                {showDateOfData && (
                                    <DataDisplay
                                        label={strings.dateOfData}
                                        value={sitFieldsDate}
                                        valueType="date"
                                    />
                                )}
                                {showEpiSource && (
                                    <DataDisplay
                                        label={strings.epiSource}
                                        value={epiSources}
                                    />
                                )}
                            </DataDisplayList>
                        )}
                        <ListView
                            layout="grid"
                            layoutOptions={{ numPreferredColumns: 4 }}
                        >
                            {reportType === 'COVID' && (
                                <CovidNumericDetails
                                    value={fieldReportResponse}
                                />
                            )}
                            {reportType === 'EPI' && (
                                <EpidemicNumericDetails
                                    value={fieldReportResponse}
                                />
                            )}
                            {reportType === 'EVT' && (
                                <EventNumericDetails
                                    value={fieldReportResponse}
                                />
                            )}
                            {reportType === 'EW' && (
                                <EarlyWarningNumericDetails
                                    value={fieldReportResponse}
                                />
                            )}
                        </ListView>
                    </Section>
                    {/* NOTE: there was no condition in old details */}
                    {isEpidemicOrCovid && isTruthyString(epiNotesSinceLastFr) && (
                        <Section heading={strings.notesLabel}>
                            <HtmlDisplay value={epiNotesSinceLastFr} />
                        </Section>
                    )}
                    {isTruthyString(otherSources) && (
                        <Section heading={strings.sourcesForDataMarkedLabel}>
                            <HtmlDisplay value={otherSources} />
                        </Section>
                    )}
                    {isTruthyString(description) && (
                        <Section
                            heading={reportType === 'EW'
                                ? strings.riskAnalysisTitle
                                : strings.descriptionTitle}
                        >
                            <HtmlDisplay value={description} />
                        </Section>
                    )}
                    <Section heading={strings.requestForAssistanceHeading}>
                        <DataDisplayList variant="strong-value">
                            <DataDisplay
                                label={strings.governmentAssistanceLabel}
                                value={requestAssistance}
                                valueType="boolean"
                            />
                            <DataDisplay
                                label={strings.nsAssistanceLabel}
                                value={nsRequestAssistance}
                                valueType="boolean"
                            />
                        </DataDisplayList>
                    </Section>
                    {isDefined(bulletin) && reportType !== 'COVID' && (
                        <Section heading={strings.informationBulletinPublishedLabel}>
                            <Text>
                                {bulletinMap?.[bulletin] ?? '--'}
                            </Text>
                        </Section>
                    )}
                    {actionsTaken?.map((actionTaken) => {
                        if (
                            actionTaken.actions_details.length <= 0
                            && isFalsyString(actionTaken.summary)
                        ) {
                            return null;
                        }

                        const actionsGroupedByCategory = listToGroupList(
                            actionTaken.actions_details,
                            (item) => item.category ?? '<no-key>',
                            (item) => item,
                        );
                        const categoryItems = mapToList(
                            actionsGroupedByCategory,
                            (item, key) => ({
                                category: key as CategoryType,
                                actions: item,
                            }),
                        );

                        return (
                            <Section
                                key={actionTaken.id}
                                heading={resolveToComponent(
                                    strings.actionsTakenHeading,
                                    { organization: organizationMap?.[actionTaken.organization] },
                                )}
                            >
                                {categoryItems?.map((value) => (
                                    <ListView
                                        key={value.category}
                                        layout="block"
                                        spacing="sm"
                                    >
                                        <Heading variant="group">
                                            {value.category}
                                        </Heading>
                                        {value.actions.map((action) => (
                                            <InlineView
                                                key={action.id}
                                                before={<CheckboxCircleLineIcon />}
                                                spacing="sm"
                                            >
                                                {action.name}
                                            </InlineView>
                                        ))}
                                        {reportType === 'COVID' && value.category === 'Health' && (
                                            <DataDisplay
                                                label={strings.fieldReportDetailsNotes}
                                                value={notesHealth}
                                                variant="plain"
                                            />
                                        )}
                                        {reportType === 'COVID' && value.category === 'NS Institutional Strengthening' && (
                                            <DataDisplay
                                                label={strings.fieldReportDetailsNotes}
                                                value={notesNs}
                                                variant="plain"
                                            />
                                        )}
                                        {reportType === 'COVID' && value.category === 'Socioeconomic Interventions' && (
                                            <DataDisplay
                                                label={strings.fieldReportDetailsNotes}
                                                value={notesSocioeco}
                                                variant="plain"
                                            />
                                        )}
                                    </ListView>
                                ))}
                                <DataDisplay
                                    label={strings.fieldReportDetailsSummary}
                                    value={actionTaken.summary}
                                />
                            </Section>
                        );
                    })}
                    {isTruthyString(actionsOthers) && (
                        <Section heading={strings.actionsTakenByOthersHeading}>
                            <HtmlDisplay value={actionsOthers} />
                        </Section>
                    )}
                    {/* NOTE: There was not condition on old details */}
                    {isDefined(externalPartners) && externalPartners.length > 0 && reportType === 'COVID' && (
                        <Section heading={strings.externalPartnersLabel}>
                            <ul>
                                {externalPartners.map((partner) => (
                                    <li key={partner.id}>
                                        {partner?.name || '--'}
                                    </li>
                                ))}
                            </ul>
                        </Section>
                    )}
                    {/* NOTE: There was not condition on old details */}
                    {isDefined(supportedActivities) && supportedActivities.length > 0 && reportType === 'COVID' && (
                        <Section heading={strings.supportedActivitiesLabel}>
                            <ul>
                                {supportedActivities.map((supportedActivity) => (
                                    <li key={supportedActivity.id}>
                                        {supportedActivity?.name || '--'}
                                    </li>
                                ))}
                            </ul>
                        </Section>
                    )}
                    {plannedResponses.length > 0 && (
                        <Section heading={strings.plannedResponsesLabel}>
                            <DataDisplayList variant="plain">
                                {plannedResponses.map((plannedResponse) => (
                                    <DataDisplay
                                        key={plannedResponse.key}
                                        label={plannedResponse.title}
                                        value={isDefined(plannedResponse.value)
                                            ? requestChoicesMap?.[plannedResponse.value]
                                            : undefined}
                                    />
                                ))}
                            </DataDisplayList>
                        </Section>
                    )}
                    {isDefined(sources) && sources.length > 0 && (
                        <Section heading={strings.sourcesTitle}>
                            <DataDisplayList variant="plain">
                                {sources.map((source) => (
                                    <DataDisplay
                                        key={source.id}
                                        label={source.stype}
                                        value={source.spec}
                                    />
                                ))}
                            </DataDisplayList>
                        </Section>
                    )}
                    {isDefined(contacts) && contacts.length > 0 && (
                        <Section heading={strings.contactTitle}>
                            <DataDisplayList spacing="md">
                                {contacts.map((contact) => (
                                    <DataDisplay
                                        key={contact.id}
                                        layout="block"
                                        label={contact.ctype}
                                        value={joinList([
                                            isTruthyString(contact.name)
                                                ? contact.name
                                                : undefined,
                                            isTruthyString(contact.title)
                                                ? contact.title
                                                : undefined,
                                            isTruthyString(contact.email) ? (
                                                <Link
                                                    key={contact.email}
                                                    href={`mailto:${contact.email}`}
                                                    variant="underline"
                                                >
                                                    {contact.email}
                                                </Link>
                                            ) : undefined,
                                            isTruthyString(contact.phone) ? (
                                                <Link
                                                    key={contact.phone}
                                                    href={`tel:${contact.phone}`}
                                                    variant="underline"
                                                >
                                                    {contact.phone}
                                                </Link>
                                            ) : undefined,
                                        ].filter(isDefined), ', ')}
                                    />
                                ))}
                            </DataDisplayList>
                        </Section>
                    )}
                </>
            )}
        </Page>
    );
}

Component.displayName = 'FieldReportDetails';
