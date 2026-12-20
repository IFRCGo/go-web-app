import { useTranslation } from '@ifrc-go/ui/hooks';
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
            heading={strings.surgeOperationsServiceTitle}
            backLinkTo="surgeCatalogueOperationsManagement"
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.surgeOperationsCapacityTextOne}</div>
                <div>{strings.surgeOperationsCapacityTextTwo}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <div>{strings.surgeOperationsEmergencyServicesText}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <ul>
                    <li>{strings.surgeOperationsDesignedForItemOne}</li>
                    <li>{strings.surgeOperationsDesignedForItemTwo}</li>
                    <li>{strings.surgeOperationsDesignedForItemThree}</li>
                    <li>{strings.surgeOperationsDesignedForItemFour}</li>
                    <li>{strings.surgeOperationsDesignedForItemFive}</li>
                    <li>{strings.surgeOperationsDesignedForItemSix}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="personnel"
            >
                <div>{strings.surgeOperationsPersonnelText}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="standardComponents"
            >
                <div>{strings.surgeOperationsStandardComponentsText}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="specifications"
            >
                <SurgeCatalogueDetail
                    type="cost"
                    value={strings.surgeOperationsCostValue}
                />
                <SurgeCatalogueDetail
                    type="nationalSocieties"
                    value={strings.surgeOperationsNSValue}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="variationOnConfiguration"
            >
                <div>{strings.surgeOperationsVariationsText}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="additionalResources"
            >
                <ul>
                    <li>
                        {resolveToComponent(
                            strings.surgeOperationsHeOpsOne,
                            {
                                link: (
                                    <Link
                                        href="https://fednet.ifrc.org/en/resources/disasters/disaster-and-crisis-mangement/disaster-response/surge-capacity/heops/"
                                    >
                                        {strings.surgeOperationsFedNet}
                                    </Link>
                                ),
                            },
                        )}
                    </li>
                    <li>
                        {resolveToComponent(
                            strings.surgeOperationsHeOpsTwo,
                            {
                                link: (
                                    <Link
                                        href="https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EcMxBMin_YBLnyvZX9fqapwBo1W4KIVqvDfVH98Y2gy_2A"
                                    >
                                        {strings.surgeOperationsShort}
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

Component.displayName = 'SurgeCatalogueOperationsManagementHeops';
