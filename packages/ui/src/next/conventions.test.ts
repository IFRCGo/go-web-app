import {
    existsSync,
    readdirSync,
    readFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    expect,
    test,
} from 'vitest';

const componentsDir = fileURLToPath(new URL('./components', import.meta.url));

test('exposed components take no offset props; offsets belong to the building blocks', () => {
    const componentsWithOffsets = readdirSync(componentsDir).filter((name) => {
        const file = join(componentsDir, name, 'index.tsx');
        return existsSync(file) && /\w+Offset\??:/.test(readFileSync(file, 'utf8'));
    });
    expect(componentsWithOffsets).toEqual([]);
});
