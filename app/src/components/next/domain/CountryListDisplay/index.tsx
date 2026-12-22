import { ReducedListDisplay } from '@ifrc-go/ui/next';

import Link from '#components/next/Link';

interface CountryLike {
    id: number;
    name?: string | null;
}

export interface Props {
    countries: CountryLike[] | null | undefined;
    /** Heading of the popup that lists every country */
    heading?: React.ReactNode;
}

function countryKeySelector(country: CountryLike) {
    return country.id;
}

function countryLabelSelector(country: CountryLike) {
    return (
        <Link
            to="countriesLayout"
            urlParams={{ countryId: country.id }}
            variant="underline"
        >
            {country.name}
        </Link>
    );
}

/** Countries as links, with the rest behind "and N more" */
function CountryListDisplay(props: Props) {
    const {
        countries,
        heading,
    } = props;

    return (
        <ReducedListDisplay
            data={countries}
            keySelector={countryKeySelector}
            labelSelector={countryLabelSelector}
            heading={heading}
        />
    );
}

export default CountryListDisplay;
