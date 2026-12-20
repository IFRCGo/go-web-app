import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Heading,
    ListView,
    NavigationTabList,
    Section,
    Text,
} from '@ifrc-go/ui/next';
import {
    resolveToComponent,
    resolveToString,
} from '@ifrc-go/ui/utils';
import { isFalsyString } from '@togglecorp/fujs';

import Link from '#components/next/Link';
import NavigationTab from '#components/next/NavigationTab';
import Page from '#components/next/Page';

import i18n from './i18n.json';

const sectionUrlHash = {
    disclaimer: 'disclaimer',
    useOfOurInformation: 'use-of-our-information',
    ourPrivacyPolicy: 'our-privacy-policy',
};

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const { hash: locationHash } = useLocation();

    useEffect(() => {
        if (isFalsyString(locationHash)) {
            return;
        }

        const element = document.getElementById(locationHash.substring(1));
        if (element) {
            element.scrollIntoView({
                block: 'start',
                behavior: 'smooth',
            });
        }
    }, [locationHash]);

    return (
        <Page heading={strings.cookiePolicyTitle}>
            <ListView
                layout="grid"
                layoutOptions={{ sidebar: { position: 'start' } }}
            >
                <NavigationTabList
                    ariaLabel={strings.cookiePolicyNavigationLabel}
                    variant="vertical"
                >
                    <NavigationTab
                        to="cookiePolicy"
                        urlHash={sectionUrlHash.disclaimer}
                    >
                        {strings.disclaimerTitle}
                    </NavigationTab>
                    <NavigationTab
                        to="cookiePolicy"
                        urlHash={sectionUrlHash.useOfOurInformation}
                    >
                        {strings.useOfOurInformationTitle}
                    </NavigationTab>
                    <NavigationTab
                        to="cookiePolicy"
                        urlHash={sectionUrlHash.ourPrivacyPolicy}
                    >
                        {strings.ourPrivacyPolicyHeading}
                    </NavigationTab>
                </NavigationTabList>
                <ListView
                    layout="block"
                    spacing="2xl"
                >
                    {/* NOTE: Section takes no id, so a wrapper is the hash target */}
                    <div id={sectionUrlHash.disclaimer}>
                        <Section heading={strings.disclaimerTitle}>
                            {strings.disclaimerDescription}
                        </Section>
                    </div>
                    <div id={sectionUrlHash.useOfOurInformation}>
                        <Section heading={strings.useOfOurInformationTitle}>
                            <div>{strings.useOfOurInformationDescription1}</div>
                            <div>
                                {resolveToComponent(
                                    strings.useOfOurInformationDescription2,
                                    {
                                        termsLink: (
                                            <Link
                                                href="mailto:av@ifrc.org"
                                                variant="underline"
                                            >
                                                {strings.useOfOurInformationAudiovisualLink}
                                            </Link>
                                        ),
                                    },
                                )}
                            </div>
                            <div>{strings.useOfOurInformationDescription3}</div>
                            <div>
                                <Link
                                    href="https://www.ifrc.org/fraudulent-emails-and-websites"
                                    variant="underline"
                                >
                                    {strings.useOfOurInformationDescriptionLink}
                                </Link>
                            </div>
                        </Section>
                    </div>
                    <div id={sectionUrlHash.ourPrivacyPolicy}>
                        <Section heading={strings.ourPrivacyPolicyHeading}>
                            <ListView
                                layout="block"
                                spacing="xl"
                            >
                                <div>
                                    {resolveToString(strings.ourPrivacyPolicyContent, {
                                        publishedDay: 'November',
                                        publishedDate: 29,
                                        publishedYear: 2021,
                                    })}
                                </div>
                                <ListView layout="block">
                                    <Heading>
                                        {strings.dataCollectedByAccessingHeading}
                                    </Heading>
                                    <ListView
                                        layout="block"
                                        spacing="lg"
                                    >
                                        <ListView layout="block">
                                            <Heading level={4}>
                                                {strings.informationProvideHeading}
                                            </Heading>
                                            <div>{strings.informationProvideDescription1}</div>
                                            <div>{strings.informationProvideDescription2}</div>
                                        </ListView>
                                        <ListView layout="block">
                                            <Heading level={4}>
                                                {strings.automaticallyCollectedHeading}
                                            </Heading>
                                            <div>{strings.automaticallyCollectedDescription}</div>
                                            <ul>
                                                <li>{strings.automaticallyCollectedList1}</li>
                                                <li>{strings.automaticallyCollectedList2}</li>
                                                <li>{strings.automaticallyCollectedList3}</li>
                                                <li>{strings.automaticallyCollectedList4}</li>
                                                <li>{strings.automaticallyCollectedList5}</li>
                                            </ul>
                                        </ListView>
                                        <ListView layout="block">
                                            <Heading level={4}>
                                                {strings.ifrcLimitedCookiesAnalyticHeading}
                                            </Heading>
                                            <div>
                                                {strings.ifrcLimitedCookiesAnalyticDescription}
                                            </div>
                                            <ul>
                                                <li>{strings.ifrcLimitedCookiesAnalyticList1}</li>
                                                <li>{strings.ifrcLimitedCookiesAnalyticList2}</li>
                                                <li>{strings.ifrcLimitedCookiesAnalyticList3}</li>
                                                <li>{strings.ifrcLimitedCookiesAnalyticList4}</li>
                                            </ul>
                                            <div>
                                                {strings.ifrcLimitedCookiesAnalyticDescription2}
                                            </div>
                                            <div>
                                                {strings.ifrcLimitedCookiesAnalyticDescription3}
                                            </div>
                                        </ListView>
                                    </ListView>
                                </ListView>
                                <ListView layout="block">
                                    <Heading>
                                        {strings.howInformationUsedHeading}
                                    </Heading>
                                    <div>{strings.howInformationUsedDescription}</div>
                                    <ul>
                                        <li>{strings.howInformationUsedDescriptionList1}</li>
                                        <li>{strings.howInformationUsedDescriptionList2}</li>
                                        <li>{strings.howInformationUsedDescriptionList3}</li>
                                        <li>{strings.howInformationUsedDescriptionList4}</li>
                                        <li>{strings.howInformationUsedDescriptionList5}</li>
                                        <li>{strings.howInformationUsedDescriptionList6}</li>
                                    </ul>
                                </ListView>
                                <ListView layout="block">
                                    <Heading>
                                        {strings.dataAccessSharingHeading}
                                    </Heading>
                                    <div>{strings.dataAccessSharingDescription1}</div>
                                    <div>{strings.dataAccessSharingDescription2}</div>
                                    <div>{strings.dataAccessSharingDescription3}</div>
                                </ListView>
                                <ListView layout="block">
                                    <Heading>
                                        {strings.storageSecurityQuestionsAboutDataHeading}
                                    </Heading>
                                    <div>{strings.storageSecurityQuestionsDataDescription1}</div>
                                    <div>{strings.storageSecurityQuestionsDataDescription2}</div>
                                    <div>
                                        {resolveToComponent(
                                            strings.storageSecurityQuestionsAboutDataDescription3,
                                            {
                                                termsLink: (
                                                    <Link
                                                        href="https://www.ifrc.org/document/IFRC-Data-Protection-Policy"
                                                        variant="underline"
                                                    >
                                                        {strings.policyProtectionOfPersonalDataLink}
                                                    </Link>
                                                ),
                                            },
                                        )}
                                    </div>
                                    <div>
                                        {resolveToComponent(
                                            strings.storageSecurityQuestionsAboutDataDescription4,
                                            {
                                                termsLink: (
                                                    <Link
                                                        href="https://www.ifrc.org/data-protection"
                                                        variant="underline"
                                                    >
                                                        {strings.dataProtectionPageLink}
                                                    </Link>
                                                ),
                                            },
                                        )}
                                    </div>
                                    <div>{strings.storageSecurityQuestionsDataDescription5}</div>
                                    <ListView
                                        layout="block"
                                        spacing="xs"
                                    >
                                        <Text variant="strong">
                                            {resolveToComponent(
                                                strings.storageSecurityQuestionsDataGoEnquires,
                                                {
                                                    termsLink: (
                                                        <Link
                                                            href="mailto:im@ifrc.org"
                                                            variant="underline"
                                                        >
                                                            im@ifrc.org
                                                        </Link>
                                                    ),
                                                },
                                            )}
                                        </Text>
                                        <Text variant="strong">
                                            {resolveToComponent(
                                                strings.storageSecurityQuestionsDataDonations,
                                                {
                                                    termsLink: (
                                                        <Link
                                                            href="mailto:prd@ifrc.org"
                                                            variant="underline"
                                                        >
                                                            prd@ifrc.org
                                                        </Link>
                                                    ),
                                                },
                                            )}
                                        </Text>
                                        <Text variant="strong">
                                            {resolveToComponent(
                                                strings.storageSecurityQuestionsDataRecruitment,
                                                {
                                                    termsLink: (
                                                        <Link
                                                            href="mailto:ask.hr@ifrc.org"
                                                            variant="underline"
                                                        >
                                                            ask.hr@ifrc.org
                                                        </Link>
                                                    ),
                                                },
                                            )}
                                        </Text>
                                        <Text variant="strong">
                                            {resolveToComponent(
                                                strings.securityQuestionsWebpageCollection,
                                                {
                                                    termsLink: (
                                                        <Link
                                                            href="mailto:webteam@ifrc.org"
                                                            variant="underline"
                                                        >
                                                            webteam@ifrc.org
                                                        </Link>
                                                    ),
                                                },
                                            )}
                                        </Text>
                                        <Text variant="strong">
                                            {resolveToComponent(
                                                strings.storageSecurityQuestionsDataEnquires,
                                                {
                                                    termsLink: (
                                                        <Link
                                                            href="mailto:dataprotection@ifrc.org"
                                                            variant="underline"
                                                        >
                                                            dataprotection@ifrc.org
                                                        </Link>
                                                    ),
                                                },
                                            )}
                                        </Text>
                                    </ListView>
                                </ListView>
                                <ListView layout="block">
                                    <Heading>
                                        {strings.privilegesAndImmunitiesHeading}
                                    </Heading>
                                    <div>
                                        {strings.privilegesAndImmunitiesDescription}
                                    </div>
                                </ListView>
                                <ListView layout="block">
                                    <Heading>
                                        {strings.noteOnLinksToExternalWebsitesHeading}
                                    </Heading>
                                    <div>{strings.noteOnLinksToExternalWebsitesDescription1}</div>
                                    <div>{strings.noteOnLinksToExternalWebsitesDescription2}</div>
                                </ListView>
                            </ListView>
                        </Section>
                    </div>
                </ListView>
            </ListView>
        </Page>
    );
}

Component.displayName = 'CookiePolicy';
