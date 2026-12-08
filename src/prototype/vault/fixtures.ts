import { FOLDERS, REPOSITORY_FILES } from '@/features/drafting/fixtures/folders';
import type { VaultItem } from './vault-store';

const OWNER = 'rina@example.com';
const COLLEAGUE = 'budi@example.com';

type Extra = Partial<VaultItem> & { name: string; updated: string };

/** Enough root files for a second page, with every status and one read-only partner file. */
const EXTRAS: Extra[] = [
  { name: 'Vendor_Agreement_2026.pdf', updated: '2026-12-04T09:12', sign_status: 'SIGNED' },
  { name: 'Lease_Agreement_Kuningan.pdf', updated: '2026-12-02T16:40', stamp_status: 'STAMPED' },
  {
    name: 'Service_Agreement_Oracle.pdf',
    updated: '2026-11-28T11:05',
    sign_status: 'IN_PROGRESS_SIGNING',
  },
  { name: 'Board_Resolution_Q4.docx', updated: '2026-11-21T14:30' },
  { name: 'Payment_Schedule_2027.xlsx', updated: '2026-11-17T08:55' },
  {
    name: 'Partner_Onboarding_Pack.pdf',
    updated: '2026-11-11T10:20',
    is_shared: true,
    created_by: 'ajeng@oracle.example.com',
  },
  { name: 'Office_Floor_Plan.png', updated: '2026-10-30T13:00', created_by: COLLEAGUE },
  { name: 'Power_of_Attorney.pdf', updated: '2026-10-14T15:45', stamp_status: 'IN_PROGRESS' },
  { name: 'Tax_Registration_SKT.pdf', updated: '2026-09-29T09:00' },
  { name: 'Insurance_Policy_2026.pdf', updated: '2026-09-08T17:10', created_by: COLLEAGUE },
];

function item(id: string, fields: Extra & Pick<VaultItem, 'parent_id' | 'is_folder'>): VaultItem {
  const { updated, ...rest } = fields;
  const at = new Date(updated).toISOString();
  const by = fields.created_by ?? OWNER;
  return {
    id,
    file_size: fields.is_folder ? 0 : 120_000 + fields.name.length * 9_700,
    version_count: 1,
    shared_with: [],
    created_by: by,
    created_at: at,
    updated_by: by,
    updated_at: at,
    ...rest,
  };
}

/** The same folders and files the drafting flow lists, plus the extras above. */
export function seedItems(): VaultItem[] {
  return [
    ...FOLDERS.map((folder) =>
      item(folder.id, {
        name: folder.name,
        parent_id: null,
        is_folder: true,
        updated: '2026-08-01T09:00',
      }),
    ),
    item('contracts-2025', {
      name: 'Archive 2025',
      parent_id: 'contracts',
      is_folder: true,
      updated: '2026-01-05T09:00',
    }),
    ...REPOSITORY_FILES.map((file) =>
      item(file.id, {
        name: file.name,
        parent_id: file.folderId,
        is_folder: false,
        updated: `${file.updatedAt}T10:00`,
        ...(file.id === 'f-3' ? { shared_with: ['oracle'] } : {}),
      }),
    ),
    ...EXTRAS.map((extra, index) =>
      item(`x-${index}`, { ...extra, parent_id: null, is_folder: false }),
    ),
  ];
}
