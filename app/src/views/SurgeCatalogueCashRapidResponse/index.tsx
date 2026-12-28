import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { DataDisplay } from '@ifrc-go/ui/next';

import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import SurgeCatalogueDetail from '#components/next/domain/SurgeCatalogueDetail';
import SurgeCatalogueSection from '#components/next/domain/SurgeCatalogueSection';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const imageList = useMemo(
        () => ([
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/cash-cva_01.jpg',
                caption: strings.cashAndVoucherAssistanceImageOne,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/cash-cva_02.jpg',
                caption: strings.cashAndVoucherAssistanceImageTwo,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/cash-cva_03.jpg',
                caption: strings.cashAndVoucherAssistanceImageThree,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/cash-cva_04.jpg',
                caption: strings.cashAndVoucherAssistanceImageFour,
            },
            {
                src: 'https://prddsgofilestorage.blob.core.windows.net/api/documents/surge/cash-cva_05.jpg',
                caption: strings.cashAndVoucherAssistanceImageFive,
            },
        ]),
        [strings],
    );

    return (
        <SurgeCatalogueContainer
            heading={strings.cashAndVoucherAssistanceTitle}
            backLinkTo="surgeCatalogueCash"
            imageList={imageList}
        >
            <SurgeCatalogueSection
                type="capacity"
            >
                <div>{strings.capacityDetailsSectionOne}</div>
                <div>{strings.capacityDetailsSectionTwo}</div>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="emergencyServices"
            >
                <ul>
                    <li>{strings.cvaEmergencyListItemOne}</li>
                    <li>{strings.cvaEmergencyListItemTwo}</li>
                    <li>{strings.cvaEmergencyListItemThree}</li>
                    <li>{strings.cvaEmergencyListItemFour}</li>
                </ul>
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="designedFor"
            >
                <div>{strings.designedForDetailsSectionOne}</div>
                <DataDisplay
                    value={strings.designedForAssessmentValue}
                    label={strings.designedForAssessmentValueLabel}
                />
                <DataDisplay
                    value={strings.designedForResponseAnalysisValue}
                    label={strings.designedForResponseAnalysisValueLabel}
                />
                <DataDisplay
                    value={strings.designedForSetUpValue}
                    label={strings.designedForSetUpValueLabel}
                />
                <DataDisplay
                    value={strings.designedForMonitoringValue}
                    label={strings.designedForMonitoringValueLabel}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="personnel"
            >
                <SurgeCatalogueDetail
                    type="total"
                    value={strings.totalPersonnelValue}
                />
                <DataDisplay
                    value={(
                        <ul>
                            <li>{strings.personnelCompositionValueOne}</li>
                            <li>{strings.personnelCompositionValueTwo}</li>
                            <li>{strings.personnelCompositionValueThree}</li>
                        </ul>
                    )}
                    label={strings.personnelCompositionLabel}
                />
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="standardComponents"
            >
                {strings.standardComponentsDetails}
            </SurgeCatalogueSection>
            <SurgeCatalogueSection
                type="specifications"
            >
                <SurgeCatalogueDetail
                    type="cost"
                    value={strings.specificationsCostValue}
                />
                <SurgeCatalogueDetail
                    type="nationalSocieties"
                    value={strings.specificationsNationalSocietyValue}
                />
            </SurgeCatalogueSection>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueCashRapidResponse';
