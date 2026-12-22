import {
    ListView,
    Section,
} from '@ifrc-go/ui/next';

import ReadinessIconList from '../ReadinessIconList';

interface Props {
    heading?: React.ReactNode;
    fundingReadiness: number | undefined;
    equipmentReadiness: number | undefined;
    peopleReadiness: number | undefined;
}

function EruReadinessList(props: Props) {
    const {
        heading,
        fundingReadiness,
        equipmentReadiness,
        peopleReadiness,
    } = props;

    return (
        <Section
            heading={heading}
            surface="contrast"
        >
            <ListView
                layout="grid"
                layoutOptions={{
                    numPreferredColumns: 3,
                    minColumnSize: 'xs',
                }}
            >
                <ReadinessIconList
                    fundingReadiness={fundingReadiness}
                    equipmentReadiness={equipmentReadiness}
                    peopleReadiness={peopleReadiness}
                />
            </ListView>
        </Section>
    );
}

export default EruReadinessList;
