import {
    type Dispatch,
    type SetStateAction,
    useCallback,
    useState,
} from 'react';
import {
    useLocation,
    useParams,
} from 'react-router-dom';
import { ShareLineIcon } from '@ifrc-go/icons';
import {
    useBooleanState,
    useTranslation,
} from '@ifrc-go/ui/hooks';
import {
    BooleanInput,
    Button,
    ConfirmDialog,
    Description,
    FieldGroup,
    FormSection,
    InlineView,
    ListView,
    NumberInput,
    SelectInput,
    TabPage,
    Tag,
    TextInput,
} from '@ifrc-go/ui/next';
import { stringValueSelector } from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';
import {
    type EntriesAsList,
    type Error,
    getErrorObject,
    getErrorString,
} from '@togglecorp/toggle-form';

import DrefShareModal from '#components/domain/DrefShareModal';
import CountrySelectInput from '#components/next/domain/CountrySelectInput';
import DisasterTypeSelectInput from '#components/next/domain/DisasterTypeSelectInput';
import DistrictSearchSelectInput, { type DistrictItem } from '#components/next/domain/DistrictSearchSelectInput';
import ImageWithCaptionInput from '#components/next/domain/ImageWithCaptionInput';
import NationalSocietySelectInput from '#components/next/domain/NationalSocietySelectInput';
import Link from '#components/next/Link';
import useCountry from '#hooks/domain/useCountry';
import useDisasterType from '#hooks/domain/useDisasterType';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import { getUserName } from '#utils/domain/user';
import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';

import {
    DISASTER_FIRE,
    DISASTER_FLASH_FLOOD,
    DISASTER_FLOOD,
    TYPE_ASSESSMENT,
    TYPE_IMMINENT,
    TYPE_LOAN,
    TYPE_RESPONSE,
} from '../common';
import { type PartialOpsUpdate } from '../schema';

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
    value: PartialOpsUpdate;
    readOnly: boolean;
    isPreviousImminent: boolean;
    setFieldValue: (...entries: EntriesAsList<PartialOpsUpdate>) => void;
    error: Error<PartialOpsUpdate> | undefined;
    disabled?: boolean;
    fileIdToUrlMap: Record<number, string>;
    setFileIdToUrlMap?: React.Dispatch<React.SetStateAction<Record<number, string>>>;
    districtOptions: DistrictItem[] | null | undefined;
    setDistrictOptions: Dispatch<SetStateAction<DistrictItem[] | null | undefined>>;
    drefId: number | undefined;
    geoWarning: string | undefined;
}

function Overview(props: Props) {
    const {
        value,
        readOnly,
        isPreviousImminent,
        setFieldValue,
        error: formError,
        fileIdToUrlMap,
        setFileIdToUrlMap,
        disabled,
        districtOptions,
        setDistrictOptions,
        drefId,
        geoWarning,
    } = props;
    const { state } = useLocation();
    const { opsUpdateId } = useParams<{ opsUpdateId: string }>();
    const [drefUsers, setDrefUsers] = useState<DrefShareUser[]>([]);

    const strings = useTranslation(i18n);
    const {
        dref_dref_dref_type: typeOfDrefOptions,
        dref_dref_disaster_category: drefDisasterCategoryOptions,
        dref_dref_onset_type: drefOnsetTypeOptions,
    } = useGlobalEnums();

    const availableTypeOfDrefOptions = isPreviousImminent
        ? typeOfDrefOptions
        : typeOfDrefOptions?.filter((option) => option.key !== TYPE_IMMINENT);

    const countryOptions = useCountry();

    const disasterTypes = useDisasterType();

    const [
        showChangeDrefTypeDialog,
        {
            setFalse: setShowChangeDrefTypeDialogFalse,
        },
    ] = useBooleanState(true);

    const isImminent = value?.type_of_dref === TYPE_IMMINENT;
    const showManMadeEvent = value?.disaster_type === DISASTER_FIRE
        || value?.disaster_type === DISASTER_FLASH_FLOOD
        || value?.disaster_type === DISASTER_FLOOD;
    const showChangeToResponseDialog = state?.isNewOpsUpdate
        && !isPreviousImminent
        && showChangeDrefTypeDialog
        && value?.type_of_dref === TYPE_ASSESSMENT;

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

    const handleChangeToResponse = useCallback(
        () => {
            setFieldValue(TYPE_RESPONSE, 'type_of_dref');
            setShowChangeDrefTypeDialogFalse();
        },
        [setFieldValue, setShowChangeDrefTypeDialogFalse],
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

    const [showShareModal, {
        setTrue: setShowShareModalTrue,
        setFalse: setShowShareModalFalse,
    }] = useBooleanState(false);

    const handleUserShareSuccess = useCallback(
        () => {
            setShowShareModalFalse();
            getDrefUsers();
        },
        [setShowShareModalFalse, getDrefUsers],
    );

    const error = getErrorObject(formError);

    return (
        <TabPage>
            {showChangeToResponseDialog && (
                <ConfirmDialog
                    name={undefined}
                    heading={strings.changeToResponseHeading}
                    message={strings.isDrefChangingToResponse}
                    confirmLabel={strings.yesLabel}
                    cancelLabel={strings.noLabel}
                    onConfirm={handleChangeToResponse}
                    onCancel={setShowChangeDrefTypeDialogFalse}
                />
            )}
            <FormSection heading={strings.drefFormSharingHeading}>
                <FieldGroup
                    heading={strings.drefOperationalShareApplicationLabel}
                    description={strings.drefOperationalShareApplicationDescription}
                    actions={(
                        <Button
                            name={undefined}
                            onClick={setShowShareModalTrue}
                            before={<ShareLineIcon />}
                            disabled={isNotDefined(opsUpdateId)}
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
                <FieldGroup
                    heading={strings.drefFormDrefTypeTitle}
                    layoutOptions={{ numPreferredColumns: 2 }}
                    required
                >
                    <SelectInput
                        name="type_of_dref"
                        label={strings.drefFormTypeOfDref}
                        options={availableTypeOfDrefOptions}
                        keySelector={typeOfDrefKeySelector}
                        labelSelector={stringValueSelector}
                        value={value?.type_of_dref}
                        onChange={setFieldValue}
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
                    <SelectInput
                        name="disaster_category"
                        label={isImminent
                            ? strings.drefFormImminentDisasterCategoryLabel
                            : strings.drefFormDisasterCategoryLabel}
                        hint={(
                            <Link
                                href={disasterCategoryLink}
                                variant="underline"
                                external
                            >
                                {strings.drefFormClickEmergencyResponseFrameworkLabel}
                            </Link>
                        )}
                        options={drefDisasterCategoryOptions}
                        keySelector={disasterCategoryKeySelector}
                        labelSelector={stringValueSelector}
                        value={value?.disaster_category}
                        onChange={setFieldValue}
                        error={getErrorString(error?.disaster_category)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={isImminent
                        ? strings.drefFormRiskCountryLabelImminent
                        : strings.drefFormAffectedCountryAndProvince}
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    {/* NOTE: the operation country comes from the DREF
                    application; changing it mid-operation would detach
                    the operational update from the linked emergency */}
                    {/* FIXME(frozenhelium): go-api, the server should
                    also reject a country change on operational updates */}
                    <CountrySelectInput
                        name="country"
                        label={strings.drefFormAddCountry}
                        value={value?.country}
                        onChange={handleCountryChange}
                        error={getErrorString(error?.country)}
                        readOnly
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
                        warning={geoWarning}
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
                {value?.type_of_dref !== TYPE_LOAN && (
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
                        />
                    </FieldGroup>
                )}
                {value?.type_of_dref !== TYPE_LOAN && (
                    <FieldGroup
                        heading={strings.drefOperationalUpdateNumber}
                        layoutOptions={{ numPreferredColumns: 2 }}
                    >
                        <NumberInput
                            name="operational_update_number"
                            ariaLabel={strings.drefOperationalUpdateNumber}
                            value={value.operational_update_number}
                            onChange={setFieldValue}
                            error={getErrorString(error?.operational_update_number)}
                            readOnly
                        />
                    </FieldGroup>
                )}
            </FormSection>
            {showShareModal && isDefined(drefId) && (
                <DrefShareModal
                    onCancel={setShowShareModalFalse}
                    onSuccess={handleUserShareSuccess}
                    drefId={drefId}
                />
            )}
        </TabPage>
    );
}

export default Overview;
