import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    Image,
    ListView,
    Section,
    Text,
} from '@ifrc-go/ui/next';

import arcLogo from '#assets/icons/arc_logo.png';
import aurcLogo from '#assets/icons/aurc_logo.svg';
import brcLogo from '#assets/icons/brc_logo.png';
import crafdLogo from '#assets/icons/crafd_logo.png';
import crcLogo from '#assets/icons/crc_logo.png';
import dnkLogo from '#assets/icons/dnk_logo.png';
import echoLogo from '#assets/icons/echo.png';
import ericLogo from '#assets/icons/ericsson_logo.png';
import esprcLogo from '#assets/icons/esp_logo.svg';
import frcLogo from '#assets/icons/frc_logo.png';
import jrcLogo from '#assets/icons/jrc_logo.png';
import nlrcLogo from '#assets/icons/nlrc_logo.jpg';
import pdcLogo from '#assets/icons/pdc_logo.svg';
import sidaLogo from '#assets/icons/Sida.png';
import swedishRedCrossLogo from '#assets/icons/swedish_red_cross.svg';
import swissLogo from '#assets/icons/swiss.svg';
import usAidLogo from '#assets/icons/us_aid.svg';
import EmbeddedVideo from '#components/next/domain/EmbeddedVideo';
import Link from '#components/next/Link';
import Page from '#components/next/Page';
import { useRequest } from '#utils/restRequest';

import VideoList from './VideoList';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const {
        pending: contactsPending,
        response: contactsResponse,
    } = useRequest({
        url: '/api/v2/main_contact/',
    });

    const supporters = [
        {
            href: 'https://www.redcross.org/',
            src: arcLogo,
            alt: strings.redCrossImageAmericanAlt,
        },
        {
            href: 'https://www.redcross.org.au/',
            src: aurcLogo,
            alt: strings.redCrossImageAustralianAlt,
        },
        {
            href: 'https://www.redcross.org.uk/',
            src: brcLogo,
            alt: strings.redCrossImageBritishAlt,
        },
        {
            href: 'https://www.redcross.ca/',
            src: crcLogo,
            alt: strings.redCrossImageCanadaAlt,
        },
        {
            href: 'https://en.rodekors.dk/',
            src: dnkLogo,
            alt: strings.redCrossImageDanishAlt,
        },
        {
            href: 'https://www.redcross.fi/',
            src: frcLogo,
            alt: strings.redCrossImageFinnishAlt,
        },
        {
            href: 'https://www.jrc.or.jp/english/',
            src: jrcLogo,
            alt: strings.redCrossImageJapaneseAlt,
        },
        {
            href: 'https://www.rodekruis.nl/',
            src: nlrcLogo,
            alt: strings.redCrossImageNetherlandsAlt,
        },
        {
            href: 'https://www2.cruzroja.es/',
            src: esprcLogo,
            alt: strings.redCrossImageSpanishAlt,
        },
        {
            href: 'https://www.rodakorset.se/',
            src: swedishRedCrossLogo,
            alt: strings.redCrossImageSwedishAlt,
        },
        {
            href: 'https://www.admin.ch/gov/de/start.html',
            src: swissLogo,
            alt: strings.visitSwissImageAlt,
        },
        {
            href: 'https://www.usaid.gov/',
            src: usAidLogo,
            alt: strings.visitUSAidImageAlt,
        },
        {
            href: 'https://www.ericsson.com/en',
            src: ericLogo,
            alt: strings.ericImageAlt,
        },
        {
            href: 'https://www.pdc.org/',
            src: pdcLogo,
            alt: strings.visitPDCImageAlt,
        },
        {
            href: 'https://civil-protection-humanitarian-aid.ec.europa.eu/',
            src: echoLogo,
            alt: strings.visitEchoImageAlt,
        },
        {
            href: 'https://www.sida.se/en',
            src: sidaLogo,
            alt: strings.visitSidaImageAlt,
        },
        {
            href: 'https://crafd.io/',
            src: crafdLogo,
            alt: strings.visitCrafdImageAlt,
        },
    ];

    return (
        <Page
            title={strings.aboutResourcesTitle}
            heading={strings.aboutResources}
            description={strings.resourcesDescription}
            info={(
                <EmbeddedVideo
                    title={strings.introductionVideoTitle}
                    src="https://www.youtube.com/embed/dwPsQzla9A4"
                />
            )}
        >
            <Section
                heading={strings.goUserGuidance}
                withCenteredHeader
                layout="block"
                layoutOptions={{ align: 'center' }}
            >
                <Card
                    heading={strings.goReferenceMaterial}
                    description={strings.goUserReferenceMaterial}
                    layout="grid"
                >
                    <Link
                        href="https://go-wiki.ifrc.org"
                        external
                    >
                        {strings.visitGoWiki}
                    </Link>
                    <Link
                        href="https://ifrcgoproject.medium.com/"
                        external
                    >
                        {strings.goBlog}
                    </Link>
                    <Link
                        href="https://app.powerbi.com/view?r=eyJrIjoiMmE2OTg5ZDgtYzMyNC00NjQ1LWJkZWUtMDI1ZDc5M2Q5ZDFlIiwidCI6ImEyYjUzYmU1LTczNGUtNGU2Yy1hYjBkLWQxODRmNjBmZDkxNyIsImMiOjh9"
                        external
                    >
                        {strings.goUserAnalytics}
                    </Link>
                    <Link
                        href="https://ifrcorg.sharepoint.com/:f:/s/IFRCSharing/IgAmkDg721IMS583E7pK8PNLAcj-f3J-clDD93ciM43cq2g?e=DJfaVp"
                        external
                    >
                        {strings.goWorkplan}
                    </Link>
                </Card>
            </Section>
            <Section
                heading={strings.referenceVideos}
                withCenteredHeader
            >
                <VideoList />
            </Section>
            <Section
                heading={strings.ifrcResources}
                withCenteredHeader
                layout="grid"
                layoutOptions={{ numPreferredColumns: 3 }}
            >
                <Card heading={strings.aboutLearnIm}>
                    <Link to="surgeCatalogueInformationManagement">
                        {strings.aboutSurgeImSupport}
                    </Link>
                    <Link
                        href="https://learn-sims.org/"
                        external
                    >
                        {strings.aboutSimsNetwork}
                    </Link>
                    <Link
                        href="https://communities.ifrc.org/"
                        external
                    >
                        {strings.aboutImCommunity}
                    </Link>
                    <Link
                        href="https://ifrc.csod.com/ui/lms-learner-playlist/PlaylistDetails?playlistId=c636fd73-0ade-4ba7-8b21-5432faa94fa6"
                        external
                    >
                        {strings.aboutImLearningPracticum}
                    </Link>
                    <Link
                        href="https://app.fabric.microsoft.com/view?r=eyJrIjoiY2JkYjJmNTUtM2E0MC00YTU0LWJmOTAtNWM1Y2VmN2Q2OWUzIiwidCI6ImEyYjUzYmU1LTczNGUtNGU2Yy1hYjBkLWQxODRmNjBmZDkxNyIsImMiOjh9"
                        external
                    >
                        {strings.aboutImLearningMaterials}
                    </Link>
                    <Link
                        href="https://ifrcorg.sharepoint.com/sites/IFRCSharing/Shared%20Documents/Forms/AllItems.aspx?id=%2Fsites%2FIFRCSharing%2FShared%20Documents%2FGLOBAL%20SURGE%2FCatalogue%20of%20Surge%20services%20%28final%29%2Fim"
                        external
                    >
                        {strings.aboutImCompetencyFramework}
                    </Link>
                </Card>
                <Card heading={strings.aboutGuidanceMaterial}>
                    <Link
                        href="https://www.cash-hub.org/"
                        external
                    >
                        {strings.aboutCashHub}
                    </Link>
                    <Link
                        href="https://www.communityengagementhub.org/"
                        external
                    >
                        {strings.aboutCommunityHub}
                    </Link>
                    <Link
                        href="https://preparecenter.org/"
                        external
                    >
                        {strings.aboutDisasterPreparednessCenter}
                    </Link>
                    <Link
                        href="https://preparecenter.org/toolkit/data-playbook-toolkit-v1/"
                        external
                    >
                        {strings.aboutDataPlaybook}
                    </Link>
                    <Link
                        href="https://surgelearning.ifrc.org/resources/core-competency-framework-surge-personnel"
                        external
                    >
                        {strings.aboutCoreCompetencyFramework}
                    </Link>
                </Card>
                <Card heading={strings.aboutOtherResources}>
                    <Link
                        href="https://www.ifrc.org/reference-centres/"
                        external
                    >
                        {strings.aboutReferenceCenters}
                    </Link>
                    <Link
                        href="https://www.missingmaps.org/"
                        external
                    >
                        {strings.aboutMissingMaps}
                    </Link>
                    <Link
                        href="https://data.ifrc.org/fdrs/"
                        external
                    >
                        {strings.aboutReportingSystem}
                    </Link>
                    <Link
                        href="https://ifrc.csod.com/client/ifrc/default.aspx"
                        external
                    >
                        {strings.aboutLearningPlatform}
                    </Link>
                    <Link
                        href="https://prddsgofilestorage.blob.core.windows.net/api/documents/Health/f872f96b01ab47d3853b301ebe17573d/Health_Mapping_Report_1.pdf"
                        external
                    >
                        {strings.aboutHealthMapping}
                    </Link>
                    <Link
                        href="https://surgelearning.ifrc.org/"
                        external
                    >
                        {strings.aboutSurgeLearning}
                    </Link>
                    <Link
                        href="https://docs.google.com/spreadsheets/d/1F-78qDc8vdh5hli5FLFeyTvlFQgw19OqZXMR50TQ1C0/edit?usp=sharing"
                        external
                    >
                        {strings.aboutSurgeEvents}
                    </Link>
                </Card>
            </Section>
            <Section
                heading={strings.aboutContacts}
                withCenteredHeader
                pending={contactsPending}
            >
                <ListView
                    layout="grid"
                    layoutOptions={{
                        numPreferredColumns: 5,
                        minColumnSize: 'sm',
                    }}
                >
                    {contactsResponse?.results?.map((contact) => (
                        <Card
                            key={contact.extent}
                            heading={contact.extent}
                            withCompactHeading
                        >
                            <Text variant="strong">
                                {contact.name}
                            </Text>
                            <Link
                                href={`mailto:${contact.email}`}
                                external
                                withEllipsis
                            >
                                {contact.email}
                            </Link>
                        </Card>
                    ))}
                </ListView>
                <ListView
                    layout="block"
                    layoutOptions={{ align: 'center' }}
                    spacing="xs"
                >
                    <Text variant="light">
                        {strings.aboutFurtherInfo}
                    </Text>
                    <Link
                        href="mailto:im@ifrc.org"
                        external
                        variant="primary"
                    >
                        im@ifrc.org
                    </Link>
                </ListView>
            </Section>
            <Section
                heading={strings.aboutGoFundingTitle}
                description={strings.aboutGoFundingDescription}
                withCenteredHeader
                layout="grid"
                layoutOptions={{ numPreferredColumns: 5 }}
            >
                {supporters.map((supporter) => (
                    <Link
                        key={supporter.href}
                        href={supporter.href}
                        variant="icon"
                        ariaLabel={supporter.alt}
                        external
                    >
                        <Image
                            withContainedFit
                            withoutBackground
                            src={supporter.src}
                            alt={supporter.alt}
                        />
                    </Link>
                ))}
            </Section>
        </Page>
    );
}

Component.displayName = 'Resources';
