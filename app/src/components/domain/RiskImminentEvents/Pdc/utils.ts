import { isTruthyString } from '@togglecorp/fujs';

interface PdcHazardNameParts {
    type?: string;
    magnitude?: string;
    place: string;
    country?: string;
}

// NOTE: PDC names a hazard "Type - Place, Country" ("Earthquake - 6.1 - Place,
// Country" for an earthquake) and has no separate fields for them, so the parts
// are read back from the name; any other name is kept whole
function splitPdcHazardName(
    name: string | null | undefined,
): PdcHazardNameParts | undefined {
    if (!isTruthyString(name)) {
        return undefined;
    }
    const [type, ...rest] = name.split(' - ');
    if (rest.length === 0) {
        return { place: name };
    }
    const magnitude = rest.length > 1 && /^\d+(\.\d+)?$/.test(rest[0] ?? '')
        ? rest.shift()
        : undefined;
    const location = rest.join(' - ');
    const countryIndex = location.lastIndexOf(', ');
    if (countryIndex === -1) {
        return { type, magnitude, place: location };
    }
    return {
        type,
        magnitude,
        place: location.slice(0, countryIndex),
        country: location.slice(countryIndex + 2),
    };
}

export default splitPdcHazardName;
