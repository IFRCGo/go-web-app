import { useOutletContext } from 'react-router-dom';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    ListView,
    Section,
    SourceDisplay,
    Text,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    isTruthyString,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import { type CountryOutletContext } from '#utils/outletContext';

import i18n from './i18n.json';

function NationalSocietyDirectory() {
    const strings = useTranslation(i18n);

    const { countryResponse } = useOutletContext<CountryOutletContext>();
    const directoryList = countryResponse?.directory ?? [];

    const showSource = directoryList.length > 0
        && isDefined(countryResponse?.society_name)
        && isDefined(countryResponse.url_ifrc);

    return (
        <Section
            heading={strings.countryNSDirectoryTitle}
            footerActions={showSource ? (
                <SourceDisplay>
                    <Link
                        href={countryResponse?.url_ifrc}
                        external
                        variant="underline"
                    >
                        {countryResponse?.society_name}
                    </Link>
                </SourceDisplay>
            ) : undefined}
            empty={directoryList.length === 0}
        >
            <Card withScrollableContent>
                <ListView
                    layout="block"
                    spacing="xs"
                >
                    {directoryList.map((directory) => (
                        <Text key={directory.id}>
                            <Text variant="strong">
                                {[directory.first_name, directory.last_name].filter(isTruthyString).join(' ')}
                            </Text>
                            {isTruthyString(directory.position) && (
                                <>
                                    {' - '}
                                    {directory.position}
                                </>
                            )}
                        </Text>
                    ))}
                </ListView>
            </Card>
        </Section>
    );
}

export default NationalSocietyDirectory;
