import { useTranslation } from '@ifrc-go/ui/hooks';
import { Section } from '@ifrc-go/ui/next';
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
            heading={strings.recoveryHeading}
        >
            <SurgeCatalogueSection
                type="overview"
            >
                <div>{strings.otherOverviewDetail}</div>
            </SurgeCatalogueSection>
            <Section
                heading={strings.technicalHeading}
            >
                <div>
                    {resolveToComponent(
                        strings.technicalDetail,
                        {
                            link: (
                                <Link
                                    href="https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EVGjsDkuPN1AjuiHEIPBAtIBeylQYJbOGqrUKoYZGBBsRg"
                                >
                                    {strings.technicalLink}
                                </Link>
                            ),
                        },
                    )}
                </div>
            </Section>
            <SurgeCatalogueSection
                type="roleProfile"
            >
                <div>{strings.rapidResponseDetail}</div>
                <ul>
                    <li>
                        <Link
                            href="https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EUbjt_mT-4tIr9UcmCRhLs4B71WUl7dazEtiTGccC-3rsQ"
                        >
                            {strings.otherLinkOne}
                        </Link>
                    </li>
                    <li>
                        <Link
                            href="https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/Ebi1UtwPTMtKhNoPY0fh9QYBuzsLVRy_nGLss1E0NCSkSA"
                        >
                            {strings.otherLinkTwo}
                        </Link>
                    </li>
                </ul>
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'surgeCatalogueOtherRecovery';
