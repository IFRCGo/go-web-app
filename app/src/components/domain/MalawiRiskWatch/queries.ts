import { graphql } from '#generated/gql';

const MAP_DATASETS_QUERY = graphql(/* GraphQL */ `
    query MapDatasets($limit: Int!) {
        datasets(pagination: { limit: $limit }) {
            results {
                id
                key
                title
                kind
                dataUpdatedAt
                joinColumn
                countLabel
                file {
                    url
                }
                metrics {
                    id
                    column
                    label
                    valueType
                }
                grids {
                    id
                    shape
                    sizeKm
                    file {
                        url
                    }
                }
            }
        }
    }
`);

export default MAP_DATASETS_QUERY;
