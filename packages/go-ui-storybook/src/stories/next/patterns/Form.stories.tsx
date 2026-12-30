import { useState } from 'react';
import {
    Alert,
    Button,
    DateInput,
    FieldGroup,
    FormSection,
    ListView,
    NumberInput,
    Page,
    SelectInput,
    Tab,
    TabList,
    TabPanel,
    Tabs,
    TextArea,
    TextInput,
} from '@ifrc-go/ui/next';
import type {
    Meta,
    StoryObj,
} from '@storybook/react';
import { fn } from '@storybook/test';

import {
    optionKeySelector,
    optionLabelSelector,
    typeOptions,
} from './data';

const meta = {
    title: 'Next/Patterns/Form',
    parameters: {
        layout: 'fullscreen',
        docs: {
            description: {
                component: 'A form page: its steps in the header, one `TabPanel` of `FormSection`s and `FieldGroup`s per step, the form\'s error above them, and Back and Continue at the end (Submit on the last step). Recipe 11 in `packages/ui/src/next/RECIPES.md`; app models: `app/src/views/FlashUpdateForm/` and, for a multi-tab form, `app/src/views/EapFullForm/`. In the app, the error alert is `#components/next/FormErrorAlert`.',
            },
        },
    },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

interface FormValue {
    title?: string;
    type?: string;
    startDate?: string;
    people?: number;
    summary?: string;
    needs?: string;
    budget?: number;
    contactName?: string;
    contactEmail?: string;
}

const steps = ['overview', 'operation', 'contacts'] as const;
type Step = typeof steps[number];

function FormExample(props: { readOnly?: boolean; withError?: boolean }) {
    const { readOnly, withError } = props;
    const [step, setStep] = useState<Step>('overview');
    const [value, setValue] = useState<FormValue>({
        title: 'Nepal Floods 2026',
        type: 'DREF',
        startDate: '2026-08-02',
        people: 75000,
    });
    const setField = <K extends keyof FormValue>(fieldValue: FormValue[K], name: K) => {
        setValue((prev) => ({ ...prev, [name]: fieldValue }));
    };

    const stepIndex = steps.indexOf(step);
    const previousStep = steps[stepIndex - 1];
    const nextStep = steps[stepIndex + 1];

    return (
        <Tabs
            value={step}
            onChange={setStep}
            variant="step"
        >
            <Page
                heading="DREF Application"
                variant="form"
                readOnly={readOnly}
                headerTabs={(
                    <TabList>
                        <Tab
                            name="overview"
                            step={1}
                            errored={withError}
                        >
                            Overview
                        </Tab>
                        <Tab
                            name="operation"
                            step={2}
                        >
                            Operation
                        </Tab>
                        <Tab
                            name="contacts"
                            step={3}
                        >
                            Contacts
                        </Tab>
                    </TabList>
                )}
            >
                {withError && (
                    <Alert
                        name="form-error"
                        status="negative"
                        heading="Please correct all the errors before submission!"
                        withoutCloseButton
                    />
                )}
                <TabPanel name="overview">
                    <FormSection
                        heading="Overview"
                        description="What happened and who responds."
                    >
                        <FieldGroup
                            heading="Operation"
                            layoutOptions={{ numPreferredColumns: 2 }}
                        >
                            <TextInput
                                name="title"
                                label="Title"
                                value={value.title}
                                onChange={setField}
                                required
                            />
                            <SelectInput
                                name="type"
                                label="Type of DREF"
                                options={typeOptions}
                                keySelector={optionKeySelector}
                                labelSelector={optionLabelSelector}
                                value={value.type}
                                onChange={setField}
                            />
                            <DateInput
                                name="startDate"
                                label="Start date"
                                value={value.startDate}
                                onChange={setField}
                            />
                            <NumberInput
                                name="people"
                                label="People targeted"
                                value={value.people}
                                onChange={setField}
                                error={withError ? 'Enter the people targeted' : undefined}
                            />
                        </FieldGroup>
                        <FieldGroup withFullWidth>
                            <TextArea
                                name="summary"
                                label="Summary"
                                value={value.summary}
                                onChange={setField}
                            />
                        </FieldGroup>
                    </FormSection>
                </TabPanel>
                <TabPanel name="operation">
                    <FormSection heading="Operation">
                        <FieldGroup
                            heading="Needs"
                            description="What the people affected need most."
                        >
                            <TextArea
                                name="needs"
                                label="Needs identified"
                                value={value.needs}
                                onChange={setField}
                            />
                        </FieldGroup>
                        <FieldGroup
                            heading="Budget"
                            layoutOptions={{ numPreferredColumns: 2 }}
                        >
                            <NumberInput
                                name="budget"
                                label="Requested amount (CHF)"
                                value={value.budget}
                                onChange={setField}
                            />
                        </FieldGroup>
                    </FormSection>
                </TabPanel>
                <TabPanel name="contacts">
                    <FormSection heading="Contacts">
                        <FieldGroup
                            heading="Focal point"
                            description="Who to contact about the operation."
                            layoutOptions={{ numPreferredColumns: 2 }}
                        >
                            <TextInput
                                name="contactName"
                                label="Name"
                                value={value.contactName}
                                onChange={setField}
                            />
                            <TextInput
                                name="contactEmail"
                                label="Email"
                                type="email"
                                value={value.contactEmail}
                                onChange={setField}
                            />
                        </FieldGroup>
                    </FormSection>
                </TabPanel>
                {/* NOTE: the steps' way through the form; the last one submits */}
                <ListView layoutOptions={{ align: 'center' }}>
                    <Button
                        name={previousStep ?? step}
                        onClick={setStep}
                        disabled={!previousStep}
                    >
                        Back
                    </Button>
                    {nextStep ? (
                        <Button
                            name={nextStep}
                            onClick={setStep}
                        >
                            Continue
                        </Button>
                    ) : (
                        <Button
                            name="submit"
                            variant="primary"
                            onClick={fn()}
                            disabled={readOnly}
                        >
                            Submit
                        </Button>
                    )}
                </ListView>
            </Page>
        </Tabs>
    );
}

/**
 * The steps are header tabs, each with its `TabPanel`; each `FormSection` holds
 * `FieldGroup`s whose heading column lines the inputs up; a full-width group
 * spans the form. Back and Continue walk the steps (click them).
 */
export const Editing: Story = {
    render: () => <FormExample />,
};

/**
 * After a failed submit: the form's error above it, the step with an error
 * marked, and each field's error under the field.
 */
export const WithErrors: Story = {
    render: () => <FormExample withError />,
};

/**
 * Read-only: the `Page` (or a `TabPage`) sets it once, and every input follows.
 */
export const ReadOnly: Story = {
    render: () => <FormExample readOnly />,
};
