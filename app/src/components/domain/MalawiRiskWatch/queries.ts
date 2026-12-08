import { graphql } from '#generated/gql';

// Every map dataset with what it is and how its values read; the files are fetched once shown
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
