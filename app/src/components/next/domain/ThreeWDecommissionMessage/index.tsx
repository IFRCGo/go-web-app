import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Description,
    Heading,
    ListView,
    Section,
} from '@ifrc-go/ui/next';

import i18n from './i18n.json';

/** Tells that 3W projects were removed, and why */
function ThreeWDecommissionMessage() {
    const strings = useTranslation(i18n);

    return (
        <Section heading={strings.threeWDecommissionMessageHeading}>
            <Description>
                {strings.threeWDecommissionMessageDescription}
            </Description>
            <ListView
                layout="block"
                spacing="sm"
            >
                <Heading>
                    {strings.threeWDecommissionMessageRationaleHeading}
                </Heading>
                <Description>
                    {strings.threeWDecommissionMessageRationale}
                </Description>
            </ListView>
        </Section>
    );
}

export default ThreeWDecommissionMessage;
