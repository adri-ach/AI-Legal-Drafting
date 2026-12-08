import { useDraftingStore } from '../../store';
import type { Draft, SharePermission } from '../../types';

/** What the share dialog needs from a draft, or from a template (`kind: 'template'`). */
export type ShareSubject = Pick<Draft, 'id' | 'name' | 'shares'>;
export type ShareKind = 'draft' | 'template';

/** The store actions that apply to the subject's kind. */
export function shareActions(kind: ShareKind) {
  const store = useDraftingStore.getState();
  return kind === 'template'
    ? {
        share: store.shareTemplate,
        setPermission: (id: string, shareId: string, permission: SharePermission) =>
          store.setTemplateSharePermission(id, shareId, permission),
        remove: store.removeTemplateShare,
        link: (id: string) => `${window.location.origin}/drafts/templates/${id}`,
      }
    : {
        share: store.share,
        setPermission: (id: string, shareId: string, permission: SharePermission) =>
          store.setSharePermission(id, shareId, permission),
        remove: store.removeShare,
        link: (id: string) => `${window.location.origin}/drafts/${id}`,
      };
}
