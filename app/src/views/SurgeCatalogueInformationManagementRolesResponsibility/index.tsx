import { useTranslation } from '@ifrc-go/ui/hooks';
import { Section } from '@ifrc-go/ui/next';

import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    return (
        <SurgeCatalogueContainer
            heading={strings.iMRolesTitle}
            backLinkTo="surgeCatalogueInformationManagement"
            description={strings.iMRolesDetail}
        >
            <Section
                heading={strings.iMRolesSituationalTitle}
            >
                <ul>
                    <li>{strings.iMRolesSituationalItemOne}</li>
                    <li>{strings.iMRolesSituationalItemTwo}</li>
                    <li>{strings.iMRolesSituationalItemThree}</li>
                    <li>{strings.iMRolesSituationalItemFour}</li>
                </ul>
            </Section>
            <Section
                heading={strings.iMRolesDataCollectionTitle}
            >
                <ul>
                    <li>{strings.iMRolesDataCollectionItemOne}</li>
                    <li>{strings.iMRolesDataCollectionItemTwo}</li>
                    <li>{strings.iMRolesDataCollectionItemThree}</li>
                    <li>{strings.iMRolesDataCollectionItemFour}</li>
                </ul>
            </Section>
            <Section
                heading={strings.iMResponsibleDataTitle}
            >
                <ul>
                    <li>{strings.iMResponsibleDataItemOne}</li>
                    <li>{strings.iMResponsibleDataItemTwo}</li>
                    <li>{strings.iMResponsibleDataItemThree}</li>
                    <li>{strings.iMResponsibleDataItemFour}</li>
                </ul>
            </Section>
            <Section
                heading={strings.iMCoordinationTitle}
            >
                <ul>
                    <li>{strings.iMCoordinationItemOne}</li>
                    <li>{strings.iMCoordinationItemTwo}</li>
                    <li>{strings.iMCoordinationItemThree}</li>
                    <li>{strings.iMCoordinationItemFour}</li>
                </ul>
            </Section>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueInformationManagementRolesResponsibility';
