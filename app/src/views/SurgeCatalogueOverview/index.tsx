import { useTranslation } from '@ifrc-go/ui/hooks';
import { Section } from '@ifrc-go/ui/next';
import { resolveToComponent } from '@ifrc-go/ui/utils';

import SurgeCatalogueContainer from '#components/next/domain/SurgeCatalogueContainer';
import Link from '#components/next/Link';

import i18n from './i18n.json';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    return (
        <SurgeCatalogueContainer
            heading={strings.catalogueServiceTitle}
        >
            <Section
                heading={strings.rapidResponseAndAssets}
            >
                <div>{strings.rapidResponseAndAssetsDetailsTop}</div>
                <div>{strings.rapidResponseAndAssetsDetailsBottom}</div>
            </Section>
            <Section
                heading={strings.coreCompetencyFramework}
            >
                <div>
                    {resolveToComponent(
                        strings.coreCompetencyFrameworkDetailsTop,
                        {
                            link: (
                                <Link
                                    href="https://ifrcorg.sharepoint.com/:b:/s/IFRCSharing/EZgW1LWU_rpOpbe9pT7NnFQBVL8GL9r0JGjlJmleC4ujuA"
                                    variant="underline"
                                >
                                    {strings.coreCompetencyFrameworkLabel}
                                </Link>
                            ),
                        },
                    )}
                </div>
                <div>
                    {resolveToComponent(
                        strings.coreCompetencyFrameworkDetailsBottom,
                        {
                            link: (
                                <Link
                                    href="https://surgelearning.ifrc.org/resources/minimum-training-required-surge-personnel"
                                    variant="underline"
                                >
                                    {strings.link}
                                </Link>
                            ),
                        },
                    )}
                </div>
            </Section>
        </SurgeCatalogueContainer>
    );
}

Component.displayName = 'SurgeCatalogueOverview';
