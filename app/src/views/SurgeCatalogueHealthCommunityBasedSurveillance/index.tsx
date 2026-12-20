import { useTranslation } from '@ifrc-go/ui/hooks';
import { DataDisplay } from '@ifrc-go/ui/next';
import { resolveToComponent } from '@ifrc-go/ui/utils';

import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueDetail from '#components/next/domain/SurgeCatalogueDetail';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';
import Link from '#components/next/Link';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    return (
        <SurgeCatalogueContainer
            heading={strings.communityBasedTitle}
            backLinkTo="surgeCatalogueHealth"
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.communityBasedDetail}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <div>
                    {strings.communityBasedEmergencyDetailOne}
                    <br />
                    {strings.communityBasedEmergencyDetailTwo}
                </div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <div>{strings.communityBasedDesignedForDetail}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="personnel"
            >
                <DataDisplay
                    value={(
                        <ul>
                            <li>{strings.communityBasedPersonnelListItemOne}</li>
                            <li>{strings.communityBasedPersonnelListItemTwo}</li>
                        </ul>
                    )}
                />
                <div>
                    {strings.communityBasedPersonnelCompositionDescription}
                </div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="standardComponents"
            >
                <ul>
                    <li>{strings.communityBasedStandardComponentsListItemOne}</li>
                    <li>{strings.communityBasedStandardComponentsListItemTwo}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="specifications"
            >
                <SurgeCatalogueDetail
                    type="weight"
                    value={strings.communityBasedSpecificationsWeightValue}
                />
                <SurgeCatalogueDetail
                    type="volume"
                    value={strings.communityBasedSpecificationsVolumeLabel}
                />
                <SurgeCatalogueDetail
                    type="cost"
                    value={strings.communityBasedSpecificationsCostValue}
                />
                <SurgeCatalogueDetail
                    type="nationalSocieties"
                    value={strings.communityBasedSpecificationsNationValue}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="additionalResources"
            >
                <ul>
                    <li>
                        {resolveToComponent(
                            strings.communityBasedAdditionalResourcesListItemOne,
                            {
                                link: (
                                    <Link
                                        href="https://rodekors.service-now.com/drm?id=hb_catalog&handbook=09f973a8db15f4103408d7b2f39619ee&category=31fefb60dbb938503408d7b2f3961958"
                                    >
                                        {strings.communityBasedAdditionalResourcesListItemOneLink}
                                    </Link>
                                ),
                            },
                        )}
                    </li>
                    <li>
                        {resolveToComponent(
                            strings.communityBasedAdditionalResourcesListItemTwo,
                            {
                                link: (
                                    <Link
                                        href="https://cbs.ifrc.org/"
                                    >
                                        {strings.communityBasedAdditionalResourcesListItemTwoLink}
                                    </Link>
                                ),
                            },
                        )}
                    </li>
                </ul>
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueHealthCommunityBasedSurveillance';
