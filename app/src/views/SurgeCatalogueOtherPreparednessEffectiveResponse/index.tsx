import { useTranslation } from '@ifrc-go/ui/hooks';
import { Image } from '@ifrc-go/ui/next';

import perImage from '#assets/images/surge-per.gif';
import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';
import Link from '#components/next/Link';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    return (
        <SurgeCatalogueContainer
            heading={strings.preparednessHeading}
            description={(
                <>
                    <div>{strings.otherOverviewDetail1}</div>
                    <div>{strings.otherOverviewDetail2}</div>
                    <div>{strings.otherOverviewDetail3}</div>
                    <Image
                        src={perImage}
                        alt={strings.preparednessHeading}
                    />
                </>
            )}
        >
            <SurgeCatalogueSection
                type="roleProfile"
            >
                <div>{strings.rapidResponseDetail}</div>
                <ul>
                    <li>
                        <Link
                            href="https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/Edaaenk6m4NKs_umF3XKdIQBST4a5xaQxmmYqJk9cNrSiw"
                        >
                            {strings.otherLinkOne}
                        </Link>
                    </li>
                </ul>
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueOtherPreparednessEffectiveResponse';
