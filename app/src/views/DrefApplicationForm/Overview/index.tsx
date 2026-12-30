import {
    type Dispatch,
    type SetStateAction,
    useCallback,
    useState,
} from 'react';
import { useParams } from 'react-router-dom';
import { ShareLineIcon } from '@ifrc-go/icons';
import {
    useBooleanState,
    useTranslation,
} from '@ifrc-go/ui/hooks';
import {
    BooleanInput,
    Button,
    Description,
    FieldGroup,
    FormSection,
    InlineView,
    ListView,
    SelectInput,
    TabPage,
    Tag,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    addNumDaysToDate,
    addNumMonthsToDate,
    ceilToEndOfMonth,
    encodeDate,
    stringValueSelector,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
    randomString,
} from '@togglecorp/fujs';
import {
    type EntriesAsList,
    type Error,
    getErrorObject,
    getErrorString,
    type SetBaseValueArg,
} from '@togglecorp/toggle-form';

import DrefShareModal from '#components/domain/DrefShareModal';
import CountrySelectInput from '#components/next/domain/CountrySelectInput';
import DisasterTypeSelectInput from '#components/next/domain/DisasterTypeSelectInput';
import DistrictSearchSelectInput, { type DistrictItem } from '#components/next/domain/DistrictSearchSelectInput';
import { type EventItem as EventSearchItem } from '#components/next/domain/EventSearchSelectInput';
import GoSingleFileInput from '#components/next/domain/GoSingleFileInput';
import ImageWithCaptionInput from '#components/next/domain/ImageWithCaptionInput';
import NationalSocietySelectInput from '#components/next/domain/NationalSocietySelectInput';
import Link from '#components/next/Link';
import useCountry from '#hooks/domain/useCountry';
import useDisasterType from '#hooks/domain/useDisasterType';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import {
    DISASTER_CATEGORY_ORANGE,
    DISASTER_CATEGORY_RED,
} from '#utils/constants';
import { getUserName } from '#utils/domain/user';
import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';

import {
    DISASTER_FIRE,
    DISASTER_FLASH_FLOOD,
    DISASTER_FLOOD,
    EARLY_ACTION,
    EARLY_RESPONSE,
    ONSET_SUDDEN,
    OPERATION_TIMEFRAME_IMMINENT,
    TYPE_IMMINENT,
    TYPE_LOAN,
} from '../common';
import { type PartialDref } from '../schema';
import EventInputSection from './EventInputSection';

import i18n from './i18n.json';

const disasterCategoryLink = 'https://ifrcorg.sharepoint.com/:u:/r/sites/DisastersClimateandCrises/SitePages/Emergency-Response-Framework.aspx?csf=1&web=1&e=WWGByn';

type GlobalEnumsResponse = GoApiResponse<'/api/v2/global-enums/'>;
type DrefTypeOption = NonNullable<GlobalEnumsResponse['dref_dref_dref_type']>[number];
type DisasterCategoryOption = NonNullable<GlobalEnumsResponse['dref_dref_disaster_category']>[number];
type OnsetTypeOption = NonNullable<GlobalEnumsResponse['dref_dref_onset_type']>[number];
type DrefShareUser = GoApiResponse<'/api/v2/dref-share-user/{id}/'>['users_details'][number];

function typeOfDrefKeySelector(option: DrefTypeOption) {
    return option.key;
}
function disasterCategoryKeySelector(option: DisasterCategoryOption) {
    return option.key;
}
function onsetTypeKeySelector(option: OnsetTypeOption) {
    return option.key;
}

interface Props {
    value: PartialDref;
    readOnly: boolean;
    setFieldValue: (...entries: EntriesAsList<PartialDref>) => void;
    setValue: (value: SetBaseValueArg<PartialDref>, partialUpdate?: boolean) => void;
    error: Error<PartialDref> | undefined;
    disabled?: boolean;
    fileIdToUrlMap: Record<number, string>;
    setFileIdToUrlMap?: React.Dispatch<React.SetStateAction<Record<number, string>>>;
    districtOptions: DistrictItem[] | null | undefined;
    setDistrictOptions: Dispatch<SetStateAction<DistrictItem[] | null | undefined>>;

    eventOptions: EventSearchItem[] | null | undefined;
    setEventOptions: Dispatch<SetStateAction<EventSearchItem[] | null | undefined>>;
}

function Overview(props: Props) {
    const {
        value,
        readOnly,
        setFieldValue,
        setValue,
        error: formError,
        fileIdToUrlMap,
        setFileIdToUrlMap,
        disabled,
        districtOptions,
        setDistrictOptions,
        eventOptions,
        setEventOptions,
    } = props;

    const strings = useTranslation(i18n);

    const {
        dref_dref_dref_type: typeOfDrefOptions,
        dref_dref_disaster_category: drefDisasterCategoryOptions,
        dref_dref_onset_type: drefOnsetTypeOptions,
    } = useGlobalEnums();

    const countryOptions = useCountry();
    const { drefId } = useParams<{ drefId: string }>();
    const [drefUsers, setDrefUsers] = useState<DrefShareUser[]>([]);

    const disasterTypes = useDisasterType();

    const isImminent = value?.type_of_dref === TYPE_IMMINENT;
    const showManMadeEvent = value?.disaster_type === DISASTER_FIRE
        || value?.disaster_type === DISASTER_FLASH_FLOOD
        || value?.disaster_type === DISASTER_FLOOD;
    const showCrisisCategorizationUpload = (
        value?.disaster_category === DISASTER_CATEGORY_ORANGE
        || value?.disaster_category === DISASTER_CATEGORY_RED
    ) && !isImminent;
    const isResponseOrAssessment = value?.type_of_dref !== TYPE_LOAN && !isImminent;

    const handleNSChange = useCallback(
        (nationalSociety: number | undefined) => {
            setFieldValue(nationalSociety, 'national_society');
            if (nationalSociety) {
                setFieldValue(nationalSociety, 'country');
                setFieldValue(undefined, 'district');
            }
        },
        [setFieldValue],
    );

    const handleCountryChange = useCallback(
        (val: number | undefined, name: 'country') => {
            setFieldValue(val, name);
            setFieldValue(undefined, 'district');
        },
        [setFieldValue],
    );

    const handleGenerateTitleButtonClick = useCallback(
        () => {
            const countryName = countryOptions?.find(
                (country) => country.id === value?.country,
            )?.name || '{Country}';
            const disasterName = disasterTypes?.find(
                (disasterType) => disasterType.id === value?.disaster_type,
            )?.name || '{Disaster}';
            const currentYear = new Date().getFullYear();

            const title = `${countryName} ${disasterName} ${currentYear}`;
            setFieldValue(title, 'title');
        },
        [countryOptions, value, disasterTypes, setFieldValue],
    );

    const handleTypeofDrefChange = useCallback(
        (
            typeOfDref: DrefTypeOption['key'] | undefined,
            name: 'type_of_dref',
        ) => {
            setFieldValue(typeOfDref, name);
            if (typeOfDref === TYPE_IMMINENT) {
                setValue((oldValue) => {
                    const endDate = ceilToEndOfMonth(
                        addNumDaysToDate(
                            oldValue.date_of_approval,
                            oldValue.operation_timeframe_imminent,
                        ),
                    );
                    return {
                        ...oldValue,
                        type_of_onset: ONSET_SUDDEN,
                        operation_timeframe_imminent: OPERATION_TIMEFRAME_IMMINENT,
                        end_date: isDefined(endDate) ? encodeDate(endDate) : undefined,
                        proposed_action: isNotDefined(oldValue.proposed_action)
                            || oldValue.proposed_action.length < 1 ? [
                                {
                                    client_id: randomString(),
                                    proposed_type: EARLY_ACTION,
                                },
                                {
                                    client_id: randomString(),
                                    proposed_type: EARLY_RESPONSE,
                                },
                            ] : oldValue.proposed_action,
                    };
                });
            } else {
                setValue((oldValue) => {
                    const endDate = addNumMonthsToDate(
                        oldValue.date_of_approval,
                        oldValue.operation_timeframe,
                    );
                    return {
                        ...oldValue,
                        end_date: endDate,
                    };
                });
            }
        },
        [setFieldValue, setValue],
    );

    const error = getErrorObject(formError);
    const [showShareModal, {
        setTrue: setShowShareModalTrue,
        setFalse: setShowShareModalFalse,
    }] = useBooleanState(false);

    const {
        retrigger: getDrefUsers,
    } = useRequest({
        skip: isNotDefined(drefId),
        url: '/api/v2/dref-share-user/{id}/',
        pathVariables: { id: Number(drefId) },
        onSuccess: (response) => {
            setDrefUsers(response.users_details);
        },
    });

    const handleUserShareSuccess = useCallback(
        () => {
            setShowShareModalFalse();
            getDrefUsers();
        },
        [setShowShareModalFalse, getDrefUsers],
    );

    return (
        <TabPage>
            <FormSection heading={strings.drefFormSharingHeading}>
                <FieldGroup
                    heading={strings.drefShareApplicationLabel}
                    description={strings.drefShareApplicationDescription}
                    actions={(
                        <Button
                            name={undefined}
                            onClick={setShowShareModalTrue}
                            before={<ShareLineIcon />}
                            disabled={isNotDefined(drefId)}
                        >
                            {strings.formShareButtonLabel}
                        </Button>
                    )}
                >
                    {drefUsers.length > 0 ? (
                        <ListView
                            spacing="sm"
                            layoutOptions={{ wrap: true }}
                        >
                            {drefUsers.map((user) => (
                                <Tag
                                    key={user.id}
                                    label={getUserName(user)}
                                />
                            ))}
                        </ListView>
                    ) : (
                        <Description variant="light">
                            {strings.userListEmptyMessage}
                        </Description>
                    )}
                </FieldGroup>
            </FormSection>
            <FormSection
                heading={strings.drefFormEssentialInformation}
                disabled={disabled}
                readOnly={readOnly}
            >
                <FieldGroup
                    heading={strings.drefFormNationalSociety}
                    description={strings.drefFormNationalSocietyDescription}
                    layoutOptions={{ numPreferredColumns: 2 }}
                    required
                >
                    <NationalSocietySelectInput
                        name="national_society"
                        ariaLabel={strings.drefFormNationalSociety}
                        value={value?.national_society}
                        onChange={handleNSChange}
                        error={getErrorString(error?.national_society)}
                    />
                </FieldGroup>
                <EventInputSection
                    value={value}
                    setFieldValue={setFieldValue}
                    disabled={disabled}
                    setDistrictOptions={setDistrictOptions}
                    eventOptions={eventOptions}
                    setEventOptions={setEventOptions}
                    readOnly={readOnly}
                />
                <FieldGroup
                    heading={strings.drefFormDrefTypeTitle}
                    layoutOptions={{ numPreferredColumns: 2 }}
                    required
                >
                    <SelectInput
                        name="type_of_dref"
                        label={strings.drefFormTypeOfDref}
                        options={typeOfDrefOptions}
                        keySelector={typeOfDrefKeySelector}
                        labelSelector={stringValueSelector}
                        value={value?.type_of_dref}
                        onChange={handleTypeofDrefChange}
                        error={getErrorString(error?.type_of_dref)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={isImminent
                        ? strings.drefFormImminentDisasterDetails
                        : strings.drefFormDisasterDetails}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <DisasterTypeSelectInput
                        name="disaster_type"
                        label={isImminent
                            ? strings.drefFormImminentDisasterTypeLabel
                            : strings.drefFormDisasterTypeLabel}
                        value={value?.disaster_type}
                        onChange={setFieldValue}
                        error={getErrorString(error?.disaster_type)}
                    />
                    <SelectInput
                        name="type_of_onset"
                        label={strings.drefFormTypeOfOnsetLabel}
                        options={drefOnsetTypeOptions}
                        keySelector={onsetTypeKeySelector}
                        labelSelector={stringValueSelector}
                        value={value?.type_of_onset}
                        onChange={setFieldValue}
                        error={getErrorString(error?.type_of_onset)}
                        readOnly={isImminent || readOnly}
                        required
                    />
                    {showManMadeEvent && (
                        <BooleanInput
                            name="is_man_made_event"
                            label={strings.drefFormManMadeEvent}
                            value={value?.is_man_made_event}
                            onChange={setFieldValue}
                            error={getErrorString(error?.is_man_made_event)}
                        />
                    )}
                    {!isImminent && (
                        <SelectInput
                            name="disaster_category"
                            label={strings.drefFormDisasterCategoryLabel}
                            hint={(
                                <Link
                                    href={disasterCategoryLink}
                                    variant="underline"
                                    external
                                >
                                    {strings.drefFormClickEmergencyResponseLabel}
                                </Link>
                            )}
                            options={drefDisasterCategoryOptions}
                            keySelector={disasterCategoryKeySelector}
                            labelSelector={stringValueSelector}
                            value={value?.disaster_category}
                            onChange={setFieldValue}
                            error={getErrorString(error?.disaster_category)}
                        />
                    )}
                </FieldGroup>
                {showCrisisCategorizationUpload && (
                    <FieldGroup heading={strings.drefFormUploadCrisisDocument}>
                        <GoSingleFileInput
                            name="disaster_category_analysis"
                            accept=".pdf, .docx, .pptx"
                            url="/api/v2/dref-files/"
                            value={value.disaster_category_analysis}
                            onChange={setFieldValue}
                            error={getErrorString(error?.disaster_category_analysis)}
                            fileIdToUrlMap={fileIdToUrlMap}
                            setFileIdToUrlMap={setFileIdToUrlMap}
                            clearable
                            useCurrentLanguageForMutation
                        >
                            {strings.drefFormOverviewUploadDocumentButtonLabel}
                        </GoSingleFileInput>
                    </FieldGroup>
                )}
                <FieldGroup
                    heading={isImminent
                        ? strings.drefFormRiskCountryLabelImminent
                        : strings.drefFormAffectedCountryAndProvince}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <CountrySelectInput
                        name="country"
                        label={strings.drefFormAddCountry}
                        value={value?.country}
                        onChange={handleCountryChange}
                        error={getErrorString(error?.country)}
                    />
                    <DistrictSearchSelectInput
                        name="district"
                        label={strings.drefFormAddRegion}
                        multiple
                        withSelectAllButton
                        countryId={value.country}
                        options={districtOptions}
                        onOptionsChange={setDistrictOptions}
                        value={value?.district}
                        onChange={setFieldValue}
                        error={getErrorString(error?.district)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.drefFormTitle}
                    required
                >
                    <InlineView
                        after={(
                            <Button
                                name={undefined}
                                onClick={handleGenerateTitleButtonClick}
                                disabled={disabled
                                    || readOnly
                                    || isNotDefined(value?.country)
                                    || isNotDefined(value?.disaster_type)
                                    || isNotDefined(disasterTypes)}
                            >
                                {strings.drefFormGenerateTitle}
                            </Button>
                        )}
                    >
                        <TextInput
                            name="title"
                            ariaLabel={strings.drefFormTitle}
                            value={value?.title}
                            onChange={setFieldValue}
                            error={getErrorString(error?.title)}
                        />
                    </InlineView>
                </FieldGroup>
                {isResponseOrAssessment && (
                    <FieldGroup heading={strings.drefFormEmergencyAppealPlanned}>
                        <BooleanInput
                            name="emergency_appeal_planned"
                            ariaLabel={strings.drefFormEmergencyAppealPlanned}
                            value={value?.emergency_appeal_planned}
                            onChange={setFieldValue}
                            error={getErrorString(error?.emergency_appeal_planned)}
                        />
                    </FieldGroup>
                )}
                {isResponseOrAssessment && (
                    <FieldGroup
                        heading={strings.drefFormUploadMap}
                        description={strings.drefFormUploadMapDescription}
                        layoutOptions={{ numPreferredColumns: 2 }}
                    >
                        <ImageWithCaptionInput
                            name="event_map_file"
                            url="/api/v2/dref-files/"
                            value={value?.event_map_file}
                            onChange={setFieldValue}
                            error={getErrorObject(error?.event_map_file)}
                            fileIdToUrlMap={fileIdToUrlMap}
                            setFileIdToUrlMap={setFileIdToUrlMap}
                            label={strings.drefFormUploadAnImageLabel}
                            useCurrentLanguageForMutation
                        />
                    </FieldGroup>
                )}
                {value?.type_of_dref !== TYPE_LOAN && (
                    <FieldGroup
                        heading={strings.drefFormUploadCoverImage}
                        description={strings.drefFormUploadCoverImageDescription}
                        layoutOptions={{ numPreferredColumns: 2 }}
                    >
                        <ImageWithCaptionInput
                            name="cover_image_file"
                            url="/api/v2/dref-files/"
                            value={value?.cover_image_file}
                            onChange={setFieldValue}
                            error={getErrorObject(error?.cover_image_file)}
                            fileIdToUrlMap={fileIdToUrlMap}
                            setFileIdToUrlMap={setFileIdToUrlMap}
                            label={strings.drefFormUploadAnImageLabel}
                            useCurrentLanguageForMutation
                        />
                    </FieldGroup>
                )}
            </FormSection>
            {showShareModal && isDefined(drefId) && (
                <DrefShareModal
                    onCancel={setShowShareModalFalse}
                    onSuccess={handleUserShareSuccess}
                    drefId={Number(drefId)}
                />
            )}
        </TabPage>
    );
}

export default Overview;
