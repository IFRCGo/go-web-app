import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    type ButtonVariant,
    useDialogState,
} from '@ifrc-go/ui/next';

import DrefDecisionTreeModal from '#components/domain/DrefDecisionTree';

import i18n from './i18n.json';

interface Props {
    /** Opens the wizard on mount, such as when arriving from the Respond menu */
    initiallyOpen?: boolean;
    /** Defaults to primary */
    variant?: ButtonVariant;
}

/** Opens the DREF Decision Tree, which helps pick the DREF application to use */
function DrefDecisionTreeButton(props: Props) {
    const {
        initiallyOpen = false,
        variant = 'primary',
    } = props;

    const strings = useTranslation(i18n);
    const {
        isOpen,
        open,
        close,
    } = useDialogState(initiallyOpen);

    return (
        <>
            <Button
                name="drefDecisionTree"
                variant={variant}
                onClick={open}
            >
                {strings.drefDecisionTreeButtonLabel}
            </Button>
            {isOpen && (
                <DrefDecisionTreeModal onClose={close} />
            )}
        </>
    );
}

export default DrefDecisionTreeButton;
