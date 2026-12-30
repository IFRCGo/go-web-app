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
                label: strings.administrationRoleProfileOne,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EZBuZvMv9lFGiPaObl1N9CYBzrWJfMy6kC4WxfrfsnGyAw',
            },
            {
                label: strings.administrationRoleProfileTwo,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EV6AfXJjToZGlxfswDSc_0YB3VVqNlw4ZQRL4pO0KBsbOQ',
            },
            {
                label: strings.administrationRoleProfileThree,
                href: 'https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EW0VBtdVygNHoynmE_2RX1wBcv8CiS2D9zgeBeeiTrq-9A',
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.catalogueAdministrationTitle}
        >
            <SurgeCatalogueSection
                type="overview"
            >
                <div>{strings.administrationDetails}</div>
                <div>{strings.administrationContexts}</div>
                <ul>
                    <li>{strings.administrationItemOne}</li>
                    <li>{strings.administrationItemTwo}</li>
                    <li>{strings.administrationItemThree}</li>
                    <li>{strings.administrationItemFour}</li>
                    <li>{strings.administrationItemFive}</li>
                    <li>{strings.administrationItemSix}</li>
                    <li>{strings.administrationItemSeven}</li>
                </ul>
                <div>{strings.administrationFootnote}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="rapidResponsePersonnel"
                withCardGrid
            >
                <CatalogueInfoCard
                    type="roleProfiles"
                    links={roleProfiles}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueAdministration';
