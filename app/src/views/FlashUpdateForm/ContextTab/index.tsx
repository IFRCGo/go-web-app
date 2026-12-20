import {
    type Dispatch,
    type SetStateAction,
    useCallback,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    FieldGroup,
    FormSection,
    RepeatableList,
    TabPage,
    TextInput,
} from '@ifrc-go/ui/next';
import { getCurrentMonthYear } from '@ifrc-go/ui/utils';
import {
    isDefined,
    listToMap,
    randomString,
} from '@togglecorp/fujs';
import {
    type EntriesAsList,
    type Error,
    getErrorObject,
    getErrorString,
    useFormArray,
} from '@togglecorp/toggle-form';

import DisasterTypeSelectInput from '#components/next/domain/DisasterTypeSelectInput';
import { type DistrictItem } from '#components/next/domain/DistrictSearchSelectInput';
import MultiFileObjectInput from '#components/next/domain/MultiFileObjectInput';
import RichTextArea from '#components/next/RichTextArea';
import useCountry from '#hooks/domain/useCountry';
import useDisasterType from '#hooks/domain/useDisasterType';

import {
    type FormType,
    type PartialCountryDistrict,
    type PartialReferenceType,
} from '../schema';
import CountryProvinceInput from './CountryProvinceInput';
import ReferenceInput from './ReferenceInput';

import i18n from './i18n.json';

const MAX_COUNTRIES = 10;

interface Props {
    error: Error<FormType> | undefined;
    onValueChange: (...entries: EntriesAsList<FormType>) => void;
    value: FormType;
    fileIdToUrlMap: Record<number, string>;
    setFileIdToUrlMap?: Dispatch<SetStateAction<Record<number, string>>>;
    districtOptions: DistrictItem[] | null | undefined;
    setDistrictOptions: Dispatch<SetStateAction<DistrictItem[] | null | undefined>>;
}

function ContextTab(props: Props) {
    const strings = useTranslation(i18n);
    const {
        error: formError,
        onValueChange,
        value,
        fileIdToUrlMap,
        setFileIdToUrlMap,
        districtOptions,
        setDistrictOptions,
    } = props;

    const error = getErrorObject(formError);
    const countryDistrictError = getErrorObject(error?.country_district);
    const referencesError = getErrorObject(error?.references);

    const {
        setValue: onCountryDistrictChange,
        removeValue: onCountryDistrictRemove,
    } = useFormArray<'country_district', PartialCountryDistrict>(
        'country_district',
        onValueChange,
    );
    const {
        setValue: onReferenceChange,
        removeValue: onReferenceRemove,
    } = useFormArray<'references', PartialReferenceType>(
        'references',
        onValueChange,
    );

    const handleAddReference = useCallback(
        () => {
            onValueChange(
                (oldValue: PartialReferenceType[] | undefined) => (
                    [
                        ...(oldValue ?? []),
                        { client_id: randomString() },
                    ]
                ),
                'references',
            );
        },
        [onValueChange],
    );

    const handleAddCountryDistrict = useCallback(
        () => {
            onValueChange(
                (oldValue: PartialCountryDistrict[] | undefined = []) => {
                    if (oldValue.length >= MAX_COUNTRIES) {
                        return oldValue;
                    }
                    return [
                        ...oldValue,
                        { client_id: randomString() },
                    ];
                },
                'country_district',
            );
        },
        [onValueChange],
    );

    const countryOptions = useCountry();
    const countryTitleMapById = listToMap(
        countryOptions,
        (country) => country.id,
        (country) => country.name,
    );
    const disasterOptions = useDisasterType();

    const handleTitleGenerateButtonClick = useCallback(
        () => {
            const countriesTitles = value.country_district
                ?.map((country) => (
                    country.country ? countryTitleMapById[country.country] : undefined
                ))
                .filter(isDefined)
                .join(' - ');

            const date = getCurrentMonthYear();
            const selectedHazard = disasterOptions?.find((item) => item.id === value?.hazard_type);

            onValueChange(`${countriesTitles ?? 'Countries'} - ${selectedHazard?.name ?? 'Hazard'}  ${date}`, 'title');
        },
        [value, countryTitleMapById, disasterOptions, onValueChange],
    );

    const countryLimitReached = (value.country_district?.length ?? 0) >= MAX_COUNTRIES;

    return (
        <TabPage>
            <FormSection heading={strings.flashUpdateFormContextHeading}>
                <FieldGroup
                    heading={strings.flashUpdateFormContextCountryTitle}
                    description={strings.flashUpdateFormContextCountryDescription}
                    required
                >
                    <RepeatableList
                        addLabel={strings.flashUpdateFormContextCountryButton}
                        onAdd={handleAddCountryDistrict}
                        error={getErrorString(error?.country_district)}
                        // NOTE: the add button is hidden once the limit is reached
                        readOnly={countryLimitReached || undefined}
                    >
                        {value.country_district?.map((countryDistrict, index) => (
                            <CountryProvinceInput
                                key={countryDistrict.client_id}
                                index={index}
                                value={countryDistrict}
                                error={getErrorObject(
                                    countryDistrictError?.[countryDistrict.client_id],
                                )}
                                onChange={onCountryDistrictChange}
                                onRemove={onCountryDistrictRemove}
                                districtOptions={districtOptions}
                                setDistrictOptions={setDistrictOptions}
                            />
                        ))}
                    </RepeatableList>
                </FieldGroup>
                <FieldGroup
                    heading={strings.flashUpdateFormContextHazardTypeTitle}
                    layoutOptions={{ numPreferredColumns: 2 }}
                    required
                >
                    <DisasterTypeSelectInput
                        name="hazard_type"
                        label={strings.flashUpdateDisasterType}
                        value={value.hazard_type}
                        onChange={onValueChange}
                        error={getErrorString(error?.hazard_type)}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.flashUpdateFormContextTitle}
                    description={strings.flashUpdateFormContextTitleDescription}
                    required
                >
                    <TextInput
                        name="title"
                        ariaLabel={strings.flashUpdateFormContextTitle}
                        value={value.title}
                        onChange={onValueChange}
                        error={getErrorString(error?.title)}
                        placeholder={strings.flashUpdateFormContextTitlePlaceholder}
                        actions={(
                            <Button
                                name={undefined}
                                variant="tertiary"
                                onClick={handleTitleGenerateButtonClick}
                                disabled={!value.country_district || !value.hazard_type}
                            >
                                {strings.flashUpdateFormGenerateButtonLabel}
                            </Button>
                        )}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.flashUpdateFormContextSituationalTitle}
                    required
                >
                    <RichTextArea
                        name="situational_overview"
                        ariaLabel={strings.flashUpdateFormContextSituationalTitle}
                        value={value.situational_overview}
                        onChange={onValueChange}
                        error={getErrorString(error?.situational_overview)}
                        placeholder={strings.flashUpdateFormContextSituationalDescription}
                    />
                </FieldGroup>
                <FieldGroup
                    heading={strings.flashUpdateFormContextGraphicTitle}
                    description={strings.flashUpdateFormContextGraphicDescription}
                >
                    <MultiFileObjectInput
                        name="graphics_files"
                        url="/api/v2/flash-update-file/multiple/"
                        accept="image/*"
                        value={value.graphics_files}
                        onChange={onValueChange}
                        error={getErrorObject(error?.graphics_files)}
                        fileIdToUrlMap={fileIdToUrlMap}
                        setFileIdToUrlMap={setFileIdToUrlMap}
                    >
                        {strings.flashUpdateUpload}
                    </MultiFileObjectInput>
                </FieldGroup>
                <FieldGroup
                    heading={strings.flashUpdateFormContextMapTitle}
                    description={strings.flashUpdateFormContextMapDescription}
                >
                    <MultiFileObjectInput
                        name="map_files"
                        url="/api/v2/flash-update-file/multiple/"
                        accept="image/*"
                        value={value.map_files}
                        onChange={onValueChange}
                        error={getErrorObject(error?.map_files)}
                        fileIdToUrlMap={fileIdToUrlMap}
                        setFileIdToUrlMap={setFileIdToUrlMap}
                    >
                        {strings.flashUpdateUpload}
                    </MultiFileObjectInput>
                </FieldGroup>
                <FieldGroup
                    heading={strings.flashUpdateFormContextReferenceTitle}
                    description={strings.flashUpdateFormContextReferenceDescription}
                >
                    <RepeatableList
                        addLabel={strings.flashUpdateFormContextReferenceAddButtonLabel}
                        onAdd={handleAddReference}
                        error={getErrorString(error?.references)}
                    >
                        {value.references?.map((reference, index) => (
                            <ReferenceInput
                                key={reference.client_id}
                                index={index}
                                value={reference}
                                error={getErrorObject(referencesError?.[reference.client_id])}
                                onChange={onReferenceChange}
                                onRemove={onReferenceRemove}
                                fileIdToUrlMap={fileIdToUrlMap}
                                setFileIdToUrlMap={setFileIdToUrlMap}
                            />
                        ))}
                    </RepeatableList>
                </FieldGroup>
            </FormSection>
        </TabPage>
    );
}

export default ContextTab;
