import {
    Button,
    Card,
    Dialog,
    ExpandableSection,
    FieldGroup,
    FormSection,
    KeyFigureCard,
    Link,
    ListView,
    NavigationTab,
    NavigationTabList,
    Page,
    Section,
    Switch,
    TabPage,
    Text,
    TextInput,
    useDialogState,
} from '@ifrc-go/ui/next';
import type {
    Meta,
    StoryObj,
} from '@storybook/react';
import { fn } from '@storybook/test';

const meta = {
    title: 'Next/Components/Containers',
    component: Section,
    tags: ['autodocs'],
    parameters: { backgrounds: { default: 'Content' } },
    args: {
        heading: 'Operations',
        children: <Text>Section content</Text>,
    },
} satisfies Meta<typeof Section>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    name: 'Section',
};

export const States: Story = {
    name: 'Section states',
    args: {
        heading: 'Field reports',
        empty: true,
        messages: { empty: 'No field reports yet.' },
    },
};

export const Surfaces: Story = {
    name: 'Section surfaces',
    render: () => (
        <ListView layout="block">
            <Section
                heading="Contrast"
                surface="contrast"
            >
                <Text>On the opposite surface</Text>
            </Section>
            <Section
                heading="Dark"
                surface="dark"
            >
                <Text>Text, links and buttons switch to their on-dark colours.</Text>
                <ListView layoutOptions={{ wrap: true }}>
                    <Button
                        name="donate"
                        onClick={fn()}
                    >
                        Donate
                    </Button>
                    <Link
                        href="https://ifrc.org"
                        variant="underline"
                    >
                        Learn more
                    </Link>
                </ListView>
                <Card heading="A card stays white"><Text variant="light">Light text inside</Text></Card>
            </Section>
        </ListView>
    ),
};

export const Cards: Story = {
    name: 'Card and key figure card',
    render: () => (
        <Section
            heading="Key figures"
            layout="grid"
            layoutOptions={{ numPreferredColumns: 3 }}
        >
            <KeyFigureCard
                value={1240000}
                format="compact"
                label="People targeted"
                progress={{ value: 66, heading: 'Funding coverage' }}
            />
            <Card
                heading="Funding"
                footerActions={(
                    <Button
                        name="d"
                        onClick={fn()}
                    >
                        Donate
                    </Button>
                )}
            >
                <Text>Card content</Text>
            </Card>
            <Card
                heading="Reports"
                empty
            />
            {/* NOTE: while loading, a spinner holds the value's place */}
            <KeyFigureCard
                pending
                value={undefined}
                label="Operations included"
            />
        </Section>
    ),
};

export const PageLayout: Story = {
    name: 'Page',
    parameters: { layout: 'fullscreen' },
    render: () => (
        <Page
            overline="Emergency"
            heading="Nepal Floods 2026"
            description="Monsoon floods across the Terai region."
            backLink={{ href: '/emergencies/', label: 'All emergencies' }}
        >
            <Section heading="Overview"><Text>Content</Text></Section>
        </Page>
    ),
};

export const TabPageWithTitle: Story = {
    name: 'Tab page with a title',
    parameters: { layout: 'fullscreen' },
    render: () => (
        <Page
            heading="Surge"
            navigation={(
                <NavigationTabList ariaLabel="Surge sections">
                    <NavigationTab href="/overview/">Surge overview</NavigationTab>
                    <NavigationTab
                        href="/catalogue/"
                        active
                    >
                        Catalogue of surge services
                    </NavigationTab>
                </NavigationTabList>
            )}
        >
            <TabPage
                heading="ERU Basecamp: Large"
                description="Accommodation for up to 60 to 100 persons."
                backLink={{ href: '/surge/catalogue/basecamp/', label: 'Go back' }}
            >
                <Section heading="Capacity"><Text>Content</Text></Section>
                <Section heading="Emergency services"><Text>Content</Text></Section>
            </TabPage>
        </Page>
    ),
};

export const TabPageWithActions: Story = {
    name: 'Tab page with actions',
    parameters: { layout: 'fullscreen' },
    render: () => (
        <Page
            heading="Nepal Floods 2026"
            navigation={(
                <NavigationTabList ariaLabel="Emergency sections">
                    <NavigationTab href="/details/">Details</NavigationTab>
                    <NavigationTab
                        href="/background/"
                        active
                    >
                        Background
                    </NavigationTab>
                    <NavigationTab href="/reports/">Reports</NavigationTab>
                </NavigationTabList>
            )}
        >
            <TabPage actions={<Link href="/previous-events/">Previous events</Link>}>
                <Section heading="Situation"><Text>The tab&apos;s own actions sit under the tab row, at its end.</Text></Section>
            </TabPage>
        </Page>
    ),
};

export const Form: Story = {
    name: 'Form section and field groups',
    parameters: { layout: 'fullscreen' },
    render: () => (
        <Page
            heading="EAP Application"
            variant="form"
        >
            <FormSection
                heading="Overview"
                description="Basic details of the plan."
            >
                <FieldGroup
                    heading="Contacts"
                    description="Who to contact about the plan."
                    required
                    layoutOptions={{ numPreferredColumns: 2 }}
                >
                    <TextInput
                        name="name"
                        label="Name"
                        value=""
                        onChange={fn()}
                    />
                    <TextInput
                        name="email"
                        label="Email"
                        type="email"
                        value=""
                        onChange={fn()}
                    />
                </FieldGroup>
                <FieldGroup layoutOptions={{ numPreferredColumns: 2 }}>
                    <TextInput
                        name="phone"
                        label="Phone"
                        type="tel"
                        value=""
                        onChange={fn()}
                    />
                    <TextInput
                        name="role"
                        label="Role"
                        value=""
                        onChange={fn()}
                    />
                </FieldGroup>
                <FieldGroup withFullWidth>
                    <TextInput
                        name="notes"
                        label="Notes on the contacts"
                        value=""
                        onChange={fn()}
                    />
                </FieldGroup>
            </FormSection>
        </Page>
    ),
};

export const Disclosure: Story = {
    name: 'Expandable section',
    render: () => (
        <Section heading="FAQ">
            <ExpandableSection
                heading="What is a DREF?"
                name="faq"
                initiallyExpanded
            >
                The Disaster Response Emergency Fund.
            </ExpandableSection>
            <ExpandableSection
                heading="Who can apply?"
                name="faq"
            >
                National Societies.
            </ExpandableSection>
        </Section>
    ),
};

export const DisclosureWithActions: Story = {
    name: 'Expandable section with actions',
    render: () => (
        <Section heading="Regions">
            <ExpandableSection
                heading="Asia Pacific"
                description="2 countries selected"
                actions={(
                    <Switch
                        name="asia"
                        ariaLabel="Asia Pacific"
                        value
                        onChange={fn()}
                    />
                )}
            >
                <Text>Countries of the region</Text>
            </ExpandableSection>
        </Section>
    ),
};

function DialogExample() {
    const { isOpen, open, close } = useDialogState();
    return (
        <>
            <Button
                name="open"
                onClick={open}
            >
                Open dialog
            </Button>
            {isOpen && (
                <Dialog
                    heading="Edit field report"
                    onClose={close}
                    footerActions={(
                        <Button
                            name="save"
                            variant="primary"
                            onClick={close}
                        >
                            Save
                        </Button>
                    )}
                >
                    <Text>Dialog content</Text>
                </Dialog>
            )}
        </>
    );
}

export const DialogStory: Story = {
    name: 'Dialog',
    render: () => <DialogExample />,
};
