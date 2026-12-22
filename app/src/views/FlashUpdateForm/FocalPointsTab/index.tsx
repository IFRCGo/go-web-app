import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    FieldGroup,
    FormSection,
    TabPage,
    Text,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    type EntriesAsList,
    type Error,
    getErrorObject,
    getErrorString,
} from '@togglecorp/toggle-form';

import { type FormType } from '../schema';

import i18n from './i18n.json';

interface Props {
    error: Error<FormType> | undefined;
    onValueChange: (...entries: EntriesAsList<FormType>) => void;
    value: FormType;
}

function FocalPointsTab(props: Props) {
    const strings = useTranslation(i18n);
    const {
        error: formError,
        onValueChange,
        value,
    } = props;

    const error = getErrorObject(formError);

    return (
        <TabPage>
            <FormSection>
                <FieldGroup
                    heading={strings.flashUpdateFormFocalOriginatorTitle}
                    description={strings.flashUpdateFormFocalOriginatorDescription}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <TextInput
                        name="originator_name"
                        label={strings.flashUpdateFormFocalOriginatorNameLabel}
                        value={value.originator_name}
                        onChange={onValueChange}
                        error={getErrorString(error?.originator_name)}
                        required
                    />
                    <TextInput
                        name="originator_title"
                        label={strings.flashUpdateFormFocalOriginatorTitleLabel}
                        value={value.originator_title}
                        onChange={onValueChange}
                        error={getErrorString(error?.originator_title)}
                    />
                    <TextInput
                        name="originator_email"
                        label={strings.flashUpdateFormFocalOriginatorEmailLabel}
                        value={value.originator_email}
                        onChange={onValueChange}
                        error={getErrorString(error?.originator_email)}
                        required
                    />
                    <TextInput
                        name="originator_phone"
                        label={strings.flashUpdateFormFocalOriginatorPhoneLabel}
                        value={value.originator_phone}
                        onChange={onValueChange}
                        error={getErrorString(error?.originator_phone)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.flashUpdateFormFocalIfrcTitle}
                    description={strings.flashUpdateFormFocalIfrcDescription}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <TextInput
                        name="ifrc_name"
                        label={strings.flashUpdateFormFocalIfrcNameLabel}
                        value={value.ifrc_name}
                        onChange={onValueChange}
                        error={getErrorString(error?.ifrc_name)}
                    />
                    <TextInput
                        name="ifrc_title"
                        label={strings.flashUpdateFormFocalIfrcTitleLabel}
                        value={value.ifrc_title}
                        onChange={onValueChange}
                        error={getErrorString(error?.ifrc_title)}
                    />
                    <TextInput
                        name="ifrc_email"
                        label={strings.flashUpdateFormFocalIfrcEmailLabel}
                        value={value.ifrc_email}
                        onChange={onValueChange}
                        error={getErrorString(error?.ifrc_email)}
                    />
                    <TextInput
                        name="ifrc_phone"
                        label={strings.flashUpdateFormFocalIfrcPhoneLabel}
                        value={value.ifrc_phone}
                        onChange={onValueChange}
                        error={getErrorString(error?.ifrc_phone)}
                    />
                </FieldGroup>
            </FormSection>
            <FormSection>
                <FieldGroup heading={strings.flashUpdateFormVisibilityTitle}>
                    <Text>{strings.flashUpdateFormVisibilityDescription}</Text>
                </FieldGroup>
            </FormSection>
        </TabPage>
    );
}

export default FocalPointsTab;
