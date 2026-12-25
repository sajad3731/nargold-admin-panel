import type { MetalType } from '@/api/generated/api';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';

import { toast } from '@/components/snackbar';
import { useSearchDeliveryProducts } from '@/domains/delivery/hooks/useSearchDeliveryProducts';
import { useTranslate } from '@/locales';
import { PURITY_REFERENCE, purityEquivalentRawGrams, sumGrams } from '@/utils/number';

import { downloadIntakeSheet } from './intake-sheet';
import { defaultValues, emptyProduct, type FormValues, getFormSchema } from './schema';

// ─────────────────────────────────────────────────────────────────────────────
// All form/state logic for the generate-sheet modal, kept out of the view.
// `open` is passed in so the form resets whenever the modal is (re)opened.
//
// The backend has no generate/download endpoint — its only sheet API is the
// intake-sheet UPLOAD (`POST /api/v1/admin/delivery/pieces/intake-sheet`, wired
// in upload-sheet-dialog.tsx). None is needed: the sheet is the *input* to that
// upload, so it is built in the browser from this form (see ./intake-sheet).
// ─────────────────────────────────────────────────────────────────────────────

export function useGenerateSheet(open: boolean) {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');

  // Success/download dialog visibility — shown after the sheet is generated.
  const [showDownload, setShowDownload] = useState(false);
  // "Upload new sheet" dialog visibility.
  const [showUpload, setShowUpload] = useState(false);

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t) as any),
    defaultValues,
    mode: 'onSubmit',
  });

  const { fields, append, remove } = useFieldArray({
    control: methods.control,
    name: 'products',
  });

  // Reset back to a single empty row every time the modal opens.
  useEffect(() => {
    if (open) methods.reset(defaultValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Distinct nominal weights of the product catalog feed the weight select.
  //
  // The option's VALUE is the catalog's untruncated weight, because it is copied
  // verbatim into the sheet's `nominal_weight_grams` column and posted back on
  // intake — a figure cut to the metal's display precision would mint pieces at
  // a weight the catalog never held. The label is the display figure.
  const { data: catalog } = useSearchDeliveryProducts(
    { rowsPerPage: 100 },
    { query: { enabled: open } }
  );
  const weightOptions = [
    ...new Map(
      (catalog?.rows ?? []).map((product) => [
        product.raw_nominal_weight_grams,
        { value: product.raw_nominal_weight_grams, label: product.nominal_weight_grams },
      ])
    ).values(),
  ].sort((a, b) => Number(a.value) - Number(b.value));

  // ── Footer totals ──────────────────────────────────────────────────────────
  // Watched so they recompute live as rows/counts/weights change. These are the
  // one set of gram figures in delivery NOT derived from a backend response —
  // the operator is typing the sheet — so they are computed here rather than in
  // a mapper. The arithmetic itself still goes through the shared helpers, so
  // the purity divisor and the precision handling are the same everywhere.
  const products = useWatch({ control: methods.control, name: 'products' });

  // Rows are only counted once they name a metal — an empty seed row has no
  // purity reference and would otherwise be summed as if it were gold.
  const filledRows = (products ?? []).filter((p) => !!p?.metalType);

  const rowWeight = (row: (typeof filledRows)[number]) =>
    String((Number(row?.weight) || 0) * (Number(row?.count) || 0));

  const piecesCount = (products ?? []).reduce((sum, p) => sum + (Number(p?.count) || 0), 0);
  const netWeight = sumGrams(filledRows.map(rowWeight));
  // Summed untruncated, truncated once — same rule as the mapper totals.
  const purityEquivalent = sumGrams(
    filledRows.map((row) =>
      purityEquivalentRawGrams(rowWeight(row), Number(row?.karat) || 0, row.metalType as MetalType)
    )
  );

  // Labelled with the عیار only while the sheet is single-metal.
  const references = new Set(
    filledRows.map((row) => PURITY_REFERENCE[row.metalType as MetalType].label)
  );
  const purityReference = references.size === 1 ? [...references][0] : null;

  // ── Row actions ──────────────────────────────────────────────────────────────
  const addProduct = () => append(emptyProduct);
  // The delete button is disabled while a single row is left, so the table
  // always keeps at least one row.
  const removeProduct = (index: number) => remove(index);

  // ── Submit ───────────────────────────────────────────────────────────────────
  // "Generating" is validating the rows and offering the file; the sheet itself
  // is built on download, from the same values.
  const onSubmit = () => {
    setShowDownload(true);
  };

  const handleDownload = () => {
    downloadIntakeSheet(methods.getValues().products);
    toast.success(m('delivery.sheet-generated'));
    setShowDownload(false);
  };

  return {
    t,
    methods,
    fields,
    weightOptions,
    onSubmit: methods.handleSubmit(onSubmit),
    addProduct,
    removeProduct,
    totals: {
      piecesCount,
      netWeight,
      purityEquivalent,
      purityReference,
    },
    download: {
      open: showDownload,
      onClose: () => setShowDownload(false),
      onDownload: handleDownload,
    },
    upload: {
      open: showUpload,
      onOpen: () => setShowUpload(true),
      onClose: () => setShowUpload(false),
    },
  };
}
