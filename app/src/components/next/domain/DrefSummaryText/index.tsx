import {
    Fragment,
    type ReactNode,
} from 'react';
import {
    Description,
    Heading,
    type HeadingProps,
    ListView,
} from '@ifrc-go/ui/next';
import { isNotDefined } from '@togglecorp/fujs';

import Link from '#components/next/Link';

import {
    getMinHeadingLevel,
    type MarkdownInline,
    parseDrefSummaryMarkdown,
    resolveHeadingLevel,
} from './markdown';

function renderInlineNodes(nodes: MarkdownInline[]): ReactNode {
    return nodes.map((node) => {
        if (node.type === 'text') {
            return (
                <Fragment key={node.key}>
                    {node.value}
                </Fragment>
            );
        }
        if (node.type === 'strong') {
            return (
                <strong key={node.key}>
                    {renderInlineNodes(node.children)}
                </strong>
            );
        }
        if (node.type === 'em') {
            return (
                <em key={node.key}>
                    {renderInlineNodes(node.children)}
                </em>
            );
        }
        if (node.type === 'code') {
            return (
                <code key={node.key}>
                    {node.value}
                </code>
            );
        }
        return (
            <Link
                key={node.key}
                href={node.href}
                variant="underline"
                external
            >
                {renderInlineNodes(node.children)}
            </Link>
        );
    });
}

interface Props {
    value?: string | null;
    baseHeadingLevel?: HeadingProps['level'];
}

function DrefSummaryText(props: Props) {
    const {
        value,
        baseHeadingLevel = 3,
    } = props;

    const blocks = parseDrefSummaryMarkdown(value);
    const minHeadingLevel = getMinHeadingLevel(blocks);

    if (blocks.length === 0) {
        return null;
    }

    return (
        <ListView
            layout="block"
            spacing="sm"
        >
            {blocks.map((block) => {
                if (block.type === 'heading') {
                    const resolvedLevel = isNotDefined(minHeadingLevel)
                        ? baseHeadingLevel
                        : resolveHeadingLevel(block.level, minHeadingLevel, baseHeadingLevel);
                    return (
                        <Heading
                            key={block.key}
                            level={resolvedLevel}
                            variant="group"
                        >
                            {renderInlineNodes(block.content)}
                        </Heading>
                    );
                }

                if (block.type === 'unordered-list') {
                    return (
                        <Description key={block.key}>
                            <ul>
                                {block.items.map((item) => (
                                    <li key={item.key}>
                                        {renderInlineNodes(item.content)}
                                    </li>
                                ))}
                            </ul>
                        </Description>
                    );
                }

                if (block.type === 'ordered-list') {
                    return (
                        <Description key={block.key}>
                            <ol start={block.start !== 1 ? block.start : undefined}>
                                {block.items.map((item) => (
                                    <li key={item.key}>
                                        {renderInlineNodes(item.content)}
                                    </li>
                                ))}
                            </ol>
                        </Description>
                    );
                }

                return (
                    <Description key={block.key}>
                        <p>
                            {block.lines.map((line, index) => (
                                <Fragment key={line.key}>
                                    {index > 0 && <br />}
                                    {renderInlineNodes(line.content)}
                                </Fragment>
                            ))}
                        </p>
                    </Description>
                );
            })}
        </ListView>
    );
}

export default DrefSummaryText;
