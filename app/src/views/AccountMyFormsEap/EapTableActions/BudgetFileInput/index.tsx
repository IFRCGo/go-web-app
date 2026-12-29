import {
    useCallback,
    useState,
} from 'react';
import { UploadLineIcon } from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    Description,
    Dialog,
    FileInputButton,
    ListView,
    Text,
    useDialogState,
} from '@ifrc-go/ui/next';
import { isDefined } from '@togglecorp/fujs';

import useAlert from '#hooks/useAlert';
import {
    type GoApiBody,
    useLazyRequest,
} from '#utils/restRequest';

import i18n from './i18n.json';

type UploadBudgetFileBody = GoApiBody<'/api/v2/eap-registration/{id}/upload-validated-budget-file/', 'POST'>;

interface Props {
    eapId: number;
    onBudgetFileUpload?: () => void;
    hasBudgetFile?: boolean;
}

function BudgetFileInput(props: Props) {
    const {
        eapId,
        onBudgetFileUpload,
        hasBudgetFile,
    } = props;

    const strings = useTranslation(i18n);

    const alert = useAlert();

    const [budgetFile, setBudgetFile] = useState<File | undefined>();
    const uploadDialog = useDialogState();

    const handleUploadDialogClose = useCallback(
        () => {
            uploadDialog.close();
            setBudgetFile(undefined);
        },
        [uploadDialog, setBudgetFile],
    );

    const { trigger: triggerUploadBudget } = useLazyRequest({
        method: 'POST',
        url: '/api/v2/eap-registration/{id}/upload-validated-budget-file/',
        pathVariables: {
            id: eapId,
        },
        body: (fields: UploadBudgetFileBody) => fields,
        onSuccess: () => {
            if (onBudgetFileUpload) {
                onBudgetFileUpload();
            }

            alert.show(
                strings.uploadSuccessfulMessage,
                { variant: 'success' },
            );

            handleUploadDialogClose();
        },
        formData: true,
        onFailure: (error) => {
            alert.show(
                strings.uploadFailureMessage,
                {
                    variant: 'danger',
                    description: error.value.messageForNotification,
                },
            );
        },
    });

    // FIXME: fix typings in the server
    const requestBody = {
        validated_budget_file: budgetFile,
    } as unknown as UploadBudgetFileBody;

    return (
        <>
            <Button
                name={undefined}
                onClick={uploadDialog.open}
                before={<UploadLineIcon />}
            >
                {hasBudgetFile ? strings.updateBudgetFileLabel : strings.newBudgetFileUploadLabel}
            </Button>
            {uploadDialog.isOpen && (
                <Dialog
                    heading={strings.newBudgetFileUploadLabel}
                    onClose={handleUploadDialogClose}
                    withoutCloseOnEscape
                    footerActions={(
                        <Button
                            name={requestBody}
                            onClick={triggerUploadBudget}
                            variant="primary"
                        >
                            {strings.confirmButtonLabel}
                        </Button>
                    )}
                >
                    <Description>
                        {strings.uploadFileDescription}
                    </Description>
                    <ListView
                        spacing="sm"
                        layoutOptions={{ wrap: true }}
                    >
                        <FileInputButton
                            name={undefined}
                            onChange={setBudgetFile}
                            before={<UploadLineIcon />}
                        >
                            {strings.fileInputLabel}
                        </FileInputButton>
                        {isDefined(budgetFile) && (
                            <Text>
                                {budgetFile.name}
                            </Text>
                        )}
                    </ListView>
                </Dialog>
            )}
        </>
    );
}

export default BudgetFileInput;
