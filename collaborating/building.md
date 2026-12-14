### Building

> \[!NOTE]\
> Ensure all the packages have been installed before building the project.
> To build different components of the IFRC GO project, use the following commands.

**IFRC GO Web Application**

```bash
pnpm build
```

**IFRC GO Icons Library**

```bash
pnpm build:icons
```

**IFRC GO UI Library** (also builds the icons library it depends on)

```bash
pnpm build:ui
```

**IFRC GO UI Library Storybook**

```bash
pnpm build-storybook
```
