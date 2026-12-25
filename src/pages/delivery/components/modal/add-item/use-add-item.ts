import { zodResolver } from '@hookform/resolvers/zod';
import { keepPreviousData } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

import { toast } from '@/components/snackbar';
import { useTranslate } from '@/locales';

import { useTable } from '@/components/table';
import { useAssignPiecesToVault } from '@/domains/delivery/hooks/useAssignPiecesToVault';
import { useSearchPhysicalPieces } from '@/domains/delivery/hooks/useSearchPhysicalPieces';
import { useVaultsList } from '@/domains/delivery/hooks/useVaultsList';
import type { MappedPhysicalPiece } from '@/domains/delivery/mappers/search-physical-pieces.mapper';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { defaultValues, type FormValues, getFormSchema } from './schema';

// ─────────────────────────────────────────────────────────────────────────────
// State for the "افزودن قطعه جدید" modal: the INITIATE piece list (pieces that
// exist but are not in a vault yet), the checkbox selection, and the vault to
// move them into. Submitting assigns every selected serial in one call.
//
// API errors are not toasted here — the axios response interceptor is the
// single source of those; the catch below only keeps a failed call from
// closing the modal.
// ─────────────────────────────────────────────────────────────────────────────

export function useAddItem({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');

  // Selection is keyed by serial (what assign-vault takes) and keeps the whole
  const [selected, setSelected] = useState<Map<string, MappedPhysicalPiece>>(new Map());
  const [search, setSearch] = useState('');
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isScanOpen, setIsScanOpen] = useState(false);

  const term = useDebouncedValue(search.trim());

  // A strike run can mint far more than one page of pieces, so the list is paged
  // like any other. The selection is a Map keyed by serial, so it survives paging
  // and searching — only what is on screen is affected by select-all.
  const table = useTable({ defaultRowsPerPage: 10 });
  const { page, setPage, rowsPerPage } = table;

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues,
    mode: 'onChange',
  });

  // Reset everything each time the modal opens.
  useEffect(() => {
    if (!open) return;
    methods.reset(defaultValues);
    setSelected(new Map());
    setSearch('');
    setIsScanOpen(false);
    setPage(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // A narrowed search can leave the current page past the end of the results.
  useEffect(() => {
    setPage(0);
  }, [term, setPage]);

  // ── Data ───────────────────────────────────────────────────────────────────
  // Only INITIATE pieces can be vaulted — anything already IN_STOCK belongs to a
  // vault, and the later statuses are reserved/in transit/handed over.
  const { data, isLoading } = useSearchPhysicalPieces(
    {
      serial_number: term || undefined,
      status_types: ['INITIATE'],
      page,
      rowsPerPage,
    },
    { query: { enabled: open, placeholderData: keepPreviousData } }
  );
  const rows = data?.rows ?? [];
  const totalCount = data?.total_count ?? 0;

  // Vault options for the destination select.
  const { vaults } = useVaultsList(undefined, { query: { enabled: open } });

  // "No pieces at all" (nothing has been minted yet) is a different state from
  // "your search matched nothing" — only the former gets the empty-state CTA.
  const isEmpty = !isLoading && !totalCount && !term;

  // ── Selection ──────────────────────────────────────────────────────────────
  const toggleSelect = (piece: MappedPhysicalPiece) =>
    setSelected((prev) => {
      const next = new Map(prev);
      if (next.has(piece.serial_number)) next.delete(piece.serial_number);
      else next.set(piece.serial_number, piece);
      return next;
    });

  /** Select-all applies to the rows on screen, not to the whole selection —
   *  narrowing the search and ticking the header must not drop the pieces the
   *  current term filters out. */
  const toggleSelectAll = (checked: boolean) =>
    setSelected((prev) => {
      const next = new Map(prev);
      rows.forEach((piece) => {
        if (checked) next.set(piece.serial_number, piece);
        else next.delete(piece.serial_number);
      });
      return next;
    });

  /** What the header checkbox reflects: how many of the *visible* rows are on. */
  const selectedOnPage = rows.filter(({ serial_number }) => selected.has(serial_number)).length;

  // ── Submit ─────────────────────────────────────────────────────────────────
  const { mutateAsync: assignPieces, isPending: isAssigning } = useAssignPiecesToVault();

  const onSubmit = methods.handleSubmit(async ({ vaultId }) => {
    if (!selected.size) return;

    try {
      await assignPieces({ vault_uuid: vaultId, serial_numbers: [...selected.keys()] });
      toast.success(m('delivery.pieces-assigned', { count: selected.size }));
      onClose();
    } catch {
      // Interceptor has already surfaced the error; stay on the modal.
    }
  });

  // ── Bulk scan ──────────────────────────────────────────────────────────────
  // The scan dialog vaults a whole box straight from its QR, so the destination
  // has to be settled before the camera opens — it is not asked for again in
  // there.
  //
  // The select sits below the piece table, so its inline error is easy to miss
  // and the button would just look dead — hence the toast as well.
  const onScan = async () => {
    if (!(await methods.trigger('vaultId'))) {
      toast.error(m('delivery.select-vault-first'));
      return;
    }
    setIsScanOpen(true);
  };

  return {
    methods,
    table,
    totalCount,
    vaultId: methods.watch('vaultId'),
    rows,
    vaults,
    isLoading,
    isEmpty,
    search,
    setSearch,
    selected,
    selectedOnPage,
    toggleSelect,
    toggleSelectAll,
    isAssigning,
    onSubmit,
    isSheetOpen,
    onCreateSheet: () => setIsSheetOpen(true),
    onCloseSheet: () => setIsSheetOpen(false),
    isScanOpen,
    onScan,
    onCloseScan: () => setIsScanOpen(false),
    // The scanned pieces are already vaulted by the time this fires, so there
    // is nothing left to do in the add-item modal either.
    onScanDone: () => {
      setIsScanOpen(false);
      onClose();
    },
  };
}
