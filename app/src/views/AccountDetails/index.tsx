import { PencilFillIcon } from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    DataDisplay,
    DataDisplayList,
    Section,
    TabPage,
    useDialogState,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    isNotDefined,
    isTruthyString,
    listToMap,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import useCountry from '#hooks/domain/useCountry';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import useUserMe from '#hooks/domain/useUserMe';
import useFilterState from '#hooks/useFilterState';
import { useRequest } from '#utils/restRequest';

import ChangePasswordModal from './ChangePassword';
import EditAccountInfo from './EditAccountInfo';
import GenerateMontandonTokenModal from './GenerateMontandonTokenModal';
import TokenDetails from './TokenDetails';

import i18n from './i18n.json';

const TOKEN_PAGE_SIZE = 12;

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const editProfileDialog = useDialogState();
    const changePasswordDialog = useDialogState();
    const generateTokenDialog = useDialogState();

    const meResponse = useUserMe();
    const { api_profile_org_types } = useGlobalEnums();
    const orgTypeMap = listToMap(
        api_profile_org_types,
        ({ key }) => key,
    );

    const userCountry = useCountry({ id: meResponse?.profile?.country ?? -1 });

    // FIXME: use helper from utils
    const fullName = [meResponse?.first_name, meResponse?.last_name]
        .filter(isTruthyString)
        .join(' ');

    const tokenListState = useFilterState({
        filter: {},
        pageSize: TOKEN_PAGE_SIZE,
    });
    const {
        limit,
        offset,
    } = tokenListState;

    const {
        pending: montandonTokenPending,
        response: montandonTokenResponse,
        retrigger: refetchMontandonTokenList,
    } = useRequest({
        url: '/api/v2/external-token/',
        query: {
            limit,
            offset,
        },
        preserveResponse: true,
    });

    return (
        <TabPage>
            <Section
                heading={strings.accountInformationHeading}
                actions={(
                    <>
                        <Button
                            name={undefined}
                            onClick={changePasswordDialog.open}
                        >
                            {strings.changePasswordButtonLabel}
                        </Button>
                        <Button
                            name={undefined}
                            before={<PencilFillIcon />}
                            onClick={editProfileDialog.open}
                            disabled={isNotDefined(meResponse)}
                        >
                            {strings.editProfileButtonLabel}
                        </Button>
                    </>
                )}
            >
                <DataDisplayList
                    layout="grid"
                    layoutOptions={{ numPreferredColumns: 3 }}
                >
                    <DataDisplay
                        label={strings.usernameLabel}
                        value={meResponse?.username}
                    />
                    <DataDisplay
                        label={strings.fullNameLabel}
                        value={fullName}
                    />
                    <DataDisplay
                        label={strings.emailLabel}
                        value={meResponse?.email}
                    />
                    <DataDisplay
                        label={strings.phoneNumberLabel}
                        value={meResponse?.profile?.phone_number}
                    />
                    <DataDisplay
                        label={strings.countryLabel}
                        value={userCountry?.name}
                    />
                    <DataDisplay
                        label={strings.cityLabel}
                        value={meResponse?.profile?.city}
                    />
                    <DataDisplay
                        label={strings.organizationLabel}
                        value={meResponse?.profile?.org}
                    />
                    <DataDisplay
                        label={strings.organizationTypeLabel}
                        value={
                            isDefined(meResponse?.profile?.org_type)
                                ? orgTypeMap?.[meResponse?.profile?.org_type]?.value
                                : undefined
                        }
                    />
                    <DataDisplay
                        label={strings.departmentLabel}
                        value={meResponse?.profile?.department}
                    />
                    <DataDisplay
                        label={strings.positionLabel}
                        value={meResponse?.profile?.position}
                    />
                </DataDisplayList>
            </Section>
            <Section
                heading={strings.externalConnectionsTitle}
                description={strings.externalConnectionsDescription}
            >
                <Section
                    heading={strings.externalConnectionMontandonTitle}
                    description={(
                        <>
                            {strings.externalConnectionMontandonDescription}
                            &nbsp;
                            <Link
                                to="montandonLandingPage"
                                variant="underline"
                                withLinkIcon
                            >
                                {strings.viewMoreDetailsLabel}
                            </Link>
                        </>
                    )}
                    actions={(
                        <Button
                            name={undefined}
                            onClick={generateTokenDialog.open}
                        >
                            {strings.generateNewTokenLabel}
                        </Button>
                    )}
                    surface="contrast"
                    list={{
                        state: tokenListState,
                        response: montandonTokenResponse,
                        pending: montandonTokenPending,
                    }}
                    layout="grid"
                    layoutOptions={{ numPreferredColumns: 3 }}
                >
                    {montandonTokenResponse?.results?.map((token) => (
                        <TokenDetails
                            key={token.id}
                            data={token}
                        />
                    ))}
                </Section>
            </Section>
            {editProfileDialog.isOpen && (
                <EditAccountInfo
                    userDetails={meResponse}
                    onClose={editProfileDialog.close}
                />
            )}
            {changePasswordDialog.isOpen && (
                <ChangePasswordModal
                    onClose={changePasswordDialog.close}
                />
            )}
            {generateTokenDialog.isOpen && (
                <GenerateMontandonTokenModal
                    onClose={generateTokenDialog.close}
                    onCreate={refetchMontandonTokenList}
                />
            )}
        </TabPage>
    );
}

Component.displayName = 'AccountInformation';
