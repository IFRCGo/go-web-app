import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    FieldGroup,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    type Error,
    getErrorObject,
    getErrorString,
    type SetValueArg,
    useFormObject,
} from '@togglecorp/toggle-form';

import { type ContactType } from '#utils/constants';

import { type PartialFormValue } from '../../common';

import i18n from './i18n.json';

export type ContactValue = NonNullable<PartialFormValue['contacts']>[number];

interface ContactInputProps {
    name: number | undefined;
    contactType: ContactType;
    heading: React.ReactNode;
    description?: React.ReactNode;
    error: Error<ContactValue> | undefined;
    onChange: (value: SetValueArg<ContactValue>, index: number | undefined) => void;
    value: ContactValue | undefined;
}

function ContactInput(props: ContactInputProps) {
    const {
        name,
        contactType,
        heading,
        description,
        error: formError,
        onChange,
        value,
    } = props;

    const strings = useTranslation(i18n);

    const setFieldValue = useFormObject(
        name,
        onChange,
        () => ({
            ctype: contactType,
        }),
    );

    const error = getErrorObject(formError);

    return (
        <FieldGroup
            heading={heading}
            description={description}
            error={getErrorString(formError)}
            layoutOptions={{ numPreferredColumns: 2 }}
        >
            <TextInput
                name="name"
                value={value?.name}
                onChange={setFieldValue}
                error={getErrorString(error?.name)}
                label={strings.cmpContactName}
            />
            <TextInput
                name="title"
                value={value?.title}
                onChange={setFieldValue}
                error={getErrorString(error?.title)}
                label={strings.cmpContactTitle}
            />
            <TextInput
                name="email"
                value={value?.email}
                onChange={setFieldValue}
                error={getErrorString(error?.email)}
                label={strings.cmpContactEmail}
            />
            <TextInput
                name="phone"
                value={value?.phone}
                onChange={setFieldValue}
                error={getErrorString(error?.phone)}
                label={strings.cmpContactPhone}
            />
        </FieldGroup>
    );
}

export default ContactInput;
