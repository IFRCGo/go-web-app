import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Checkbox,
    Description,
    FieldGroup,
    FormSection,
    ListView,
    NumberInput,
    Text,
    TextInput,
} from '@ifrc-go/ui/next';
import {
    type EntriesAsList,
    type Error,
    getErrorObject,
    getErrorString,
} from '@togglecorp/toggle-form';

import ContactFieldGroup from '#components/next/domain/ContactFieldGroup';
import CountrySelectInput from '#components/next/domain/CountrySelectInput';
import DisasterTypeSelectInput from '#components/next/domain/DisasterTypeSelectInput';
import ImageWithCaptionInput from '#components/next/domain/ImageWithCaptionInput';
import NationalSocietySelectInput from '#components/next/domain/NationalSocietySelectInput';
import TabPage from '#components/TabPage';
import {
    DISASTER_TYPE_EPIDEMIC,
    DISASTER_TYPE_OTHER,
} from '#utils/constants';
import { type GoApiResponse } from '#utils/restRequest';

import GuidanceSeap from '../GuidanceSeap';
import { type PartialSimplifiedEapType } from '../schema';

import i18n from './i18n.json';

type EapRegistrationDetails = GoApiResponse<'/api/v2/eap-registration/{id}/'>;

interface Props {
    value: PartialSimplifiedEapType;
    setFieldValue: (...entries: EntriesAsList<PartialSimplifiedEapType>) => void;
    error: Error<PartialSimplifiedEapType> | undefined;
    disabled?: boolean;
    fileIdToUrlMap: Record<number, string>;
    setFileIdToUrlMap?: React.Dispatch<React.SetStateAction<Record<number, string>>>;
    eapRegistrationDetail?: EapRegistrationDetails;
    readOnly?: boolean;
}

function Overview(props: Props) {
    const {
        value,
        setFieldValue,
        error: formError,
        disabled,
        fileIdToUrlMap,
        setFileIdToUrlMap,
        eapRegistrationDetail,
        readOnly,
    } = props;

    const strings = useTranslation(i18n);
    const error = getErrorObject(formError);

    // NOTE: the registration details are shown here but edited elsewhere
    const noOp = () => {};

    const isEpidemicDisasterType = eapRegistrationDetail
        ?.disaster_type === DISASTER_TYPE_EPIDEMIC;
    const isOtherDisasterType = eapRegistrationDetail?.disaster_type === DISASTER_TYPE_OTHER;

    return (
        <TabPage
            spacingOffset={-2}
            headerAction={(
                <GuidanceSeap
                    heading={strings.overviewSectionHeading}
                    content={(
                        <ListView layout="block">
                            <ListView layout="block" spacing="xs">
                                <Text variant="strong">
                                    {strings.sectionCriteriaIntroduction11}
                                </Text>
                                <Text>
                                    {strings.sectionCriteriaIntroduction12}
                                </Text>
                            </ListView>
                            <ListView layout="block" spacing="xs">
                                <Description>
                                    {strings.sectionCriteriaComment11}
                                </Description>
                                <Description>
                                    {strings.sectionCriteriaComment12}
                                </Description>
                            </ListView>
                        </ListView>
                    )}
                />
            )}
        >
            <FormSection
                heading={strings.detailsHeading}
                disabled={disabled}
                readOnly={readOnly}
            >
                <FieldGroup
                    heading={strings.nationalSociety}
                    description={strings.nationalSocietyDescription}
                    required
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <NationalSocietySelectInput
                        name="national_society"
                        ariaLabel={strings.nationalSociety}
                        value={eapRegistrationDetail?.national_society}
                        onChange={noOp}
                        readOnly
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.country}
                    description={strings.countryDescription}
                    required
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <CountrySelectInput
                        name="country"
                        ariaLabel={strings.country}
                        value={eapRegistrationDetail?.country}
                        onChange={noOp}
                        readOnly
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.disasterType}
                    description={strings.disasterTypeDescription}
                    required
                >
                    <DisasterTypeSelectInput
                        name="disaster_type"
                        ariaLabel={strings.disasterType}
                        value={eapRegistrationDetail?.disaster_type}
                        onChange={noOp}
                        readOnly
                    />
                    {(isEpidemicDisasterType || isOtherDisasterType) && (
                        <TextInput
                            name="disaster_sub_type"
                            label={isEpidemicDisasterType
                                ? strings.epidemicType
                                : strings.otherDisasterType}
                            value={eapRegistrationDetail?.disaster_sub_type}
                            onChange={noOp}
                            readOnly
                        />
                    )}
                </FieldGroup>
                <FieldGroup
                    heading={strings.uploadCoverImage}
                    description={strings.uploadCoverImageDescription}
                    required
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <ImageWithCaptionInput
                        name="cover_image_file"
                        url="/api/v2/eap-file/"
                        value={value?.cover_image_file}
                        onChange={setFieldValue}
                        error={getErrorObject(error?.cover_image_file)}
                        fileIdToUrlMap={fileIdToUrlMap}
                        setFileIdToUrlMap={setFileIdToUrlMap}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.timeframe}
                    description={strings.timeframeDescription}
                    required
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <NumberInput
                        name="seap_timeframe"
                        ariaLabel={strings.timeframe}
                        value={value?.seap_timeframe}
                        onChange={setFieldValue}
                        error={getErrorString(error?.seap_timeframe)}
                        readOnly
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.partnersInvolved}
                    description={strings.partnersInvolvedDescription}
                >
                    <NationalSocietySelectInput
                        name="partners"
                        ariaLabel={strings.partnersInvolved}
                        multiple
                        value={value.partners}
                        onChange={setFieldValue}
                        error={getErrorString(error?.partners)}
                    />
                    <Checkbox
                        name="include_rcrc_climate_center"
                        label={strings.rcrcClimateCenter}
                        value={value?.include_rcrc_climate_center}
                        onChange={setFieldValue}
                        error={getErrorString(error?.include_rcrc_climate_center)}
                    />
                </FieldGroup>
            </FormSection>
            <FormSection
                heading={strings.contacts}
                disabled={disabled}
                readOnly={readOnly}
            >
                <ContactFieldGroup
                    heading={strings.nSContact}
                    description={strings.nSContactDescription}
                    namePrefix="national_society_contact"
                    value={value}
                    setFieldValue={setFieldValue}
                    error={error}
                    withRequiredNameAndEmail
                    withRequiredTitle
                />
                <ContactFieldGroup
                    heading={strings.drefFocalPoint}
                    description={strings.drefFocalPointDescription}
                    namePrefix="dref_focal_point"
                    value={value}
                    setFieldValue={setFieldValue}
                    error={error}
                />
                <ContactFieldGroup
                    heading={strings.regionalFocalPoint}
                    namePrefix="ifrc_regional_focal_point"
                    value={value}
                    setFieldValue={setFieldValue}
                    error={error}
                />
                <ContactFieldGroup
                    heading={strings.regionalManager}
                    namePrefix="ifrc_regional_ops_manager"
                    value={value}
                    setFieldValue={setFieldValue}
                    error={error}
                />
                <ContactFieldGroup
                    heading={strings.regionalHead}
                    namePrefix="ifrc_regional_head_dcc"
                    value={value}
                    setFieldValue={setFieldValue}
                    error={error}
                />
            </FormSection>
        </TabPage>
    );
}

export default Overview;
