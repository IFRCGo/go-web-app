import { Fragment } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    PrintDataDisplay,
    PrintGrid,
} from '@ifrc-go/ui/next/print';
import {
    isNotDefined,
    listToMap,
} from '@togglecorp/fujs';

import PrintTextDiff from '#components/next/PrintTextDiff';
import { type components } from '#generated/types';

import i18n from './i18n.json';

type SourceInformation = components<'read'>['schemas']['EAPSourceInformation'];

interface Props {
    sources: SourceInformation[] | null | undefined;
    prevSources: SourceInformation[] | null | undefined;
    withDiffView: boolean;
}

/** The sources of a part of the EAP: one row per source, its name beside its link */
function SourceInformationOutput(props: Props) {
    const {
        sources,
        prevSources,
        withDiffView,
    } = props;

    const strings = useTranslation(i18n);

    if (isNotDefined(sources) || sources.length === 0) {
        return null;
    }

    const prevSourceMapping = listToMap(prevSources ?? [], (source) => source.id!);

    return (
        <PrintGrid
            columns={2}
            spacing="2xs"
            gap={{ block: 'xs', inline: '2xs' }}
            withSpacingOpticalCorrection
        >
            {sources.map((source) => {
                const prevSource = prevSourceMapping[source.previous_id];

                return (
                    <Fragment key={source.id}>
                        <PrintDataDisplay
                            label={strings.nameLabel}
                            value={(
                                <PrintTextDiff
                                    value={source.source_name}
                                    prevValue={prevSource?.source_name}
                                    withDiffView={withDiffView}
                                />
                            )}
                            variant="strong-label"
                        />
                        <PrintDataDisplay
                            label={strings.linkLabel}
                            value={(
                                <PrintTextDiff
                                    value={source.source_link}
                                    prevValue={prevSource?.source_link}
                                    withDiffView={withDiffView}
                                />
                            )}
                            variant="strong-label"
                        />
                    </Fragment>
                );
            })}
        </PrintGrid>
    );
}

export default SourceInformationOutput;
