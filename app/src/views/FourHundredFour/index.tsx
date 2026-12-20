import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Heading,
    Image,
    ListView,
    Text,
} from '@ifrc-go/ui/next';

import fourHundredFour from '#assets/content/four_hundred_four.svg';
import fourHundredFourBackgroundImage from '#assets/content/four_hundred_four_background.svg';
import Link from '#components/next/Link';
import Page from '#components/next/Page';

import i18n from './i18n.json';
import styles from './styles.module.css';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    return (
        <Page title={strings.uhohPageNotFoundTitle}>
            <img
                className={styles.background}
                src={fourHundredFourBackgroundImage}
                alt={strings.fourHundredFourBackgroundImage}
            />
            <ListView
                layout="block"
                layoutOptions={{ align: 'center' }}
                spacing="xl"
            >
                <Image
                    src={fourHundredFour}
                    alt={strings.fourHundredFour}
                    size="sm"
                    withContainedFit
                    withoutBackground
                />
                <div className={styles.message}>
                    <ListView
                        layout="block"
                        layoutOptions={{ align: 'center' }}
                        spacing="xs"
                    >
                        <Heading
                            level={1}
                            variant="display"
                        >
                            {strings.uhohOops}
                        </Heading>
                        <Text textSize="xl">
                            {strings.uhohPageDescriptionOne}
                        </Text>
                        <Text textSize="xl">
                            {strings.uhohPageDescriptionTwo}
                        </Text>
                    </ListView>
                </div>
                <Link
                    to="home"
                    variant="primary"
                >
                    {strings.uhohBackToHome}
                </Link>
            </ListView>
        </Page>
    );
}

Component.displayName = 'FourHundredFour';
