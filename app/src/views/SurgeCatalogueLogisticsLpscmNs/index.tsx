import { useTranslation } from '@ifrc-go/ui/hooks';
import { DataDisplay } from '@ifrc-go/ui/next';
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
            heading={strings.logisticsNSTitle}
            backLinkTo="surgeCatalogueLogistics"
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.logisticsNSCapacityTextOne}</div>
                <div>{strings.logisticsNSCapacityTextTwo}</div>
                <div>{strings.logisticsNSCapacityTextThree}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <ul>
                    <li>{strings.logisticsEmergencyServicesItemOne}</li>
                    <li>{strings.logisticsEmergencyServicesItemTwo}</li>
                    <li>{strings.logisticsEmergencyServicesItemThree}</li>
                    <li>{strings.logisticsEmergencyServicesItemFour}</li>
                    <li>{strings.logisticsEmergencyServicesItemFive}</li>
                    <li>{strings.logisticsEmergencyServicesItemSix}</li>
                    <li>{strings.logisticsEmergencyServicesItemSeven}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <DataDisplay
                    value={strings.logisticsDesignedForMobilizationValue}
                    label={strings.logisticsDesignedForMobilizationLabel}
                />
                <DataDisplay
                    value={(
                        <div>
                            <div>{strings.logisticsDesignedForProcurementValueOne}</div>
                            <div>{strings.logisticsDesignedForProcurementValueTwo}</div>
                            <div>{strings.logisticsDesignedForProcurementValueThree}</div>
                        </div>
                    )}
                    label={strings.logisticsDesignedForProcurementLabel}
                />
                <DataDisplay
                    value={strings.logisticsDesignedForQAValue}
                    label={strings.logisticsDesignedForQALabel}
                />
                <DataDisplay
                    value={strings.logisticsDesignedForFleetValue}
                    label={strings.logisticsDesignedForFleetLabel}
                />
                <DataDisplay
                    value={strings.logisticsDesignedForWarehousingValue}
                    label={strings.logisticsDesignedForWarehousingLabel}
                />
                <DataDisplay
                    value={strings.logisticsDesignedForStockValue}
                    label={strings.logisticsDesignedForStockLabel}
                />
                <DataDisplay
                    value={strings.logisticsDesignedForSupportValue}
                    label={strings.logisticsDesignedForSupportLabel}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="additionalResources"
            >
                <ul>
                    <li>
                        <Link
                            href="https://fednet.ifrc.org/en/resources/logistics/mobilization-of-goods/"
                        >
                            {strings.logisticsMobilizationOfReliefItems}
                        </Link>
                    </li>
                    <li>
                        <Link
                            href="https://fednet.ifrc.org/en/resources/logistics/procurement/"
                        >
                            {strings.logisticsProcurement}
                        </Link>
                    </li>
                    <li>
                        <Link
                            href="https://fednet.ifrc.org/en/resources/logistics/our-global-structure/DubaiLPSCM/global-fleet-base/vehicle-rental-programme/"
                        >
                            {strings.logisticsFleetServices}
                        </Link>
                    </li>
                    <li>
                        <Link
                            href="https://fednet.ifrc.org/en/resources/logistics/our-global-structure/"
                        >
                            {strings.logisticsWarehousing}
                        </Link>
                    </li>
                    <li>
                        <Link
                            href="https://fednet.ifrc.org/en/resources/logistics/contingency-stock/"
                        >
                            {strings.logisticsContingency}
                        </Link>
                    </li>
                    <li>
                        <Link
                            href="https://fednet.ifrc.org/en/resources/logistics/logistics-training-and-workshop/"
                        >
                            {strings.logisticsSpecialized}
                        </Link>
                    </li>
                </ul>
                <div>
                    {resolveToComponent(
                        strings.logisticsAdditionalResourcesText,
                        {
                            link: (
                                <Link
                                    href="https://fednet.ifrc.org/en/resources/logistics/our-global-structure/"
                                    variant="underline"
                                >
                                    {strings.logisticsAdditionalResourcesContact}
                                </Link>
                            ),
                        },
                    )}
                </div>
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueLogisticsLpscmNs';
