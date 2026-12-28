import {
    AddLineIcon,
    DeleteBinLineIcon,
    MoreFillIcon,
    QuestionLineIcon,
} from '@ifrc-go/icons';
import {
    Button,
    Dropdown,
    Link,
    ListView,
    Menu,
    MenuItem,
    MoreInfo,
    Pagination,
    Tag,
    Text,
} from '@ifrc-go/ui/next';
import type {
    Meta,
    StoryObj,
} from '@storybook/react';
import { fn } from '@storybook/test';

const meta = {
    title: 'Next/Components/Actions',
    component: Button,
    tags: ['autodocs'],
    parameters: { backgrounds: { default: 'Content' } },
    args: {
        name: 'button',
        onClick: fn(),
        children: 'Save',
    },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    name: 'Button',
};

export const Variants: Story = {
    name: 'Button variants',
    render: () => (
        <ListView layoutOptions={{ wrap: true }}>
            <Button
                name="p"
                variant="primary"
                before={<AddLineIcon />}
                onClick={fn()}
            >
                Primary
            </Button>
            <Button
                name="s"
                onClick={fn()}
            >
                Secondary
            </Button>
            <Button
                name="t"
                variant="tertiary"
                onClick={fn()}
            >
                Tertiary
            </Button>
            <Button
                name="d"
                onConfirm={fn()}
                confirmMessage="The report will be deleted."
            >
                Delete
            </Button>
            <Button
                name="i"
                variant="icon"
                ariaLabel="Remove"
                onClick={fn()}
            >
                <DeleteBinLineIcon />
            </Button>
        </ListView>
    ),
};

export const Links: Story = {
    name: 'Link',
    render: () => (
        <ListView layoutOptions={{ wrap: true }}>
            <Link href="/emergencies/">Internal</Link>
            <Link
                href="/emergencies/"
                variant="underline"
                withLinkIcon
            >
                View All Emergencies
            </Link>
            <Link href="https://ifrc.org">External</Link>
            <Link
                href="https://ifrc.org"
                variant="secondary"
            >
                Open dashboard
            </Link>
            <Link
                href="https://go-wiki.ifrc.org"
                variant="icon"
                ariaLabel="Wiki"
            >
                <QuestionLineIcon />
            </Link>
        </ListView>
    ),
};

export const LinksInText: Story = {
    name: 'Links in text',
    render: () => (
        <Text>
            The early action protocol is reviewed by the
            {' '}
            <Link href="https://ifrc.org">Validation Committee of the Disaster Response Emergency Fund</Link>
            {' '}
            before activation; see the
            {' '}
            <Link
                href="/emergencies/"
                variant="underline"
            >
                list of active emergencies
            </Link>
            {' '}
            for the current state.
        </Text>
    ),
};

export const Tags: Story = {
    name: 'Tag',
    render: () => (
        <ListView layoutOptions={{ wrap: true }}>
            <Tag label="Draft" />
            <Tag
                label="Approved"
                status="positive"
            />
            <Tag
                label="Late"
                status="warning"
                variant="secondary"
            />
            <Tag
                label="Exceeded"
                variant="primary"
            />
        </ListView>
    ),
};

export const MenusAndPopups: Story = {
    name: 'Menus and popups',
    render: () => (
        <ListView layoutOptions={{ wrap: true }}>
            <Menu label="Actions">
                <MenuItem href="/reports/">View report</MenuItem>
                <MenuItem
                    name="export"
                    onClick={fn()}
                >
                    Export
                </MenuItem>
                <MenuItem
                    name="delete"
                    onConfirm={fn()}
                    confirmMessage="Delete the report?"
                >
                    Delete
                </MenuItem>
            </Menu>
            <Menu
                icon={<MoreFillIcon />}
                ariaLabel="More actions"
            >
                <MenuItem
                    name="export"
                    onClick={fn()}
                >
                    Export
                </MenuItem>
            </Menu>
            <Menu
                label="Sort by: Rating"
                variant="tertiary"
            >
                <MenuItem
                    name="component"
                    onClick={fn()}
                    checked={false}
                >
                    Component
                </MenuItem>
                <MenuItem
                    name="rating"
                    onClick={fn()}
                    checked
                >
                    Rating
                </MenuItem>
            </Menu>
            <Dropdown label="Share">Share options go here.</Dropdown>
            <MoreInfo heading="About the data">Figures come from the latest field report.</MoreInfo>
        </ListView>
    ),
};

export const Paging: Story = {
    name: 'Pagination',
    render: () => (
        <Pagination
            activePage={4}
            numItems={200}
            numItemsPerPage={10}
            onActivePageChange={fn()}
        />
    ),
};
