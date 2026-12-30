import {
    type Dispatch,
    type SetStateAction,
    useCallback,
    useMemo,
    useState,
} from 'react';
import { ShareLineIcon } from '@ifrc-go/icons';
import {
    useBooleanState,
    useTranslation,
} from '@ifrc-go/ui/hooks';
import {
    Button,
    Description,
    FieldGroup,
    FormSection,
    InlineView,
    ListView,
    SelectInput,
    TabPage,
    Tag,
    TextArea,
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
    type SetBaseValueArg,
    type VisibilityMap,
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
    ONSET_SUDDEN,
    TYPE_IMMINENT,
    TYPE_LOAN,
} from '../common';
import { type PartialFinalReport } from '../schema';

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
    value: PartialFinalReport;
    visibility: VisibilityMap<PartialFinalReport>;
    setFieldValue: (...entries: EntriesAsList<PartialFinalReport>) => void;
    error: Error<PartialFinalReport> | undefined;
    readOnly: boolean;
    disabled?: boolean;
    isPreviousImminent: boolean;
    setValue: (value: SetBaseValueArg<PartialFinalReport>, partialUpdate?: boolean) => void;
    fileIdToUrlMap: Record<number, string>;
    setFileIdToUrlMap?: React.Dispatch<React.SetStateAction<Record<number, string>>>;
    districtOptions: DistrictItem[] | null | undefined;
    setDistrictOptions: Dispatch<SetStateAction<DistrictItem[] | null | undefined>>;
    drefId: number | undefined;
}

function Overview(props: Props) {
    const {
        value,
        visibility,
        setFieldValue,
        isPreviousImminent,
        error: formError,
        fileIdToUrlMap,
        setValue,
        setFileIdToUrlMap,
        readOnly,
        disabled,
        districtOptions,
        setDistrictOptions,
        drefId,
    } = props;

    const strings = useTranslation(i18n);
    const [drefUsers, setDrefUsers] = useState<DrefShareUser[]>([]);
    const [showShareModal, {
        setTrue: setShowShareModalTrue,
        setFalse: setShowShareModalFalse,
    }] = useBooleanState(false);
    const {
        dref_dref_dref_type: typeOfDrefOptions,
        dref_dref_disaster_category: drefDisasterCategoryOptions,
        dref_dref_onset_type: drefOnsetTypeOptions,
    } = useGlobalEnums();

    const countryOptions = useCountry();

    const disasterTypes = useDisasterType();

    const isImminent = value?.type_of_dref === TYPE_IMMINENT;

    const handleNSChange = useCallback(
        (nationalSociety: number | undefined) => {
            setFieldValue(nationalSociety, 'national_society');
            setFieldValue(nationalSociety, 'country');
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

    // NOTE: the imminent type is offered only when the report already was imminent
    const typeOfDrefOptionsForReport = useMemo(
        () => typeOfDrefOptions?.filter(
            (option) => option.key !== TYPE_LOAN
                && (isPreviousImminent || option.key !== TYPE_IMMINENT),
        ),
        [typeOfDrefOptions, isPreviousImminent],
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

    const handleUserShareSuccess = useCallback(
        () => {
            setShowShareModalFalse();
            getDrefUsers();
        },
        [setShowShareModalFalse, getDrefUsers],
    );

    const handleTypeofDrefChange = useCallback(
        (
            typeOfDref: DrefTypeOption['key'] | undefined,
            name: 'type_of_dref',
        ) => {
            setFieldValue(typeOfDref, name);
            if (typeOfDref === TYPE_IMMINENT) {
                setValue((oldValue) => ({
                    ...oldValue,
                    [name]: typeOfDref,
                    type_of_onset: ONSET_SUDDEN,
                }));
            }
        },
        [setFieldValue, setValue],
    );

    const error = getErrorObject(formError);

    return (
        <TabPage>
            <FormSection heading={strings.drefFormSharingHeading}>
                <FieldGroup
                    heading={strings.drefOperationalShareApplicationLabel}
                    description={strings.drefOperationalShareApplicationDescription}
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
                <FieldGroup
                    heading={strings.drefFormDrefTypeTitle}
                    layoutOptions={{ numPreferredColumns: 2 }}
                    required
                >
                    <SelectInput
                        name="type_of_dref"
                        label={strings.drefFormTypeOfDref}
                        options={typeOfDrefOptionsForReport}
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
                    {visibility.disaster_category && (
                        <SelectInput
                            name="disaster_category"
                            label={strings.drefFormDisasterCategoryLabel}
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
                    )}
                </FieldGroup>
                <FieldGroup
                    heading={isImminent
                        ? strings.drefFormRiskCountryLabelImminent
                        : strings.drefFormAffectedCountryAndProvince}
                    layoutOptions={{ numPreferredColumns: 2 }}
                    required
                >
                    <CountrySelectInput
                        name="country"
                        label={strings.drefFormAddCountry}
                        value={value?.country}
                        onChange={setFieldValue}
                        error={getErrorString(error?.country)}
                        required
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
                        required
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
                {visibility.event_map_file && (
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
                <FieldGroup heading={strings.finalReportMainDonor}>
                    <TextArea
                        name="main_donors"
                        ariaLabel={strings.finalReportMainDonor}
                        value={value.main_donors}
                        onChange={setFieldValue}
                        error={getErrorString(error?.main_donors)}
                    />
                </FieldGroup>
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
