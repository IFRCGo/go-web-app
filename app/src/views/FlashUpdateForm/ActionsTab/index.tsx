import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    FieldGroup,
    FormSection,
    TabPage,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';
import {
    type EntriesAsList,
    type Error,
    getErrorObject,
    getErrorString,
    useFormArray,
} from '@togglecorp/toggle-form';

import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';

import {
    type FormType,
    type PartialActionTaken,
} from '../schema';
import ActionInput from './ActionInput';

import i18n from './i18n.json';

type ActionsResponse = GoApiResponse<'/api/v2/flash-update-action/'>;
type Action = NonNullable<ActionsResponse['results']>[number];
type OrganizationType = NonNullable<PartialActionTaken['organization']>;

interface Props {
    error: Error<FormType> | undefined;
    onValueChange: (...entries: EntriesAsList<FormType>) => void;
    value: FormType;
}

function ActionsTab(props: Props) {
    const strings = useTranslation(i18n);
    const {
        error: formError,
        onValueChange,
        value,
    } = props;

    const {
        response: actionsResponse,
    } = useRequest({
        url: '/api/v2/flash-update-action/',
        query: {
            limit: 9999,
        },
    });

    // NOTE: an action without organizations is offered to every organization
    const getActionOptions = (organizationType: OrganizationType) => (
        actionsResponse?.results?.filter(
            (action: Action) => isNotDefined(action.organizations)
                || action.organizations.includes(organizationType),
        ) ?? []
    );

    const {
        setValue,
    } = useFormArray<'actions_taken', PartialActionTaken>(
        'actions_taken',
        onValueChange,
    );

    const error = getErrorObject(formError);
    const actionsTakenError = getErrorObject(error?.actions_taken);
    const actionsTakenListError = getErrorString(error?.actions_taken);

    const placeholder = {
        NTLS: strings.flashUpdateFormActionTakenByNationalSocietyPlaceholder,
        PNS: strings.flashUpdateFormActionTakenByRcrcPlaceholder,
        FDRN: strings.flashUpdateFormActionTakenByIfrcPlaceholder,
        GOV: strings.flashUpdateFormActionTakenByGovernmentPlaceholder,
    } satisfies Record<OrganizationType, string>;

    const title = {
        NTLS: strings.flashUpdateFormActionTakenByNationalSocietyLabel,
        PNS: strings.flashUpdateFormActionTakenByRcrcLabel,
        FDRN: strings.flashUpdateFormActionTakenByIfrcLabel,
        GOV: strings.flashUpdateFormActionTakenByGovernmentLabel,
    } satisfies Record<OrganizationType, string>;

    const description = {
        NTLS: strings.flashUpdateFormActionTakenByNationalSocietyDescription,
        PNS: strings.flashUpdateFormActionTakenByRcrcDescription,
        FDRN: strings.flashUpdateFormActionTakenByIfrcDescription,
        GOV: strings.flashUpdateFormActionTakenByGovernmentDescription,
    } satisfies Record<OrganizationType, string>;

    return (
        <TabPage>
            <FormSection heading={strings.flashUpdateFormActionTakenTitle}>
                {isDefined(actionsTakenListError) && (
                    <FieldGroup error={actionsTakenListError} />
                )}
                {value.actions_taken?.map((actionTaken, index) => (
                    isDefined(actionTaken.organization) ? (
                        <ActionInput
                            key={actionTaken.client_id}
                            heading={title[actionTaken.organization]}
                            description={description[actionTaken.organization]}
                            summaryLabel={strings.flashUpdateFormActionSummaryLabel}
                            placeholder={placeholder[actionTaken.organization]}
                            index={index}
                            value={actionTaken}
                            error={getErrorObject(actionsTakenError?.[actionTaken.client_id])}
                            onChange={setValue}
                            options={getActionOptions(actionTaken.organization)}
                        />
                    ) : null
                ))}
            </FormSection>
        </TabPage>
    );
}

export default ActionsTab;
