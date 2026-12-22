import { useCallback } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    ListView,
} from '@ifrc-go/ui/next';

import AccountFormContainer from '#components/next/domain/AccountFormContainer';
import RecoverAccountForm from '#components/next/domain/RecoverAccountForm';
import useRecoverAccountForm from '#components/next/domain/RecoverAccountForm/useRecoverAccountForm';
import Page from '#components/next/Page';
import useRouting from '#hooks/useRouting';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const { navigate } = useRouting();

    const handleRecoverAccountSuccess = useCallback(
        () => {
            navigate('login');
        },
        [navigate],
    );

    const {
        value,
        error,
        setFieldValue,
        pending,
        handleFormSubmit,
    } = useRecoverAccountForm({ onSuccess: handleRecoverAccountSuccess });

    return (
        <Page
            title={strings.pageTitle}
            heading={strings.pageHeading}
            disabled={pending}
        >
            <form onSubmit={handleFormSubmit}>
                <AccountFormContainer description={strings.pageDescription}>
                    <RecoverAccountForm
                        value={value}
                        error={error}
                        setFieldValue={setFieldValue}
                    />
                    <ListView layoutOptions={{ align: 'center' }}>
                        <Button
                            name={undefined}
                            type="submit"
                        >
                            {strings.submitButtonLabel}
                        </Button>
                    </ListView>
                </AccountFormContainer>
            </form>
        </Page>
    );
}

Component.displayName = 'RecoverAccount';
