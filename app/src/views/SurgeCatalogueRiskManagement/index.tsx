import { useTranslation } from '@ifrc-go/ui/hooks';
import { resolveToComponent } from '@ifrc-go/ui/utils';

import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';
import Link from '#components/next/Link';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    return (
        <SurgeCatalogueContainer
            heading={strings.riskManagementHeading}
        >
            <SurgeCatalogueSection
                type="overview"
            >
                <div>{strings.otherOverviewDetailOne}</div>
                <br />
                <div>{strings.otherOverviewDetailTwo}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="roleProfile"
            >
                <div>
                    {resolveToComponent(
                        strings.rapidResponseDetail,
                        {
                            link: (
                                <Link
                                    href="https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EV_Kj4k2doJFuyzrIRI9tukBp0jNTPHn-fY0f64McPxLWQ"
                                >
                                    {strings.roleLink}
                                </Link>
                            ),
                        },
                    )}
                </div>
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueRiskManagement';
