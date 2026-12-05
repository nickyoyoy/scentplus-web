import { useState, useCallback } from 'react';

const EDITORIAL_EXT = /\.(jpe?g|webp)$/i;
const SQUARE_TOLERANCE = 0.1;

/**
 * Foto "editorial" (jpg/jpeg/webp) dipasang full-bleed (object-cover) hanya kalau
 * rasionya hampir persegi. Foto portrait/landscape ditampilkan utuh (object-contain)
 * supaya tidak ter-crop. Sebelum gambar selesai dimuat, dipakai tebakan dari ekstensi.
 */
export function useEditorialPhoto(src) {
  const [measured, setMeasured] = useState({ src: null, square: true });

  const onLoad = useCallback(
    (e) => {
      const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
      if (!w || !h) return;
      setMeasured({ src, square: Math.abs(w / h - 1) <= SQUARE_TOLERANCE });
    },
    [src]
  );

  const squareOk = measured.src === src ? measured.square : true;
  const isEditorial = EDITORIAL_EXT.test(src || '') && squareOk;
  return { isEditorial, onLoad };
}
