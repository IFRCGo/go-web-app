import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { resolveToComponent } from '@ifrc-go/ui/utils';

import CatalogueInfoCard, { type CatalogueLink } from '#components/next/CatalogueInfoCard';
import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';
import Link from '#components/next/Link';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const eruSmall = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.basecampEruSmallTitle,
                to: 'surgeCatalogueBasecampEruSmall',
            },
        ]),
        [strings],
    );

    const eruMedium = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.basecampEruMediumTitle,
                to: 'surgeCatalogueBasecampEruMedium',
            },
        ]),
        [strings],
    );

    const eruLarge = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.basecampEruLargeTitle,
                to: 'surgeCatalogueBasecampEruLarge',
            },
        ]),
        [strings],
    );

    const facilityManagement = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.basecampFacilityManagementTitle,
                to: 'surgeCatalogueBasecampFacilityManagement',
            },
        ]),
        [strings],
    );

    const office = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.basecampOfficeTitle,
                to: 'surgeCatalogueBasecampOffice',
            },
        ]),
        [strings],
    );

    const welcome = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.basecampWelcomeTitle,
                to: 'surgeCatalogueBasecampWelcome',
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.catalogueBasecampTitle}
            description={strings.basecampDetails}
        >
            <p>
                {resolveToComponent(
                    strings.basecampLinkOneIntro,
                    {
                        link: (
                            <Link
                                href="https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/ETxoUV5FKsRAiORGfZkhU60B5k8ULQWzA0QrHFQplNQX4A"
                                variant="underline"
                            >
                                {strings.basecampLinkOneText}
                            </Link>
                        ),
                    },
                )}
                <br />
                {resolveToComponent(
                    strings.basecampLinkTwoIntro,
                    {
                        link: (
                            <Link
                                href="https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EQ9p02JRIBBDr2dLmommwNgBOBeDA4JvEUGwSb7E-bprKw"
                                variant="underline"
                            >
                                {strings.basecampLinkTwoText}
                            </Link>
                        ),
                    },
                )}
            </p>
            <SurgeCatalogueSection
                type="services"
                withCardGrid
            >
                <CatalogueInfoCard
                    heading={strings.basecampEruSmallTitle}
                    links={eruSmall}
                    description={strings.eruSmallDetails}
                />
                <CatalogueInfoCard
                    heading={strings.basecampEruMediumTitle}
                    links={eruMedium}
                    description={strings.eruMediumDetails}
                />
                <CatalogueInfoCard
                    heading={strings.basecampEruLargeTitle}
                    links={eruLarge}
                    description={strings.eruLargeDetails}
                />
                <CatalogueInfoCard
                    heading={strings.basecampFacilityManagementTitle}
                    links={facilityManagement}
                    description={strings.basecampFacilityManagementDetails}
                />
                <CatalogueInfoCard
                    heading={strings.basecampOfficeTitle}
                    links={office}
                    description={strings.basecampOfficeDetails}
                />
                <CatalogueInfoCard
                    heading={strings.basecampWelcomeTitle}
                    links={welcome}
                    description={strings.basecampWelcomeDetails}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueBasecamp';
