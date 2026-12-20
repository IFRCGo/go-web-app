import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    Description,
    Heading,
    Iframe,
    ListView,
} from '@ifrc-go/ui/next';

import i18n from './i18n.json';

function VideoList() {
    const strings = useTranslation(i18n);

    const videoLinks: {
        id: number;
        embedId: string;
        heading: string;
        description: string;
    }[] = [
        {
            id: 1,
            embedId: 'https://www.youtube.com/embed/BEWxqYfrQek',
            heading: strings.videoCarouselHeadingMontandon,
            description: strings.videoCarouselSubHeadingMontandon,
        },
        {
            id: 2,
            embedId: 'https://www.youtube.com/embed/Oyy_JboK9uY',
            heading: strings.videoCarouselHeadingHealth,
            description: strings.videoCarouselSubHeadingHealth,
        },
        {
            id: 3,
            embedId: 'https://www.youtube.com/embed/7PvsxM_nzBo',
            heading: strings.videoCarouselHeading3wDataCollection,
            description: strings.videoCarouselSubHeading3wDataCollection,
        },
    ];

    return (
        <ListView
            layout="grid"
            layoutOptions={{
                carousel: true,
                numPreferredColumns: 3,
                minColumnSize: 'md',
            }}
        >
            {videoLinks.map(
                (videoLink) => (
                    <Card key={videoLink.id}>
                        <Iframe
                            title={videoLink.heading}
                            src={videoLink.embedId}
                            allowFullScreen
                        />
                        <Heading>
                            {videoLink.heading}
                        </Heading>
                        <Description>
                            {videoLink.description}
                        </Description>
                    </Card>
                ),
            )}
        </ListView>
    );
}

export default VideoList;
