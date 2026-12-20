import { ContainerLayout } from '@ifrc-go/ui/next/base';

interface Props {
    /** An instruction above the form */
    description?: React.ReactNode;
    /** Keeps the form under a spinner while it submits */
    pending?: boolean;
    children: React.ReactNode;
}

/**
 * The narrow, centred column of the short account forms: login,
 * registration, account recovery and the validation email
 */
function AccountFormContainer(props: Props) {
    const {
        description,
        pending,
        children,
    } = props;

    // FIXME: the exposed library has no narrow centred content width, so this
    // is built from ContainerLayout
    return (
        <ContainerLayout
            description={description}
            pending={pending}
            overlayPending
            layout="block"
            spacing="xl"
            withCenteredContent
        >
            {children}
        </ContainerLayout>
    );
}

export default AccountFormContainer;
