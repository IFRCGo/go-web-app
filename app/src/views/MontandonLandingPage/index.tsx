import {
    DrefTwoIcon,
    MailIcon,
    ShareLineIcon,
} from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    DataDisplay,
    DataDisplayList,
    Dropdown,
    Heading,
    ListView,
    Section,
    Text,
} from '@ifrc-go/ui/next';
import { resolveToComponent } from '@ifrc-go/ui/utils';

import EmbeddedVideo from '#components/next/domain/EmbeddedVideo';
import Link from '#components/next/Link';
import Page from '#components/next/Page';

import i18n from './i18n.json';

// NOTE: These are links and email bodies and don't need to be translated
const emailSubject = encodeURIComponent('Explore Montandon Data');
const linkToMontandonStacBrowser = 'https://ifrcgo.org/stac-browser/';
const emailBody = encodeURIComponent(`Sharing with you a link to Montandon API: ${linkToMontandonStacBrowser}`);
const mailtoLink = `mailto:?subject=${emailSubject}&body=${emailBody}`;
const linkToMontandonNotebooks = 'https://ifrcgo.org/montandon-notebooks/';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    return (
        <Page
            title={strings.montandonPageTitle}
            heading={strings.montandonHeading}
            description={strings.montandonHeadingDescription}
            actions={(
                <>
                    <Dropdown
                        label={strings.sourcePopupTitle}
                        before={<DrefTwoIcon />}
                        popupSize="md"
                    >
                        <Section heading={strings.sourcePopupTitle}>
                            <DataDisplayList>
                                <DataDisplay
                                    label={strings.stacIdLabel}
                                    value={strings.stacIdValue}
                                    valueType="text"
                                />
                                <DataDisplay
                                    label={strings.stacVersionLabel}
                                    value={strings.stacVersionValue}
                                    valueType="text"
                                />
                                <DataDisplay
                                    label={strings.validLabel}
                                    value={strings.validValue}
                                    valueType="text"
                                />
                            </DataDisplayList>
                            <Text>
                                {strings.stacLocationText}
                            </Text>
                            <Link
                                href="https://montandon-eoapi-stage.ifrc.org/stac/"
                                external
                            >
                                https://montandon-eoapi-stage.ifrc.org/stac/
                            </Link>
                        </Section>
                    </Dropdown>
                    <Dropdown
                        label={strings.sharePopupTitle}
                        before={<ShareLineIcon />}
                        popupSize="md"
                    >
                        <Section
                            heading={strings.sharePopupTitle}
                            footerActions={(
                                <Link
                                    href={mailtoLink}
                                    before={<MailIcon />}
                                    variant="secondary"
                                    external
                                >
                                    {strings.emailLabel}
                                </Link>
                            )}
                        >
                            <Text>
                                {strings.shareUrlLabel}
                            </Text>
                            <Link
                                href="https://radiantearth.github.io/stac-browser/#/external/montandon-eoapi-stage.ifrc.org/stac/"
                                external
                            >
                                https://radiantearth.github.io/stac-browser/#/external/montandon-eoapi-stage.ifrc.org/stac/
                            </Link>
                        </Section>
                    </Dropdown>
                </>
            )}
            info={(
                <EmbeddedVideo
                    src="https://www.youtube.com/embed/BEWxqYfrQek"
                    title={strings.videoTitle}
                />
            )}
        >
            <Section
                footerActions={(
                    <Link
                        href={linkToMontandonStacBrowser}
                        variant="secondary"
                        external
                    >
                        {strings.exploreRadiantEarthLabel}
                    </Link>
                )}
            >
                <Card heading={strings.gettingStartedGuide}>
                    <Heading>
                        {strings.guideGetYourToken}
                    </Heading>
                    <ol type="a">
                        <li>
                            {resolveToComponent(
                                strings.guideVisitAccountPage,
                                {
                                    goAccountPageLink: (
                                        <Link
                                            to="accountDetails"
                                            variant="underline"
                                        >
                                            {strings.goAccountPageLinkButtonTitle}
                                        </Link>
                                    ),
                                },
                            )}
                        </li>
                        <li>{strings.guideGenerateNewToken}</li>
                        <li>{strings.guideSaveToken}</li>
                    </ol>
                    <Heading>
                        {strings.guideExploreData}
                    </Heading>
                    <ol type="a">
                        <li>
                            {resolveToComponent(
                                strings.guideMontandonNotebooks,
                                {
                                    montandonNotebookLink: (
                                        <Link
                                            href={linkToMontandonNotebooks}
                                            variant="underline"
                                            external
                                        >
                                            {strings.montandonNotebooksLinkButtonTitle}
                                        </Link>
                                    ),
                                },
                            )}
                        </li>
                        <li>
                            {resolveToComponent(
                                strings.guideStacBrowser,
                                {
                                    montandonStacBrowserLink: (
                                        <Link
                                            href={linkToMontandonStacBrowser}
                                            variant="underline"
                                            external
                                        >
                                            {strings.montandonStacBrowserLinkButtonTitle}
                                        </Link>
                                    ),
                                },
                            )}
                        </li>
                    </ol>
                </Card>
                <ListView
                    layout="grid"
                    layoutOptions={{ minColumnSize: 'lg' }}
                >
                    <Card heading={strings.blogPosts}>
                        <Link
                            href="https://ifrcgoproject.medium.com/toward-a-more-comprehensive-understanding-of-disasters-fc422d65377"
                            external
                        >
                            {strings.leveragingDataBlogPostTitle}
                        </Link>
                        <Link
                            href="https://ifrcgoproject.medium.com/scaled-up-ambitions-require-scaled-up-systems-4a92456fab59"
                            external
                        >
                            {strings.scaledUpSystemsBlogPostTitle}
                        </Link>
                    </Card>
                    <Card heading={strings.contact}>
                        <Link
                            href="mailto:im@ifrc.org"
                            variant="primary"
                            external
                        >
                            im@ifrc.org
                        </Link>
                        <Text>
                            {strings.contactText}
                        </Text>
                    </Card>
                </ListView>
            </Section>
        </Page>
    );
}

Component.displayName = 'montandonLandingPage';
