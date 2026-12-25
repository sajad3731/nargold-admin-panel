import type { PieceIntakeRowDTOV1 } from '@/api/generated/api';

import QrScanner from 'qr-scanner';
import { useCallback, useEffect, useRef, useState } from 'react';

import { toast } from '@/components/snackbar';
import { useTranslate } from '@/locales';

import { useAssignPiecesToVault } from '@/domains/delivery/hooks/useAssignPiecesToVault';
import { useBulkIntakePieces } from '@/domains/delivery/hooks/useBulkIntakePieces';
import { parseScannedPayload } from './schema';

// ─────────────────────────────────────────────────────────────────────────────
// Camera + scanned-rows state for the box scan dialog. The QR of a box holds
// the whole piece list, so one scan usually fills the table; scanning further
// codes appends to it, deduped by serial, which also covers boxes labelled with
// one QR per piece.
//
// Submitting is two calls: the pieces do not exist yet, so they are taken in
// first (they land as INITIATE with no vault) and then assigned to the vault
// picked in the parent modal.
//
// API errors are not toasted here — the axios response interceptor is the
// single source of those; the catch below only keeps a failed call from
// closing the dialog.
// ─────────────────────────────────────────────────────────────────────────────

/** Why the preview is dark. Worth telling apart: on a phone these need very
 *  different fixes, and "camera unavailable" sends people hunting the wrong one. */
export type CameraErrorReason = 'insecure-context' | 'permission-denied' | 'not-found' | 'unknown';

function resolveCameraError(error: unknown): CameraErrorReason {
  const name = error instanceof DOMException ? error.name : '';
  const message = error instanceof Error ? error.message : String(error);

  if (name === 'NotAllowedError' || name === 'SecurityError') return 'permission-denied';
  // `qr-scanner` reports a missing camera as a plain Error, not a DOMException.
  if (
    name === 'NotFoundError' ||
    name === 'OverconstrainedError' ||
    /camera not found/i.test(message)
  )
    return 'not-found';
  return 'unknown';
}

interface UseScanBoxParams {
  open: boolean;
  /** Destination vault, chosen in the add-item modal before scanning starts. */
  vaultId: string;
  onDone: () => void;
}

export function useScanBox({ open, vaultId, onDone }: UseScanBoxParams) {
  const { t: m } = useTranslate('messages');

  const [rows, setRows] = useState<PieceIntakeRowDTOV1[]>([]);
  const [cameraError, setCameraError] = useState<CameraErrorReason | null>(null);

  /** Merge a scan into what is already on screen. Re-reading the same box must
   *  not duplicate its pieces, and the later read wins so a corrected label
   *  overwrites the stale row. */
  const addRows = useCallback((scanned: PieceIntakeRowDTOV1[]) => {
    setRows((prev) => {
      const bySerial = new Map(prev.map((row) => [row.serial_number, row]));
      scanned.forEach((row) => bySerial.set(row.serial_number, row));
      return [...bySerial.values()];
    });
  }, []);

  const onDecode = useCallback(
    (raw: string) => {
      const scanned = parseScannedPayload(raw);
      if (!scanned) {
        toast.error(m('delivery.unreadable-qr'));
        return;
      }
      addRows(scanned);
    },
    [addRows, m]
  );

  // The decode callback is read through a ref so re-renders never restart the
  // camera — starting it is slow and visibly flickers the preview.
  const onDecodeRef = useRef(onDecode);
  onDecodeRef.current = onDecode;

  // ── Camera ─────────────────────────────────────────────────────────────────
  // Bound as a callback ref rather than started from an effect keyed on `open`:
  // MUI mounts dialog content through a Portal, which renders nothing on the
  // commit where `open` flips to true, so an effect firing then would find no
  // <video> to attach to and would never run again. The ref fires exactly when
  // the element lands in the DOM, and React runs the returned cleanup when it
  // goes away with the dialog.
  const attachVideo = useCallback((video: HTMLVideoElement | null) => {
    if (!video) return undefined;

    // `getUserMedia` only exists in a secure context, so reaching the app over
    // plain http from a phone on the LAN leaves no camera to ask for. Checked
    // up front because the failure is otherwise a bare TypeError.
    if (!window.isSecureContext || !navigator.mediaDevices) {
      setCameraError('insecure-context');
      return undefined;
    }

    const scanner = new QrScanner(video, ({ data }) => onDecodeRef.current(data), {
      // Boxes are scanned with the device held over them, so the rear camera is
      // the right default wherever there is a choice.
      preferredCamera: 'environment',
      highlightScanRegion: true,
      highlightCodeOutline: true,
      maxScansPerSecond: 4,
    });

    setCameraError(null);
    scanner.start().catch((error: unknown) => {
      console.error('[scan-box] camera failed to start', error);
      setCameraError(resolveCameraError(error));
    });

    return () => scanner.destroy();
  }, []);

  // Start every visit with an empty list — a previous box must not bleed into
  // the next one.
  useEffect(() => {
    if (open) setRows([]);
  }, [open]);

  const removeRow = (serialNumber: string) =>
    setRows((prev) => prev.filter((row) => row.serial_number !== serialNumber));

  // ── Submit ─────────────────────────────────────────────────────────────────
  const { mutateAsync: intakePieces, isPending: isIntaking } = useBulkIntakePieces();
  const { mutateAsync: assignPieces, isPending: isAssigning } = useAssignPiecesToVault();

  const onSubmit = async () => {
    if (!rows.length) return;

    try {
      await intakePieces({ items: rows });
      await assignPieces({
        vault_uuid: vaultId,
        serial_numbers: rows.map(({ serial_number }) => serial_number),
      });
      toast.success(m('delivery.pieces-assigned', { count: rows.length }));
      onDone();
    } catch {
      // Interceptor has already surfaced the error; stay on the dialog.
    }
  };

  return {
    videoRef: attachVideo,
    rows,
    cameraError,
    removeRow,
    onSubmit,
    isSubmitting: isIntaking || isAssigning,
  };
}
