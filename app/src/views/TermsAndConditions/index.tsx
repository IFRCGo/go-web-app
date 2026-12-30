import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    ListView,
    NavigationTabList,
    Section,
    useDialogState,
} from '@ifrc-go/ui/next';
import { resolveToComponent } from '@ifrc-go/ui/utils';
import { isFalsyString } from '@togglecorp/fujs';

import Link from '#components/next/Link';
import NavigationTab from '#components/next/NavigationTab';
import Page from '#components/next/Page';
import useAuth from '#hooks/domain/useAuth';

import ConditionsModal from './ConditionsModal';

import i18n from './i18n.json';

const sectionUrlHash = {
    dataProvenance: 'data-provenance',
    userRegistration: 'user-registration',
    unauthorizedUses: 'unauthorised-uses',
    complianceOfUserOwner: 'compliance-of-user-owner',
    liabilityOfIfrc: 'liability-of-ifrc',
    protectionPersonalData: 'protection-personal-data',
    privilegesAndImmunities: 'privileges-and-immunities',
    finalProvisions: 'final-provisions',
};

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const { isAuthenticated } = useAuth();

    const { hash: locationHash } = useLocation();

    const conditionsDialog = useDialogState();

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
        <Page heading={strings.termsAndConditionTitle}>
            <ListView
                layout="grid"
                layoutOptions={{ sidebar: { position: 'start' } }}
            >
                <NavigationTabList
                    ariaLabel={strings.termsAndConditionsNavigationLabel}
                    variant="vertical"
                >
                    <NavigationTab
                        to="termsAndConditions"
                        urlHash={sectionUrlHash.dataProvenance}
                    >
                        {strings.dataProvenanceHeading}
                    </NavigationTab>
                    <NavigationTab
                        to="termsAndConditions"
                        urlHash={sectionUrlHash.userRegistration}
                    >
                        {strings.userRegistrationHeading}
                    </NavigationTab>
                    <NavigationTab
                        to="termsAndConditions"
                        urlHash={sectionUrlHash.unauthorizedUses}
                    >
                        {strings.unAuthorisedUsesHeading }
                    </NavigationTab>
                    <NavigationTab
                        to="termsAndConditions"
                        urlHash={sectionUrlHash.complianceOfUserOwner}
                    >
                        {strings.complianceDateOwnerHeading}
                    </NavigationTab>
                    <NavigationTab
                        to="termsAndConditions"
                        urlHash={sectionUrlHash.liabilityOfIfrc}
                    >
                        {strings.liabilityOfIFRCHeading }
                    </NavigationTab>
                    <NavigationTab
                        to="termsAndConditions"
                        urlHash={sectionUrlHash.protectionPersonalData}
                    >
                        {strings.protectionUsersPersonalDataHeading}
                    </NavigationTab>
                    <NavigationTab
                        to="termsAndConditions"
                        urlHash={sectionUrlHash.privilegesAndImmunities}
                    >
                        {strings.privilegesAndImmunitiesHeading}
                    </NavigationTab>
                    <NavigationTab
                        to="termsAndConditions"
                        urlHash={sectionUrlHash.finalProvisions}
                    >
                        {strings.finalProvisionsHeading}
                    </NavigationTab>
                </NavigationTabList>
                <ListView
                    layout="block"
                    spacing="xl"
                >
                    <ListView layout="block">
                        <div>{strings.termsAndConditionsDescription1}</div>
                        <div>{strings.termsAndConditionsDescription2}</div>
                        <div>{strings.termsAndConditionsDescription3}</div>
                    </ListView>
                    {/* NOTE: Section takes no id, so a wrapper is the hash target */}
                    <div id={sectionUrlHash.dataProvenance}>
                        <Section heading={strings.dataProvenanceHeading}>
                            {strings.dataProvenanceDescription}
                        </Section>
                    </div>
                    <div id={sectionUrlHash.userRegistration}>
                        <Section heading={strings.userRegistrationHeading}>
                            <div>{strings.userRegistrationDescription}</div>
                            {!isAuthenticated && (
                                <div>
                                    {resolveToComponent(
                                        strings.userRegistrationDescriptionToLink,
                                        {
                                            registerLink: (
                                                <Link
                                                    to="register"
                                                    variant="underline"
                                                >
                                                    {strings.userRegistrationDescriptionLink}
                                                </Link>
                                            ),
                                        },
                                    )}
                                </div>
                            )}
                            <div>
                                {strings.userRegistrationAuthorizedUser}
                            </div>
                            <div>{strings.userRegistrationDescriptionByRegistering}</div>
                            <ul>
                                <li>
                                    {strings.userRegistrationDescriptionList1}
                                </li>
                                <li>
                                    {strings.userRegistrationDescriptionList2}
                                    <ul>
                                        <li>
                                            {strings.userRegistrationDescriptionList}
                                            <div>
                                                { resolveToComponent(
                                                    strings.userRegistrationByLink,
                                                    {
                                                        termsLink: (
                                                            <Link
                                                                href="https://monty-api.ifrc.org/__docs__/"
                                                                variant="underline"
                                                            >
                                                                https://monty-api.ifrc.org/__docs__/
                                                            </Link>
                                                        ),
                                                    },
                                                )}
                                            </div>
                                        </li>
                                    </ul>
                                </li>
                                <li>{strings.userRegistrationDescriptionList3}</li>
                                <li>{strings.userRegistrationDescriptionList4}</li>
                            </ul>
                            <div>{strings.userRegistrationDescription5}</div>
                        </Section>
                    </div>
                    <div id={sectionUrlHash.unauthorizedUses}>
                        <Section heading={strings.unAuthorisedUsesHeading}>
                            <p>{strings.unAuthorisedUsesDescription}</p>
                            <ul>
                                <li>{strings.unAuthorisedUsesDescriptionList1}</li>
                                <li>{strings.unAuthorisedUsesDescriptionList2}</li>
                                <li>{strings.unAuthorisedUsesDescriptionList3}</li>
                                <li>{strings.unAuthorisedUsesDescriptionList4}</li>
                                <li>{strings.unAuthorisedUsesDescriptionList5}</li>
                                <li>{strings.unAuthorisedUsesDescriptionList6}</li>
                                <li>{strings.unAuthorisedUsesDescriptionList7}</li>
                                <li>{strings.unAuthorisedUsesDescriptionList8}</li>
                                <li>{strings.unAuthorisedUsesDescriptionList9}</li>
                                <li>{strings.unAuthorisedUsesDescriptionList10}</li>
                            </ul>
                            <p>{strings.unAuthorisedUsesDescription2}</p>
                            <p>{strings.unAuthorisedUsesDescription3}</p>
                        </Section>
                    </div>
                    <div id={sectionUrlHash.complianceOfUserOwner}>
                        <Section heading={strings.complianceDateOwnerHeading}>
                            <p>{strings.complianceDateOwnerDescription1}</p>
                            <div>
                                {resolveToComponent(
                                    strings.complianceDateOwnerDescription2,
                                    {
                                        termsLink: (
                                            <Button
                                                name={undefined}
                                                variant="tertiary"
                                                onClick={conditionsDialog.open}
                                            >
                                                {strings.complianceDateOwnerDescription2Link}
                                            </Button>
                                        ),
                                    },
                                )}
                                {conditionsDialog.isOpen && (
                                    <ConditionsModal onClose={conditionsDialog.close} />
                                )}
                            </div>
                            <div>
                                {resolveToComponent(
                                    strings.complianceDateOwnerDescription3,
                                    {
                                        termsLink: (
                                            <Link
                                                href="mailto:IM@ifrc.org"
                                                variant="underline"
                                            >
                                                IM@ifrc.org
                                            </Link>
                                        ),
                                    },
                                )}
                            </div>
                            <p>{strings.complianceDateOwnerDescription4}</p>
                            <p>{strings.complianceDateOwnerDescription5}</p>
                        </Section>
                    </div>
                    <div id={sectionUrlHash.liabilityOfIfrc}>
                        <Section heading={strings.liabilityOfIFRCHeading}>
                            <p>{strings.liabilityOfIFRCDescription}</p>
                            <ul>
                                <li>{strings.liabilityOfIFRCDescriptionList1}</li>
                                <li>{strings.liabilityOfIFRCDescriptionList2}</li>
                                <li>
                                    { resolveToComponent(
                                        strings.liabilityOfIFRCDescriptionList3,
                                        {
                                            termsLink: (
                                                <Link
                                                    href="https://www.go-fair.org/fair-principles/"
                                                >
                                                    {strings.liabilityOfIFRCDescription3Link}
                                                </Link>
                                            ),
                                        },
                                    )}
                                </li>
                                <li>{strings.liabilityOfIFRCDescriptionList4}</li>
                                <li>{strings.liabilityOfIFRCDescriptionList5}</li>
                            </ul>
                            <p>{strings.liabilityOfIFRCDescription2}</p>
                            <p>{strings.liabilityOfIFRCDescription3}</p>
                            <p>{strings.liabilityOfIFRCDescription4}</p>
                            <p>{strings.liabilityOfIFRCDescription5}</p>
                        </Section>
                    </div>
                    <div id={sectionUrlHash.protectionPersonalData}>
                        <Section heading={strings.protectionUsersPersonalDataHeading}>
                            <p>{strings.protectionUsersPersonalDataDescription}</p>
                            <ul>
                                <li>{strings.protectionUsersPersonalDataDescriptionList1}</li>
                                <li>{strings.protectionUsersPersonalDataDescriptionList2}</li>
                                <li>{strings.protectionUsersPersonalDataDescriptionList3}</li>
                                <li>{strings.protectionUsersPersonalDataDescriptionList4}</li>
                            </ul>
                            <div>
                                {resolveToComponent(
                                    strings.protectionUsersPersonalDataDescription2,
                                    {
                                        termsLink: (
                                            <Link
                                                href="mailto:IM@ifrc.org"
                                                variant="underline"
                                            >
                                                IM@ifrc.org
                                            </Link>
                                        ),
                                    },
                                )}
                            </div>
                            <div>
                                {resolveToComponent(
                                    strings.protectionUsersPersonalDataDescription3,
                                    {
                                        termsLink: (
                                            <Link
                                                href="https://www.ifrc.org/document/IFRC-Data-Protection-Policy"
                                            >
                                                {strings.protectionUsersPersonalDataLink3}
                                            </Link>
                                        ),
                                    },
                                )}
                            </div>
                            <p>{strings.protectionUsersPersonalDataDescription4}</p>
                            <div>
                                {resolveToComponent(
                                    strings.protectionUsersPersonalDataDescription5,
                                    {
                                        termsLink: (
                                            <Link
                                                href="mailto:IM@ifrc.org"
                                                variant="underline"
                                            >
                                                IM@ifrc.org
                                            </Link>
                                        ),
                                    },
                                )}
                            </div>
                        </Section>
                    </div>
                    <div id={sectionUrlHash.privilegesAndImmunities}>
                        <Section heading={strings.privilegesAndImmunitiesHeading}>
                            {strings.privilegesAndImmunitiesDescription}
                        </Section>
                    </div>
                    <div id={sectionUrlHash.finalProvisions}>
                        <Section heading={strings.finalProvisionsHeading}>
                            <p>{strings.finalProvisionsDescription1}</p>
                            <p>{strings.finalProvisionsDescription2}</p>
                            <div>
                                {resolveToComponent(
                                    strings.finalProvisionsDescription3,
                                    {
                                        termsLink: (
                                            <Link
                                                href="mailto:IM@ifrc.org"
                                                variant="underline"
                                            >
                                                IM@ifrc.org
                                            </Link>
                                        ),
                                    },
                                )}
                            </div>
                            <p>{strings.finalProvisionsDescription4}</p>
                        </Section>
                    </div>
                </ListView>
            </ListView>
        </Page>
    );
}
Component.displayName = 'TermsAndConditions';
