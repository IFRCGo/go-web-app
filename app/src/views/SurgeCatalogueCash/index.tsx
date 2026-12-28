import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';

import CatalogueInfoCard, { type CatalogueLink } from '#components/next/CatalogueInfoCard';
import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const cvaServicesData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.cvaServicesLinkTitle,
                to: 'surgeCatalogueCashRapidResponse',
            },
        ]),
        [strings],
    );

    const cashInEmergencyToolkitData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.cashInEmergencyToolkitTitle,
                href: 'https://www.cash-hub.org/guidance-and-tools/cash-in-emergencies-toolkit',
            },
        ]),
        [strings],
    );

    const cashHubData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.cashHubTitle,
                href: 'https://cash-hub.org/',
            },
        ]),
        [strings],
    );

    const roleProfiles = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.cashAndVoucherAssistanceCoordinator,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EYpOCQjtEupNv_LJjCdl7EQBzCbjtwcqTyi9A8oVRirI9g',
            },
            {
                label: strings.cashAndVoucherAssistanceOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/ER8RknHrQGRMtPTGAgHnoksBWfanPFy6ZM2uzmApKFCtvw',
            },
            {
                label: strings.cashAndVoucherAssistanceImOfficer,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/Ec5qjRdtWQRDkIgNhvtPbHIByntzDCXX1dyPLVQhojvMsQ',
            },
        ]),
        [strings],
    );

    const frameworkData = useMemo<CatalogueLink[]>(
        () => ([
            {
                label: strings.technicalFrameworkCVA,
                href: 'https://cash-hub.org/resource/technical-cva-competency-framework/',
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.catalogueCashTitle}
            description={strings.cashDetails}
        >
            <SurgeCatalogueSection
                type="rapidResponsePersonnel"
                withCardGrid
            >
                <CatalogueInfoCard
                    type="roleProfiles"
                    links={roleProfiles}
                />
                <CatalogueInfoCard
                    type="technicalCompetencyFramework"
                    links={frameworkData}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="services"
                withCardGrid
            >
                <CatalogueInfoCard
                    type="rapidResponse"
                    links={cvaServicesData}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="additionalResources"
                withCardGrid
            >
                <CatalogueInfoCard
                    heading={strings.cashInEmergencyToolkitTitle}
                    links={cashInEmergencyToolkitData}
                    description={strings.cashInEmergencyToolkitDetails}
                />
                <CatalogueInfoCard
                    heading={strings.cashHubTitle}
                    links={cashHubData}
                    description={strings.cashHubDetails}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueCash';
