import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';

import CatalogueInfoCard, { type CatalogueLink } from '#components/next/CatalogueInfoCard';
import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const roleProfiles = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueOperationHead,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EXmRSeiCej5FlHSHdKs_n6IBvNwGxdq8CgtcLJylpx6bLw',
            },
            {
                label: strings.catalogueOperationsManager,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EWrzsdwVG6pEhbhNv5PlsDEBLSaG5q6YFqPKFTBGlKHQoQ',
            },
            {
                label: strings.catalogueDeputyOperationsManager,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EVvCVFM_cU1Ouwt6iymFoM0Bmj2JPD6NM0UpBm8hXsrirA',
            },
            {
                label: strings.catalogueFieldCoordinator,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/ESBim_zWozdBh09lcTgzHPYBhIWBQ0PSGwttOhirgja1XA',
            },
            {
                label: strings.catalogueCoordinatorOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EbdT87auio1KuOgx6Ibkb4MBxM7Al1a36Jm_RR0DGA_vnQ',
            },
            {
                label: strings.catalogueRecoveryCoordinator,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EVN6HhU7YJxOilcAxOGWiLwBxyAZhqJlgYmMw7OFdPPD2w',
            },
        ]),
        [strings],
    );

    const servicesData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.catalogueOperationLearnMore,
                to: 'surgeCatalogueOperationManagementHeops',
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.catalogueOperationTitle}
        >
            <SurgeCatalogueSection
                type="rapidResponsePersonnel"
                withCardGrid
            >
                <CatalogueInfoCard
                    type="roleProfiles"
                    links={roleProfiles}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="services"
                withCardGrid
            >
                <CatalogueInfoCard
                    type="rapidResponse"
                    links={servicesData}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueOperationsManagement';
