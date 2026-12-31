import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import specs from '#utils/specs.module.css';

import BooleanInput from '../BooleanInput';
import Checkbox from '../Checkbox';
import Checklist from '../Checklist';
import SegmentInput from '../SegmentInput';
import Switch from '../Switch';
import RadioInput from '.';

import checklistStyles from '../Checklist/styles.module.css';
import segmentStyles from '../SegmentInput/styles.module.css';
import switchStyles from '../Switch/styles.module.css';
import radioStyles from './styles.module.css';

interface Option {
    key: string;
    label: string;
}

const options: Option[] = [
    { key: 'a', label: 'Alpha' },
    { key: 'b', label: 'Beta' },
];

function keySelector(option: Option) {
    return option.key;
}

function labelSelector(option: Option) {
    return option.label;
}

function noop() {}

function setValue(value: string, name: string) {
    return [value, name];
}

/* eslint-disable react/jsx-props-no-spreading */
function forbiddenCombinations() {
    const common = {
        name: 'n',
        label: 'L',
        options,
        keySelector,
        labelSelector,
    } as const;
    return (
        <>
            <RadioInput
                {...common}
                value="a"
                onChange={setValue}
            />
            <RadioInput
                {...common}
                value="a"
                withDeselect
                onChange={noop}
                layout="grid"
                layoutOptions={{ numPreferredColumns: 2 }}
            />
            {/* @ts-expect-error with deselection the handler must accept undefined */}
            <RadioInput
                {...common}
                value="a"
                withDeselect
                onChange={setValue}
            />
            <RadioInput
                {...common}
                value="a"
                onChange={noop}
                // @ts-expect-error column options only apply to the grid layout
                layoutOptions={{ numPreferredColumns: 2 }}
            />
            <RadioInput
                {...common}
                value="a"
                onChange={noop}
                // @ts-expect-error custom renderers belong to app wrappers built from /base
                renderer={() => null}
            />
            <Checklist
                {...common}
                // @ts-expect-error a checklist holds an array of keys
                value="a"
                onChange={noop}
            />
            <Checkbox
                name="c"
                label="Agree"
                value
                onChange={noop}
                // @ts-expect-error a single checkbox has no option look
                variant="inline"
            />
            <BooleanInput
                name="b"
                label="Ok?"
                value
                onChange={noop}
                // @ts-expect-error withAsterisk is now part of required
                withAsterisk
            />
        </>
    );
}

/* eslint-enable react/jsx-props-no-spreading */

test('the forbidden combinations are compile errors', () => {
    expect(forbiddenCombinations).toBeTypeOf('function');
});

test('a radio group is named by its label and shares one native name', () => {
    const html = renderToStaticMarkup(
        <RadioInput
            name="n"
            label="Pick one"
            options={options}
            keySelector={keySelector}
            labelSelector={labelSelector}
            value="b"
            onChange={noop}
        />,
    );
    expect(html).toContain('role="radiogroup"');
    const labelId = html.match(/aria-labelledby="([^"]+)"/)?.[1];
    expect(html).toContain(`id="${labelId}"`);
    const names = [...html.matchAll(/type="radio" name="([^"]+)"/g)].map((match) => match[1]);
    expect(names).toHaveLength(2);
    expect(new Set(names).size).toBe(1);
    expect(html.match(/<input[^>]*value="b"[^>]*>/)?.[0]).toContain('checked=""');
});

test('a read-only checkbox stays focusable and says it is read-only', () => {
    const html = renderToStaticMarkup(
        <Checkbox
            name="c"
            label="Agree"
            value
            readOnly
            onChange={noop}
        />,
    );
    expect(html).toContain('aria-readonly="true"');
    expect(html).not.toContain('disabled=""');
});

test('a label mixing text and a link stays one element, so it flows as one line', () => {
    const label = (
        <>
            I agree with the
            {' '}
            <a href="/principles/">principles</a>
        </>
    );
    const labelInOneSpan = /<span>I agree with the <a href="\/principles\/">principles<\/a><\/span>/;
    expect(renderToStaticMarkup(
        <Checkbox
            name="c"
            label={label}
            value
            onChange={noop}
        />,
    ))
        .toMatch(labelInOneSpan);
    expect(renderToStaticMarkup(
        <Switch
            name="s"
            label={label}
            value
            onChange={noop}
        />,
    ))
        .toMatch(labelInOneSpan);
    expect(renderToStaticMarkup(
        <RadioInput
            name="r"
            label="Consent"
            options={[{ key: 'a', label }]}
            keySelector={(option) => option.key}
            labelSelector={(option) => option.label}
            value="a"
            onChange={noop}
        />,
    )).toMatch(labelInOneSpan);
});

test('a switch is announced as a switch', () => {
    expect(renderToStaticMarkup(
        <Switch
            name="s"
            label="Notify"
            value
            onChange={noop}
        />,
    ))
        .toContain('role="switch"');
});

test('a checklist is a labelled group of checkboxes', () => {
    const html = renderToStaticMarkup(
        <Checklist
            name="n"
            label="Pick some"
            options={options}
            keySelector={keySelector}
            labelSelector={labelSelector}
            value={['a']}
            onChange={noop}
        />,
    );
    expect(html).toContain('role="group"');
    expect(html.match(/type="checkbox"/g)).toHaveLength(2);
    expect(html.match(/checked=""/g)).toHaveLength(1);
});

test('a tile checklist keeps its checkboxes and marks the chosen tiles', () => {
    const html = renderToStaticMarkup(
        <Checklist
            name="n"
            label="Pick some"
            options={options}
            keySelector={keySelector}
            labelSelector={labelSelector}
            value={['a']}
            onChange={noop}
            variant="tile"
        />,
    );
    expect(html.match(/type="checkbox"/g)).toHaveLength(2);
    expect(html.match(new RegExp(checklistStyles.tile, 'g'))).toHaveLength(2);
    expect(html.match(new RegExp(checklistStyles.chosenTile, 'g'))).toHaveLength(1);
    expect(html).not.toContain('<svg');
});

test('yes and no come from the library strings', () => {
    const html = renderToStaticMarkup(
        <BooleanInput
            name="b"
            label="Ok?"
            value={false}
            onChange={noop}
        />,
    );
    expect(html).toContain('Yes');
    expect(html).toContain('No');
});

test('the segment label sits outside the track', () => {
    const html = renderToStaticMarkup(
        <SegmentInput
            name="v"
            label="View"
            options={options}
            keySelector={keySelector}
            labelSelector={labelSelector}
            value="a"
            onChange={noop}
        />,
    );
    const trackStart = html.indexOf(segmentStyles.track);
    expect(html.indexOf('View')).toBeLessThan(trackStart);
});

test('a switch stands on a contrast background only when asked', () => {
    const withSurface = renderToStaticMarkup(
        <Switch
            name="s"
            label="Storm track"
            value
            onChange={noop}
            surface="contrast"
        />,
    );
    expect(withSurface).toContain(switchStyles.withSurface);
    const plain = renderToStaticMarkup(
        <Switch
            name="s"
            label="Storm track"
            value
            onChange={noop}
        />,
    );
    expect(plain).not.toContain(switchStyles.withSurface);
});

test('a radio group can lead with its labels and fade the options not chosen', () => {
    const kpis = [{ key: 'a', label: '80' }, { key: 'b', label: '16' }];
    const html = renderToStaticMarkup(
        <RadioInput
            name="kpi"
            ariaLabel="KPIs"
            options={kpis}
            keySelector={(option) => option.key}
            labelSelector={(option) => option.label}
            value="a"
            onChange={noop}
            withLabelFirst
            withEmphasizedSelection
        />,
    );
    expect(html).toContain(radioStyles.withLabelFirst);
    expect(html).toContain(radioStyles.withEmphasizedSelection);
});

test('a radio group can show its options as cards and make single options unavailable', () => {
    const kpis = [{ key: 'a', label: '80', empty: false }, { key: 'b', label: '0', empty: true }];
    const html = renderToStaticMarkup(
        <RadioInput
            name="kpi"
            ariaLabel="KPIs"
            options={kpis}
            keySelector={(option) => option.key}
            labelSelector={(option) => option.label}
            descriptionSelector={() => 'Share of NS engaged'}
            disabledSelector={(option) => option.empty}
            value="a"
            onChange={noop}
            variant="card"
        />,
    );
    expect(html).toContain(radioStyles.card);
    expect(html).toContain(radioStyles.selected);
    expect(html.match(/disabled=""/g)).toHaveLength(1);
});

test('a radio group can show its options as chips, without the radio', () => {
    const items = [{ key: 'a', label: 'Africa' }, { key: 'b', label: 'Europe' }];
    const html = renderToStaticMarkup(
        <RadioInput
            name="region"
            ariaLabel="Regions"
            options={items}
            keySelector={(option) => option.key}
            labelSelector={(option) => option.label}
            value="a"
            onChange={noop}
            variant="chip"
        />,
    );
    expect(html.match(new RegExp(radioStyles.chip, 'g'))).toHaveLength(2);
    expect(html).toContain(specs.spacingRowGapPlain);
    expect(html.match(new RegExp(radioStyles.selected, 'g'))).toHaveLength(1);
    expect(html).not.toContain(radioStyles.icon);
    expect(html.match(/type="radio"/g)).toHaveLength(2);
});

test('a radio group can show its options as text, the chosen one in the accent colour', () => {
    const html = renderToStaticMarkup(
        <RadioInput
            name="sort"
            ariaLabel="Sort by"
            options={[{ key: 'a', label: 'Component' }, { key: 'b', label: 'Rating' }]}
            keySelector={(option) => option.key}
            labelSelector={(option) => option.label}
            value="b"
            onChange={noop}
            variant="text"
        />,
    );
    expect(html.match(new RegExp(radioStyles.text, 'g'))).toHaveLength(2);
    expect(html).not.toContain(radioStyles.icon);
    // NOTE: text keeps the correction for its hidden line space, unlike cards and chips
    const optionList = html.match(/class="([^"]*)"><label/)?.[1];
    expect(optionList).toContain(specs.spacingRowGap);
    expect(optionList).not.toContain(specs.spacingRowGapPlain);
});
