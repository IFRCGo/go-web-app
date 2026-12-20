import { useTranslation } from '@ifrc-go/ui/hooks';
import { DataDisplay } from '@ifrc-go/ui/next';

import i18n from './i18n.json';

type SurgeCatalogueDetailType =
    | 'total'
    | 'composition'
    | 'weight'
    | 'volume'
    | 'cost'
    | 'nationalSocieties';

interface Props {
    /** Which of the shared details this is; it gives the label */
    type: SurgeCatalogueDetailType;
    value: React.ReactNode;
}

/** A detail that many surge catalogue items have, such as their weight or cost */
function SurgeCatalogueDetail(props: Props) {
    const {
        type,
        value,
    } = props;

    const strings = useTranslation(i18n);

    const labels: Record<SurgeCatalogueDetailType, string> = {
        total: strings.surgeCatalogueDetailTotal,
        composition: strings.surgeCatalogueDetailComposition,
        weight: strings.surgeCatalogueDetailWeight,
        volume: strings.surgeCatalogueDetailVolume,
        cost: strings.surgeCatalogueDetailCost,
        nationalSocieties: strings.surgeCatalogueDetailNationalSocieties,
    };

    return (
        <DataDisplay
            label={labels[type]}
            value={value}
        />
    );
}

export default SurgeCatalogueDetail;
