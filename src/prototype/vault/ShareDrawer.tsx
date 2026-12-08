import { useState } from 'react';
import { Search } from 'lucide-react';
import { Button, DialogShell, DrawerShell } from '@business-control-ui/ui';
import { PARTNERS, type Partner } from '@/features/drafting/fixtures/partners';
import { useVaultStore } from './vault-store';

/** Share with business partners: pick a recipient, see who has access, revoke it. */
export function ShareDrawer({ itemId, onClose }: { itemId: string; onClose: () => void }) {
  const item = useVaultStore((s) => s.items.find((i) => i.id === itemId));
  const share = useVaultStore((s) => s.share);
  const revoke = useVaultStore((s) => s.revoke);
  const notify = useVaultStore((s) => s.notify);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [revoking, setRevoking] = useState<Partner | null>(null);

  if (!item) return null;

  const recipients = PARTNERS.filter((p) => item.shared_with.includes(p.id));
  const options = PARTNERS.filter(
    (p) =>
      !item.shared_with.includes(p.id) && p.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      <DrawerShell
        open
        onOpenChange={(open) => !open && onClose()}
        title={`Share "${item.name}"`}
        maxWidthClass="max-w-[max(50%,420px)]"
        // Above the full-screen preview, which can open this drawer.
        zClassName="z-[70]"
        footer={
          <>
            <Button type="button" variant="outline-secondary" size="md" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              disabled={!selected}
              onClick={() => {
                if (!selected) return;
                share(item.id, selected);
                setSelected(null);
                setSearch('');
                notify('Document shared successfully');
              }}
            >
              Share
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-6">
          <p className="text-sm text-neutral-600">
            Select a recipient and assign access to this document.
          </p>
          <section className="flex flex-col gap-2">
            <h3 className="text-sm font-medium">Select recipient</h3>
            <label className="flex h-10 items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3">
              <Search className="size-4 text-neutral-500" aria-hidden />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name"
                aria-label="Search partners"
                className="min-w-0 flex-1 text-sm outline-none"
              />
            </label>
            <ul className="max-h-52 divide-y divide-neutral-100 overflow-y-auto rounded-lg border border-neutral-200 bg-white">
              {options.map((partner) => (
                <li key={partner.id}>
                  <button
                    type="button"
                    aria-pressed={selected === partner.id}
                    onClick={() => setSelected(partner.id)}
                    className={`w-full cursor-pointer px-4 py-2.5 text-left text-sm ${
                      selected === partner.id ? 'bg-brand-50 font-medium' : 'hover:bg-neutral-50'
                    }`}
                  >
                    {partner.name}
                  </button>
                </li>
              ))}
              {options.length === 0 && (
                <li className="px-4 py-6 text-center text-sm text-neutral-500">
                  No partners found
                </li>
              )}
            </ul>
          </section>
          <section className="flex flex-col gap-2">
            <h3 className="text-sm font-medium">Share with</h3>
            {recipients.length === 0 ? (
              <p className="rounded-lg border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500">
                Recipient will appear here
              </p>
            ) : (
              <ul className="divide-y divide-neutral-100 rounded-lg border border-neutral-200 bg-white">
                {recipients.map((partner) => (
                  <li key={partner.id} className="flex items-center gap-3 px-4 py-2.5">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{partner.name}</span>
                      <span className="block text-xs text-neutral-500">Can view</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setRevoking(partner)}
                      className="text-link cursor-pointer text-sm font-medium hover:underline"
                    >
                      Revoke
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </DrawerShell>
      {revoking && (
        <DialogShell
          open
          onOpenChange={(open) => !open && setRevoking(null)}
          title="Revoke Access"
          maxWidth="480px"
          zClassName="z-[80]"
          footerClassName="justify-end gap-2"
          footer={
            <>
              <Button
                type="button"
                variant="outline-secondary"
                size="md"
                onClick={() => setRevoking(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => {
                  revoke(item.id, revoking.id);
                  setRevoking(null);
                  notify('Access revoked successfully');
                }}
              >
                Revoke
              </Button>
            </>
          }
        >
          <p className="px-6 py-5 text-sm text-neutral-700">
            Are you sure you want to revoke access for {revoking.name}? They will no longer be able
            to view this document.
          </p>
        </DialogShell>
      )}
    </>
  );
}
