/** Mock of the document repository's folder tree: one level of folders under My Documents. */

export interface Folder {
  id: string;
  name: string;
}

/** A document that already exists in the repository (not created by drafting). */
export interface RepositoryFile {
  id: string;
  name: string;
  /** `null` = My Documents (root). */
  folderId: string | null;
  updatedAt: string;
}

export const FOLDERS: Folder[] = [
  { id: 'contracts', name: 'Contracts' },
  { id: 'hr', name: 'HR & Employment' },
  { id: 'corporate', name: 'Corporate Secretarial' },
];

export const REPOSITORY_FILES: RepositoryFile[] = [
  { id: 'f-1', name: 'Company_Profile_2026.pdf', folderId: null, updatedAt: '2026-09-02' },
  { id: 'f-2', name: 'NIB_Certificate.pdf', folderId: null, updatedAt: '2026-08-14' },
  { id: 'f-3', name: 'MSA_PT_Sinar_Abadi.pdf', folderId: 'contracts', updatedAt: '2026-09-21' },
  { id: 'f-4', name: 'NDA_PT_Nusantara_Data.docx', folderId: 'contracts', updatedAt: '2026-07-30' },
  { id: 'f-5', name: 'Peraturan_Perusahaan_2025.pdf', folderId: 'hr', updatedAt: '2026-01-12' },
  { id: 'f-6', name: 'Akta_Pendirian.pdf', folderId: 'corporate', updatedAt: '2025-11-03' },
];

export const findFolder = (id: string | null | undefined): Folder | undefined =>
  FOLDERS.find((folder) => folder.id === id);
