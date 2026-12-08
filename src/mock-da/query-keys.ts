export const docTypeKeys = {
  all: ['doc-types'] as const,
  list: (language: string) => [...docTypeKeys.all, 'list', language] as const,
};

export const templateKeys = {
  all: ['templates'] as const,
  list: (page: number, pageSize: number, docTypeId = '', approved = false, scope = '', sort = '') =>
    ['templates', page, pageSize, docTypeId, approved, scope, sort] as const,
  import: (templateId: string, importId: string) =>
    [...templateKeys.all, templateId, 'imports', importId] as const,
  revision: (templateId: string, revisionId: string) =>
    [...templateKeys.all, templateId, 'revisions', revisionId] as const,
};
