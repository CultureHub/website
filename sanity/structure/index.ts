import type {StructureResolver} from 'sanity/structure'

const SINGLETONS = ['artAndTechnologyPage', 'communityPage', 'readPage', 'watchPage']

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Art & Technology Page')
        .child(S.document().schemaType('artAndTechnologyPage').documentId('artAndTechnologyPage')),
      S.listItem()
        .title('Community Page')
        .child(S.document().schemaType('communityPage').documentId('communityPage')),
      S.listItem()
        .title('Read Page')
        .child(S.document().schemaType('readPage').documentId('readPage')),
      S.listItem().title('Festivals').child(S.documentTypeList('festival').title('Festivals')),
      S.listItem()
        .title('Watch Page')
        .child(S.document().schemaType('watchPage').documentId('watchPage')),
      S.divider(),
      ...S.documentTypeListItems().filter(
        (listItem) => !SINGLETONS.includes(listItem.getId() as string),
      ),
    ])
