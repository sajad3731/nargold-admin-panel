// i18n keys for the «معادل عیار X» figure.
//
// The reference is 750 for gold and 999 for silver (see `PURITY_REFERENCE` in
// `@/utils/number`), so a label must follow the row's own metal — hardcoding
// ۷۵۰ mislabels every silver figure. A null reference means the figure covers
// more than one metal, and gets the generic label instead.

/** Row / detail label: «معادل عیار ۷۵۰» — or the generic «وزن معادل عیار». */
export const purityEquivalentLabelKey = (reference?: number | null): string => {
  if (reference === 750) return '750-carat-equivalent';
  if (reference === 999) return '999-carat-equivalent';
  return 'purity-equivalent-weight';
};

/** Compact column label: «معادل ۷۵۰» — or the generic «وزن معادل عیار». */
export const purityEquivalentShortLabelKey = (reference?: number | null): string => {
  if (reference === 750) return 'equivalent-750';
  if (reference === 999) return 'equivalent-999';
  return 'purity-equivalent-weight';
};

/** Footer total label: «جمع وزن معادل ۷۵۰» — or the generic total label. */
export const totalPurityEquivalentLabelKey = (reference?: number | null): string => {
  if (reference === 750) return 'total-equivalent-weight-750';
  if (reference === 999) return 'total-equivalent-weight-999';
  return 'total-purity-equivalent-weight';
};
