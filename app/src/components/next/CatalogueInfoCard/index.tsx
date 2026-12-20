import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    ListView,
} from '@ifrc-go/ui/next';
import { isDefined } from '@togglecorp/fujs';

import Link from '#components/next/Link';
import { type WrappedRoutes } from '#routes';

import i18n from './i18n.json';

export type CatalogueLink = { label: string } & (
    | { to: keyof WrappedRoutes; href?: never }
    | { href: string; to?: never }
);

type CatalogueInfoCardType =
    | 'roleProfiles'
    | 'technicalCompetencyFramework'
    | 'emergencyResponseUnit'
    | 'rapidResponse';

/** A card is either one of the shared ones, which gives its heading, or has its own */
type HeadingProps =
    | { type: CatalogueInfoCardType; heading?: never }
    | { type?: never; heading: React.ReactNode };

type Props = HeadingProps & {
    description?: React.ReactNode;
    links: CatalogueLink[];
};

/** A card for a surge catalogue service or resource, with the links to it */
function CatalogueInfoCard(props: Props) {
    const {
        type,
        heading,
        description,
        links,
    } = props;

    const strings = useTranslation(i18n);

    const headings: Record<CatalogueInfoCardType, string> = {
        roleProfiles: strings.catalogueInfoCardRoleProfiles,
        technicalCompetencyFramework: strings.catalogueInfoCardTechnicalCompetencyFramework,
        emergencyResponseUnit: strings.catalogueInfoCardEmergencyResponseUnit,
        rapidResponse: strings.catalogueInfoCardRapidResponse,
    };

    const defaultDescription = type === 'technicalCompetencyFramework'
        ? strings.catalogueInfoCardTechnicalCompetencyFrameworkDescription
        : undefined;

    return (
        <Card
            heading={isDefined(type) ? headings[type] : heading}
            description={description ?? defaultDescription}
        >
            <ListView
                layout="block"
                spacing="sm"
            >
                {links.map((link) => (isDefined(link.href) ? (
                    <Link
                        key={link.label}
                        href={link.href}
                    >
                        {link.label}
                    </Link>
                ) : (
                    <Link
                        key={link.label}
                        to={link.to}
                        withLinkIcon
                    >
                        {link.label}
                    </Link>
                )))}
            </ListView>
        </Card>
    );
}

export default CatalogueInfoCard;
