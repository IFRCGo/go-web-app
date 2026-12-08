## IFRC-GO Icons ![npm (scoped)](https://img.shields.io/npm/v/@ifrc-go/icons)
React icons for [IFRC-GO](https://github.com/IFRCGo/) project.

## Installation
```sh
pnpm add @ifrc-go/icons
#or
npm install @ifrc-go/icons
```

## Usage

Each icon can be imported as a react component.
```js
import { MenuLineIcon } from '@ifrc-go/icons';

function MyComponent() {
  return (
    <div>
      <MenuLineIcon className={{ color: #3b82f6 }} />
    </div>
  )
}
```
Each icon has its `stroke` and `fill` property set to `currentColor`.  The icon style can be set using the `color` CSS property.

## Development

The source SVGs live in `icons/`. Each file becomes a component named after it in PascalCase with an `Icon` suffix (`menu-line.svg` exports `MenuLineIcon`).

Build the package from the repository root:
```sh
pnpm build:icons
```

To optimize new SVGs before adding them, put them in `new/` and run `pnpm optimize` in this directory; the results are written to `icons-optimized/`.

## License

This library is MIT licensed.
