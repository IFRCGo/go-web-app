import { Fragment } from 'react';
import { useParams } from 'react-router-dom';
import { PencilFillIcon } from '@ifrc-go/icons';
import {
    useBooleanState,
    useTranslation,
} from '@ifrc-go/ui/hooks';
import {
    Breadcrumbs,
    Button,
    Card,
    DataDisplay,
    DateDisplay,
    HtmlDisplay,
    Image,
    ListView,
    Message,
    Section,
    Tag,
} from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
    isTruthyString,
} from '@togglecorp/fujs';

import DetailsFailedToLoadMessage from '#components/next/domain/DetailsFailedToLoadMessage';
import Link from '#components/next/Link';
import Page from '#components/next/Page';
import { useRequest } from '#utils/restRequest';

import FlashUpdateExportModal from './FlashUpdateExportModal';
import FlashUpdateShareModal from './FlashUpdateShareModal';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const { flashUpdateId } = useParams<{ flashUpdateId: string }>();
    const [
        showExportModal,
        {
            setTrue: setShowExportModalTrue,
            setFalse: setShowExportModalFalse,
        },
    ] = useBooleanState(false);

    const [
        showShareModal,
        {
            setTrue: setShowShareModalTrue,
            setFalse: setShowShareModalFalse,
        },
    ] = useBooleanState(false);

    const {
        pending: fetchingFlashUpdate,
        response: flashUpdateResponse,
        error: flashUpdateResponseError,
    } = useRequest({
        skip: isNotDefined(flashUpdateId),
        url: '/api/v2/flash-update/{id}/',
        pathVariables: isNotDefined(flashUpdateId) ? undefined : {
            id: Number(flashUpdateId),
        },
    });

    const definedActions = flashUpdateResponse?.actions_taken?.filter(
        (actionTaken) => (
            (isDefined(actionTaken.actions) && actionTaken.actions.length > 0)
            || isTruthyString(actionTaken.summary)
        ),
    );

    const shouldHideDetails = fetchingFlashUpdate
        || isDefined(flashUpdateResponseError);

    const countryDistricts = flashUpdateResponse?.country_district;
    const mapFiles = flashUpdateResponse?.map_files;
    const graphicsFiles = flashUpdateResponse?.graphics_files;
    const references = flashUpdateResponse?.references;

    const pageTitle = (isDefined(flashUpdateResponse) && isDefined(flashUpdateResponse.title))
        ? resolveToString(
            strings.flashUpdateDetailsPageTitle,
            { flashUpdateName: flashUpdateResponse?.title },
        ) : strings.flashUpdatePageTitleFallback;

    return (
        <Page
            title={pageTitle}
            heading={flashUpdateResponse?.title ?? strings.flashUpdateDetailsHeading}
            breadcrumbs={(
                <Breadcrumbs>
                    <Link to="home">
                        {strings.home}
                    </Link>
                    <Link to="emergencies">
                        {strings.emergencies}
                    </Link>
                    {flashUpdateResponse?.title}
                </Breadcrumbs>
            )}
            actions={flashUpdateResponse && (
                <>
                    <Button
                        name={undefined}
                        onClick={setShowExportModalTrue}
                    >
                        {strings.flashUpdateExport}
                    </Button>
                    <Button
                        name={undefined}
                        onClick={setShowShareModalTrue}
                    >
                        {strings.flashUpdateShare}
                    </Button>
                    <Link
                        to="flashUpdateFormEdit"
                        urlParams={{ flashUpdateId }}
                        before={<PencilFillIcon />}
                        variant="primary"
                        disabled={shouldHideDetails}
                    >
                        {strings.flashUpdateEdit}
                    </Link>
                </>
            )}
            description={!shouldHideDetails && countryDistricts && countryDistricts.map(
                (country, i) => (
                    <Fragment key={country.country_details.id}>
                        <Link
                            to="countriesLayout"
                            urlParams={{ countryId: country.country_details.id }}
                            withLinkIcon
                        >
                            {country.country_details.name}
                        </Link>
                        {i !== countryDistricts.length - 1 && ', '}
                    </Fragment>
                ),
            )}
            contentOriginalLanguage={flashUpdateResponse?.translation_module_original_language}
        >
            {fetchingFlashUpdate && (
                <Message pending />
            )}
            {isDefined(flashUpdateResponseError) && (
                <DetailsFailedToLoadMessage
                    description={flashUpdateResponseError.value.messageForNotification}
                />
            )}
            {!shouldHideDetails && flashUpdateResponse && (
                <>
                    {isTruthyString(flashUpdateResponse.situational_overview) && (
                        <Section heading={strings.flashUpdateSituationalOverviewHeading}>
                            <HtmlDisplay value={flashUpdateResponse.situational_overview} />
                        </Section>
                    )}
                    {isDefined(mapFiles) && mapFiles.length > 0 && (
                        <Section
                            heading={strings.flashUpdateMapHeading}
                            layout="grid"
                            layoutOptions={{ numPreferredColumns: 4 }}
                        >
                            {mapFiles.map((item) => (
                                <Image
                                    key={item.id}
                                    src={item.file}
                                    alt={item.caption || strings.flashUpdateMapHeading}
                                    size="md"
                                />
                            ))}
                        </Section>
                    )}
                    {isDefined(graphicsFiles) && graphicsFiles.length > 0 && (
                        <Section
                            heading={strings.flashUpdateImagesHeading}
                            layout="grid"
                            layoutOptions={{ numPreferredColumns: 4 }}
                        >
                            {graphicsFiles.map((item) => (
                                <Image
                                    key={item.id}
                                    src={item.file}
                                    alt={item.caption || strings.flashUpdateImagesHeading}
                                    caption={item.caption}
                                    size="md"
                                />
                            ))}
                        </Section>
                    )}
                    {isDefined(definedActions) && (
                        <Section
                            heading={strings.flashUpdateActionTakenHeading}
                            layout="grid"
                            layoutOptions={{ numPreferredColumns: 2, minColumnSize: 'md' }}
                        >
                            {definedActions.map((actionTaken) => (
                                <Card
                                    key={actionTaken.id}
                                    heading={actionTaken.organization_display}
                                >
                                    {isTruthyString(actionTaken.summary) && (
                                        <DataDisplay
                                            label={strings.flashUpdateActionDescription}
                                            value={actionTaken.summary}
                                        />
                                    )}
                                    {actionTaken.action_details.length > 0 && (
                                        <DataDisplay
                                            label={strings.flashUpdateActions}
                                            layout="block"
                                            value={(
                                                <ListView
                                                    spacing="xs"
                                                    layoutOptions={{ wrap: true }}
                                                >
                                                    {actionTaken.action_details.map(
                                                        (actionDetail) => (
                                                            <Tag
                                                                key={actionDetail.id}
                                                                label={actionDetail.name}
                                                            />
                                                        ),
                                                    )}
                                                </ListView>
                                            )}
                                        />
                                    )}
                                </Card>
                            ))}
                        </Section>
                    )}
                    {isDefined(references) && references.length > 0 && (
                        <Section
                            heading={strings.flashUpdateResourcesHeading}
                            layout="grid"
                            layoutOptions={{ numPreferredColumns: 3, minColumnSize: 'md' }}
                        >
                            {references.map((reference) => (
                                <Card
                                    key={reference.id}
                                    heading={reference.source_description}
                                    withCompactHeading
                                    description={<DateDisplay value={reference.date} />}
                                >
                                    {isTruthyString(reference.url) && (
                                        <Link
                                            href={reference.url}
                                            external
                                        >
                                            {strings.flashUpdateReference}
                                        </Link>
                                    )}
                                    {isTruthyString(reference.document_details?.file) && (
                                        <Link
                                            href={reference.document_details.file}
                                            external
                                            download
                                            variant="secondary"
                                        >
                                            {strings.flashUpdateDownloadDocument}
                                        </Link>
                                    )}
                                </Card>
                            ))}
                        </Section>
                    )}
                </>
            )}
            {showShareModal && isDefined(flashUpdateId) && (
                <FlashUpdateShareModal
                    onClose={setShowShareModalFalse}
                    id={Number(flashUpdateId)}
                />
            )}
            {showExportModal && isDefined(flashUpdateId) && (
                <FlashUpdateExportModal
                    onClose={setShowExportModalFalse}
                    id={Number(flashUpdateId)}
                />
            )}
        </Page>
    );
}

Component.displayName = 'FlashUpdateDetails';
