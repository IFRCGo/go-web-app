import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    DataDisplay,
    Section,
} from '@ifrc-go/ui/next';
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
            heading={strings.washM15}
            backLinkTo="surgeCatalogueWash"
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.washCapacityTextOne}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <div>{strings.emergencyServicesDetail}</div>
                <ul>
                    <li>{strings.emergencyServicesSectionOne}</li>
                    <li>{strings.emergencyServicesSectionTwo}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <div>{strings.designedForItemOne}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="personnel"
            >
                <SurgeCatalogueDetail
                    type="total"
                    value={strings.totalPersonnelValue}
                />
                <DataDisplay
                    label={strings.personnelCompositionLabel}
                    value={(
                        <ul>
                            <li>{strings.personnelCompositionValueOneItem}</li>
                            <li>{strings.personnelCompositionValueTwoItem}</li>
                            <li>{strings.personnelCompositionValueThreeItem}</li>
                            <li>{strings.personnelCompositionValueFourItem}</li>
                            <li>{strings.personnelCompositionValueFiveItem}</li>
                        </ul>
                    )}
                />
            </SurgeCatalogueSection>
            <Section
                heading={strings.standardComponent}
            >
                <ul>
                    <li>{strings.standardComponentItemOne}</li>
                    <li>{strings.standardComponentItemTwo}</li>
                </ul>
            </Section>
            <SurgeCatalogueSection
                type="specifications"
            >
                <SurgeCatalogueDetail
                    type="weight"
                    value={strings.specificationWeightValue}
                />
                <SurgeCatalogueDetail
                    type="volume"
                    value={strings.specificationVolumeValue}
                />
                <SurgeCatalogueDetail
                    type="cost"
                    value={strings.specificationCostValue}
                />
                <SurgeCatalogueDetail
                    type="nationalSocieties"
                    value={strings.specificationNSValue}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="additionalResources"
            >
                <ul>
                    <li>
                        {resolveToComponent(
                            strings.additionalResourcesNorCross,
                            {
                                link: (
                                    <Link
                                        href="https://rodekors.service-now.com/drm?id=hb_catalog&handbook=d1b744c1db45b810f15e3423f39619c4"
                                    >
                                        {strings.additionalResourcesNorCrossLink}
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

Component.displayName = 'SurgeCatalogueWashWaterSupplyRehabilitation';
