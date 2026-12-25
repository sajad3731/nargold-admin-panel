import type { SortDirection } from '@mui/material';

import { SortOrderType } from '@/api/generated/api';

/**
 * جهت مرتب‌سازی جدول (`asc` / `desc`) رو به `SortOrderType` بک‌اند (`ASCENDING` / `DESCENDING`) تبدیل می‌کنه
 */
export function sortOrderCorrection(order: null): null;

export function sortOrderCorrection(order: undefined): undefined;

export function sortOrderCorrection(order: SortDirection | SortOrderType): SortOrderType;

export function sortOrderCorrection(
  order: SortDirection | SortOrderType | null | undefined
): SortOrderType | null | undefined {
  if (order === null) return null;
  if (order === undefined) return undefined;

  if (order === SortOrderType.ASCENDING || order === SortOrderType.DESCENDING) return order;
  if (order === 'asc') return SortOrderType.ASCENDING;
  if (order === 'desc') return SortOrderType.DESCENDING;

  throw new Error(
    `Invalid sort order: ${order}. Sort order must be of type "SortDirection" (= 'asc' | 'desc') or "SortOrderType". (sortOrderCorrection)`
  );
}

/**
 * شماره صفحه زیرو بیس رو به علاوه یک می‌کنه برای ارسال به سمت بک‌اند
 *
 * tablePageCorrection(pageNumber) => pageNumber + 1
 *
 * Default value = 1
 */
export const tablePageCorrection = (page: number | null | undefined): number => {
  if (!page) {
    return 1;
  }

  return page + 1;
};

// overloadها
export function convertStatusToBoolean(status: 'ACTIVE' | 'INACTIVE'): boolean;
export function convertStatusToBoolean(status: null | undefined): null;

export function convertStatusToBoolean(status?: 'ACTIVE' | 'INACTIVE' | null): boolean | null {
  if (status == null) return null;
  return status === 'ACTIVE';
}

// overloadها
export function convertBooleanToStatus(status: boolean): 'ACTIVE' | 'INACTIVE';
export function convertBooleanToStatus(status: null | undefined): null;

export function convertBooleanToStatus(status?: boolean | null): 'ACTIVE' | 'INACTIVE' | null {
  if (status == null) return null;
  return status ? 'ACTIVE' : 'INACTIVE';
}
