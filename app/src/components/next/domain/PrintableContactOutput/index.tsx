import {
    PrintDataDisplay,
    PrintSection,
} from '@ifrc-go/ui/next/print';
import { isTruthyString } from '@togglecorp/fujs';

const contactFields = ['name', 'title', 'email', 'phone_number'] as const;

type ContactData<PREFIX extends string> = Partial<
    Record<`${PREFIX}_${typeof contactFields[number]}`, string | null>
>;

interface Props<PREFIX extends string> {
    label: React.ReactNode;
    /** The contact's fields are `<prefix>_name`, `_title`, `_email` and `_phone_number` */
    namePrefix: PREFIX;
    data: ContactData<PREFIX> | undefined | null;
    prevData: ContactData<PREFIX> | undefined | null;
    withDiffView: boolean;
}

function getContactText<PREFIX extends string>(
    namePrefix: PREFIX,
    data: ContactData<PREFIX> | undefined | null,
) {
    return contactFields
        .map((field) => data?.[`${namePrefix}_${field}` as const])
        .filter(isTruthyString)
        .join(', ');
}

/**
 * A contact of an EAP (name, title, email and phone number on one line)
 * under its label; it is left out when it is empty in both versions
 */
function PrintableContactOutput<PREFIX extends string>(props: Props<PREFIX>) {
    const {
        label,
        namePrefix,
        data,
        prevData,
        withDiffView,
    } = props;

    const value = getContactText(namePrefix, data);
    const prevValue = getContactText(namePrefix, prevData);
    const withChange = withDiffView && value !== prevValue;

    return (
        <PrintSection
            heading={label}
            headingLevel={6}
        >
            {(isTruthyString(value) || withChange) && (
                <PrintDataDisplay
                    value={value}
                    valueType="text"
                    withDiffView={withDiffView}
                    prevValue={prevValue}
                />
            )}
        </PrintSection>
    );
}

export default PrintableContactOutput;
