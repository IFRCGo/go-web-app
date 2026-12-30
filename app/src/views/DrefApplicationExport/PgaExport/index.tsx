import { useTranslation } from '@ifrc-go/ui/hooks';
import { Text } from '@ifrc-go/ui/next';
import {
    PrintCell,
    PrintDataDisplay,
    PrintDescription,
    PrintGrid,
    PrintSection,
    PrintSignature,
} from '@ifrc-go/ui/next/print';

import i18n from './i18n.json';

const DREF_IMMINENT_OBLIGATION_EXACT_AMOUNT = 75000;

function PgaExport() {
    const strings = useTranslation(i18n);

    return (
        <PrintSection
            heading={strings.imminentDREFRequestHeading}
            breakBefore
        >
            <PrintSection
                heading={strings.requestHeading}
                headingLevel={4}
            >
                <PrintDescription>
                    <ol type="1">
                        <li>
                            {strings.requestDescription}
                        </li>
                    </ol>
                </PrintDescription>
            </PrintSection>
            <PrintSection
                heading={strings.nationalSocietyHeading}
                headingLevel={4}
            >
                <PrintDescription>
                    <ol start={2}>
                        <li>
                            {strings.nationalSocietyDescriptionOne}
                        </li>
                        <li>
                            {strings.nationalSocietyDescriptionTwo}
                        </li>
                        <li>
                            {strings.nationalSocietyDescriptionThree}
                            <ol type="a">
                                <li>
                                    {strings.nationalSocietyDescriptionFour}
                                </li>
                                <li>
                                    {strings.nationalSocietyDescriptionFive}
                                </li>
                                <li>
                                    {strings.nationalSocietyDescriptionSix}
                                </li>
                                <li>
                                    {strings.nationalSocietyDescriptionSeven}
                                    <ol type="i">
                                        <li>
                                            {strings.nationalSocietyDescriptionEight}
                                            <br />
                                            <i>{strings.nationalSocietyDescriptionNine}</i>
                                        </li>
                                        <li>
                                            {strings.nationalSocietyDescriptionTen}
                                            <br />
                                            <i>{strings.nationalSocietyDescriptionEleven}</i>
                                        </li>
                                    </ol>
                                </li>
                            </ol>
                        </li>
                        <li>
                            {strings.nationalSocietyDescriptionTwelve}
                            <ol type="i">
                                <li>
                                    <i>{strings.nationalSocietyDescriptionThirteen}</i>
                                </li>
                            </ol>
                        </li>
                        <li>
                            {strings.nationalSocietyDescriptionFourteen}
                            <ol type="i">
                                <li>
                                    <i>{strings.nationalSocietyDescriptionThirteen}</i>
                                </li>
                                <li>
                                    <i>{strings.nationalSocietyDescriptionFifteen}</i>
                                </li>
                            </ol>
                        </li>
                    </ol>
                </PrintDescription>
            </PrintSection>
            <PrintSection>
                <PrintDescription value={strings.nationalSocietyDescriptionSixteen} />
            </PrintSection>
            <PrintSection
                heading={strings.nationalSocietyBankDetails}
                headingLevel={4}
            >
                <PrintDescription>
                    <Text variant="strong">
                        {strings.nationalSocietyBankDescription}
                    </Text>
                </PrintDescription>
                <PrintGrid
                    columns={2}
                    withoutPageBreak
                >
                    <PrintDataDisplay
                        label={strings.nationalSocietyBankName}
                        layout="cells"
                        invalidText=""
                    />
                    <PrintDataDisplay
                        label={strings.nationalSocietyBankAccountNumber}
                        layout="cells"
                        invalidText=""
                    />
                    <PrintDataDisplay
                        label={strings.nationalSocietySwiftCode}
                        layout="cells"
                        invalidText=""
                    />
                    <PrintDataDisplay
                        label={strings.nationalSocietyAmount}
                        value={DREF_IMMINENT_OBLIGATION_EXACT_AMOUNT}
                        valueType="number"
                        layout="cells"
                    />
                    <PrintDataDisplay
                        label={strings.nationalSocietyAdvancePayment}
                        layout="cells"
                        invalidText=""
                    />
                </PrintGrid>
                <PrintDescription>
                    <i>{strings.nationalSocietyBankFooter}</i>
                </PrintDescription>
            </PrintSection>
            <PrintSection
                heading={strings.imminentDrefRequest}
                headingLevel={4}
            >
                <PrintGrid
                    columns={2}
                    variant="plain"
                    spacing="xl"
                    withoutPageBreak
                >
                    <PrintCell
                        variant="strong"
                        textAlign="center"
                    >
                        {strings.imminentDrefSigned}
                    </PrintCell>
                    <PrintCell
                        variant="strong"
                        textAlign="center"
                    >
                        {strings.imminentIFRCSigned}
                    </PrintCell>
                    <PrintSignature label={strings.imminentSignature} />
                    <PrintSignature label={strings.imminentSignature} />
                    <PrintSignature label={strings.imminentPrintedSignatory} />
                    <PrintSignature label={strings.imminentPrintedSignatory} />
                    <PrintSignature label={strings.imminentTitle} />
                    <PrintSignature label={strings.imminentTitle} />
                    <PrintSignature label={strings.imminentDate} />
                    <PrintSignature label={strings.imminentDate} />
                </PrintGrid>
            </PrintSection>
        </PrintSection>
    );
}

export default PgaExport;
