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
            heading={strings.disasterRiskHeading}
        >
            <SurgeCatalogueSection
                type="overview"
            >
                <div>{strings.otherOverviewDetail}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="roleProfile"
            >
                <div>
                    {resolveToComponent(
                        strings.otherRapidResponseDetail,
                        {
                            link: (
                                <Link
                                    href="https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EbivNvjEqjxLkiJA3xeaLlUBDCyH8Oh4U8Y7gaRA3XROUQ"
                                >
                                    {strings.otherLink}
                                </Link>
                            ),
                        },
                    )}
                </div>
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueOtherDisasterRiskReduction';
