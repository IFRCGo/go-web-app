import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Description,
    Heading,
} from '@ifrc-go/ui/next';
import {
    ContainerLayout,
    DropdownLayout,
    TextLayout,
} from '@ifrc-go/ui/next/base';
import { _cs } from '@togglecorp/fujs';

import Link from '#components/next/Link';

import { type PositionedBar } from '../utils';

import i18n from './i18n.json';
import styles from './styles.module.css';

interface Props {
    bar: PositionedBar;
}

function Bar(props: Props) {
    const { bar } = props;

    const strings = useTranslation(i18n);

    return (
        <div
            className={_cs(styles.bar, bar.isEmpty && styles.empty)}
            style={{
                gridColumn: `${bar.startIndex + 1} / ${bar.endIndex + 2}`,
                gridRow: bar.lane + 1,
            }}
        >
            <DropdownLayout
                className={styles.pill}
                label={(
                    <TextLayout
                        textSize="sm"
                        title={bar.label}
                    >
                        {bar.label}
                    </TextLayout>
                )}
                ariaHasPopup="dialog"
                preferredPopupWidth={20}
                withFullWidth
                withEllipsizedContent
                withoutDropdownIcon
                persistent
            >
                <ContainerLayout
                    heading={<Heading variant="group">{bar.label}</Heading>}
                    layout="block"
                    spacing="sm"
                    withPadding
                >
                    <Description textSize="sm">
                        {bar.description}
                    </Description>
                    {bar.isEmpty && (
                        <Description
                            variant="light"
                            textSize="sm"
                        >
                            {strings.barEmptyFolderMessage}
                        </Description>
                    )}
                    {bar.documents?.map((timelineDocument) => (
                        <Link
                            key={timelineDocument.url}
                            href={timelineDocument.url}
                            variant="underline"
                        >
                            {timelineDocument.label}
                        </Link>
                    ))}
                </ContainerLayout>
            </DropdownLayout>
        </div>
    );
}

export default Bar;
