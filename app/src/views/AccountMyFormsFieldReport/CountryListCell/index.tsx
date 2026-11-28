import { Fragment } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { MoreInfo } from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';
import { isNotDefined } from '@togglecorp/fujs';

import Link from '#components/next/Link';

import i18n from './i18n.json';

const MAX_ITEMS = 4;
const MIN_ITEMS = 2;

interface Country {
    id: number;
    name?: string | null;
}

function CountryLinks(props: { countries: Country[] }) {
    const { countries } = props;

    return countries.map((country, index) => (
        <Fragment key={country.id}>
            {index > 0 && ', '}
            <Link
                to="countriesLayout"
                urlParams={{ countryId: country.id }}
                variant="underline"
            >
                {country.name}
            </Link>
        </Fragment>
    ));
}

export interface Props {
    countries: Country[] | null | undefined;
}

// FIXME: the library has no reduced list display (v2 ReducedListDisplay)
function CountryListCell(props: Props) {
    const { countries } = props;

    const strings = useTranslation(i18n);

    if (isNotDefined(countries) || countries.length === 0) {
        return null;
    }

    if (countries.length <= MAX_ITEMS) {
        return <CountryLinks countries={countries} />;
    }

    return (
        <>
            <CountryLinks countries={countries.slice(0, MIN_ITEMS)} />
            {' '}
            <MoreInfo
                label={resolveToString(
                    strings.countryListMoreLabel,
                    { n: countries.length - MIN_ITEMS },
                )}
            >
                <CountryLinks countries={countries} />
            </MoreInfo>
        </>
    );
}

export default CountryListCell;
