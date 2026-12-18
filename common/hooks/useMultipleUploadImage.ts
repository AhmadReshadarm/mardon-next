import { openErrorNotification } from 'common/helpers';
import { useState } from 'react';
import { useAppDispatch } from 'redux/hooks';
import {
  createImage,
  removeImageFromList,
  setDefaultImageList,
  reorderImageList,
} from 'redux/slicers/mutipleImagesSlicer';
import { Form } from 'antd';

function hasExactDimensions(file: File): Promise<boolean> {
  return new Promise((resolve) => {
    const image = new Image();
    const url = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image.naturalWidth === 1080 && image.naturalHeight === 1080);
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(false);
    };

    image.src = url;
  });
}

// 👇 ADDED: normalize a string for filename ↔ artical comparison.
//    - lowercase   (so "ST-2388" matches "st-2388-1.jpg")
//    - unify all Unicode hyphen/dash variants to regular "-"
//      (U+2010..U+2015, U+2212 — covers the non-breaking hyphen ‑ used in titles)
const normalizeForCompare = (value: string): string =>
  (value || '').toLowerCase().replace(/[\u2010-\u2015\u2212]/g, '-');

// 👇 ADDED: escape RegExp meta-chars in the artical before building the pattern
const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function useMultipleUploadImage(index: number | undefined): any {
  const [progress, setProgress] = useState(0);

  const dispatch = useAppDispatch();

  // 👇 ADDED: form instance of the nearest <Form> ancestor
  //    (MultipleImageUpload is rendered under <Form.Item> under <Form>,
  //     so this always resolves to the product form)
  const form = Form.useFormInstance();

  async function uploadImage(options) {
    const { onSuccess, onError, file, onProgress } = options;

    if (!(await hasExactDimensions(file))) {
      openErrorNotification(
        'Пожалуйста, загрузите изображение нужного размера — 1080x1080 пикселей.',
      );
      onError({
        error: new Error(
          'Пожалуйста, загрузите изображение нужного размера — 1080x1080 пикселей.',
        ),
      });
      return;
    }

    // 👇 CHANGED: artical must be filled BEFORE uploading.
    //    Previously an empty artical silently skipped the filename check,
    //    which let the user upload first and type the artical afterwards.
    //    Now:
    //      - empty  → reject ("Сначала заполните артикул …")
    //      - "-"    → filled with "no artical" placeholder → allow, skip check
    //      - value  → must appear in the filename (see pattern below)
    const articalFieldName = `artical[${index}]`;
    const rawArtical = form?.getFieldValue?.(articalFieldName);
    const artical = (rawArtical ?? '').toString().trim();

    if (!artical) {
      const message =
        'Сначала заполните поле «Артикул», затем загрузите изображение.';
      openErrorNotification(message);
      onError({ error: new Error(message) });
      return;
    }

    if (artical !== '-') {
      const normalizedArtical = normalizeForCompare(artical);
      const normalizedFileName = normalizeForCompare(file?.name || '');

      // Require the artical to appear as a separate token — bounded by
      // non-letter/non-digit chars, or start/end of the name — so that
      // artical "ST-238" is NOT accepted for file "XST-2388.jpg".
      const articalPattern = new RegExp(
        `(^|[^\\p{L}\\p{N}])${escapeRegex(
          normalizedArtical,
        )}([^\\p{L}\\p{N}]|$)`,
        'u',
      );

      if (!articalPattern.test(normalizedFileName)) {
        const message = `Имя файла должно содержать артикул товара: ${artical}`;
        openErrorNotification(message);
        onError({ error: new Error(message) });
        return;
      }
    }

    const config = {
      headers: { 'content-type': 'multipart/form-data' },
      onUploadProgress: (event) => {
        const percent = Math.floor((event.loaded / event.total) * 100);
        setProgress(percent);
        if (percent === 100) {
          setTimeout(() => setProgress(0), 1000);
        }
        onProgress({ percent: (event.loaded / event.total) * 100 });
      },
    };

    try {
      await dispatch(setDefaultImageList({ file, index }));

      await dispatch(
        createImage({
          config,
          file,
          index,
        }),
      );

      onSuccess('Ok');
    } catch (error: any) {
      onError({ error });
    }
  }

  const handleRemoveImage = (options) => {
    dispatch(removeImageFromList({ name: options.name, index }));
  };

  const reorderImages = (from: number, to: number) => {
    if (index === undefined) return;
    dispatch(reorderImageList({ index, from, to }));
  };

  return {
    uploadImage,
    progress,
    handleRemoveImage,
    reorderImages,
  };
}
