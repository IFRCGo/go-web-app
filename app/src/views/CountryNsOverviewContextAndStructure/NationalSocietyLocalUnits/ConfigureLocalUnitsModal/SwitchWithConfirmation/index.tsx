import {
    useCallback,
    useEffect,
    useState,
} from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    Dialog,
    Switch,
    Text,
    TextInput,
} from '@ifrc-go/ui/next';
import { resolveToComponent } from '@ifrc-go/ui/utils';
import { isFalsyString } from '@togglecorp/fujs';

import { type CountryOutletContext } from '#utils/outletContext';

import i18n from './i18n.json';

interface Props<NAME> {
    name: NAME;
    value: boolean | null | undefined;
    onChange: (newValue: boolean, name: NAME) => void;
    label: React.ReactNode;
}

function SwitchWithConfirmation<const NAME extends number>(props: Props<NAME>) {
    const {
        name,
        value,
        onChange,
        label,
    } = props;

    const strings = useTranslation(i18n);
    const [confirmationText, setConfirmationText] = useState<string>();
    const [newValue, setNewValue] = useState(value);

    const { countryResponse } = useOutletContext<CountryOutletContext>();
    const confirmDisabled = isFalsyString(countryResponse?.society_name)
        || confirmationText?.trim() !== countryResponse?.society_name;

    useEffect(() => {
        setNewValue(value);
    }, [value]);

    const handleConfirmButtonClick = useCallback(() => {
        onChange(!!newValue, name);
    }, [name, newValue, onChange]);

    const handleCancelButtonClick = useCallback(() => {
        setNewValue(value);
    }, [value]);

    return (
        <>
            <Switch
                name={name}
                label={label}
                value={value}
                withLabelFirst
                onChange={setNewValue}
            />
            {newValue !== value && (
                <Dialog
                    onClose={handleCancelButtonClick}
                    withoutCloseOnEscape
                    heading={strings.confirmationModalHeading}
                    description={strings.confirmationModalDescription}
                    size="sm"
                    footerActions={(
                        <>
                            <Button
                                name={undefined}
                                onClick={handleCancelButtonClick}
                            >
                                {strings.cancelButtonLabel}
                            </Button>
                            <Button
                                name={undefined}
                                onClick={handleConfirmButtonClick}
                                variant="primary"
                                disabled={confirmDisabled}
                            >
                                {strings.confirmButtonLabel}
                            </Button>
                        </>
                    )}
                >
                    <TextInput
                        name={undefined}
                        ariaLabel={strings.societyNameTextLabel}
                        value={confirmationText}
                        onChange={setConfirmationText}
                        placeholder={strings.societyNameTextLabel}
                    />
                    <Text>
                        {newValue
                            ? resolveToComponent(
                                strings.confirmationModalMakeExternallyManagedDescription,
                                { localUnitType: label },
                            ) : resolveToComponent(
                                strings.confirmationModalRemoveExternallyManagedDescription,
                                { localUnitType: label },
                            )}
                    </Text>
                </Dialog>
            )}
        </>
    );
}

export default SwitchWithConfirmation;
