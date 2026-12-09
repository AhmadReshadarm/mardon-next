import { fetchProductsInExcelFile } from 'redux/slicers/store/catalogSlicer';
import { Product, ProductResponse, ProductVariant } from 'swagger/services';
import { unwrapResult } from '@reduxjs/toolkit';

// ============================================================================
// Types
// ============================================================================
type ExportFormat = 'excel' | 'pdf';

interface ExportBranding {
  /** Path or URL to a raster logo (PNG/JPEG). Defaults to /static/NBHOZ_LOGO.png */
  logoUrl?: string;
  /** Phone, rendered top-right, first line */
  phone?: string;
  /** Email, rendered top-right, second line */
  email?: string;
}

interface ExportOptions {
  format: ExportFormat;
  branding?: ExportBranding;
}

interface NormalizedRow {
  product: Product;
  variant: ProductVariant;
  imageUrl: string | null;
  productUrl: string;
  artical: string;
  price: string;
  minimumAllowed: number | string;
}

// ============================================================================
// Constants
// ============================================================================
const DEFAULT_LOGO_URL = '/static/NBHOZ_LOGO.png';
const PDF_FONT_NAME = 'Roboto';
const PDF_FONT_REGULAR_URL = '/fonts/Roboto/Roboto-Regular.ttf';
const PDF_FONT_BOLD_URL = '/fonts/Roboto/Roboto-Bold.ttf';

const LOGO_SRC_W = 142;
const LOGO_SRC_H = 36;

// ============================================================================
// Helpers
// ============================================================================
const blobToDataUrl = (blob: Blob): Promise<string> =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(blob);
  });

/** Load the static PNG logo once; returns buffer (ExcelJS) + dataUrl (jsPDF). */
const loadLogo = async (
  logoUrl: string,
): Promise<{ buffer: ArrayBuffer; dataUrl: string } | null> => {
  try {
    const resp = await fetch(logoUrl);
    if (!resp.ok) throw new Error(`Logo HTTP ${resp.status}`);
    const blob = await resp.blob();
    const [buffer, dataUrl] = await Promise.all([
      blob.arrayBuffer(),
      blobToDataUrl(blob),
    ]);
    return { buffer, dataUrl };
  } catch (e) {
    console.warn('Logo load failed', e);
    return null;
  }
};

/** Base64-encode an ArrayBuffer in chunks (safe for large fonts). */
const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
};

/** Fetch a TTF and register it into the jsPDF VFS under a given name/style. */
const registerPdfFont = async (
  doc: any,
  url: string,
  fontName: string,
  fontStyle: 'normal' | 'bold' = 'normal',
): Promise<void> => {
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`Font fetch failed (${resp.status}): ${url}`);
  const buffer = await resp.arrayBuffer();
  const base64 = arrayBufferToBase64(buffer);
  const vfsName = `${fontName}-${fontStyle}.ttf`;
  doc.addFileToVFS(vfsName, base64);
  doc.addFont(vfsName, fontName, fontStyle);
};

// ============================================================================
// Main handler
// ============================================================================
const handleProductDownload = (
  dispatch,
  setLoadingData: (loading: boolean) => void,
  ExcelJs: typeof import('exceljs') | null,
  JsPDF: typeof import('jspdf').default | null,
  autoTable: typeof import('jspdf-autotable').default | null,
  seLoadingProgress: (progress: number) => void,
  payload: any,
  options: ExportOptions,
) => {
  const {
    format,
    branding: { logoUrl = DEFAULT_LOGO_URL, phone = '', email = '' } = {},
  } = options;

  setLoadingData(true);
  seLoadingProgress(0);

  // return the promise so the caller can chain .finally()
  return dispatch(fetchProductsInExcelFile(payload))
    .then(unwrapResult)
    .then(async (response: ProductResponse) => {
      if (!response.rows || !Array.isArray(response.rows)) {
        console.error(
          'Error: Products data is missing or not in the expected format.',
          response,
        );
        setLoadingData(false);
        return;
      }

      // ---------- 1. Normalize rows (synchronous, NO progress here) ----------
      const normalizedRows: NormalizedRow[] = [];
      for (const product of response.rows) {
        const variants = product.productVariants ?? [];
        for (const variant of variants) {
          const images = variant.images ? variant.images.split(', ') : [];
          const rawArt = variant.artical ?? '';
          const artical = rawArt.includes('|')
            ? (rawArt.split('|')[0] ?? '').toUpperCase()
            : rawArt.toUpperCase();

          normalizedRows.push({
            product,
            variant,
            imageUrl: images[0]
              ? `https://nbhoz.ru/api/images/compress/${images[0]}?qlty=100&width=160&height=160&lossless=false`
              : null,
            productUrl: `https://nbhoz.ru/product/${product.url ?? ''}`,
            artical,
            price: variant.price ? `${variant.price} ₽` : 'N/A',
            minimumAllowed: `${variant.minimumAllowedOrder} штук`,
          });
        }
      }

      // ---------- 2. Kickoff ----------
      seLoadingProgress(1);

      const logo = logoUrl ? await loadLogo(logoUrl) : null;

      // count only rows that will actually hit the network
      const imageRowCount = normalizedRows.filter((r) => r.imageUrl).length;
      const categoryName = normalizedRows[0].product.category?.name;

      try {
        // ====================================================================
        // EXCEL
        // ====================================================================
        if (format === 'excel') {
          if (!ExcelJs) {
            throw new Error('Excel export requires ExcelJs to be passed in.');
          }

          const workBook = new ExcelJs.Workbook();
          const sheet = workBook.addWorksheet('products');

          sheet.columns = [
            { key: 'name', width: 80 },
            { key: 'artical', width: 20 },
            { key: 'price', width: 14 },
            { key: 'minimumAllowed', width: 20 },
            { key: 'image', width: 15 },
          ];
          sheet.properties.defaultRowHeight = 80;

          // ----- progress tracker -----
          const totalSteps = imageRowCount + 1; // +1 for workbook buffer
          let doneSteps = 0;
          const advance = () => {
            doneSteps++;
            seLoadingProgress(
              Math.min(99, Math.round((doneSteps / totalSteps) * 100)),
            );
          };

          // ----- logo, centered across A1:A2 -----
          if (logo) {
            const logoId = workBook.addImage({
              buffer: logo.buffer,
              extension: 'png',
            });
            const logoW = 120;
            const logoH = (logoW * LOGO_SRC_H) / LOGO_SRC_W;
            const cellW = 80 * 7; // col A width 80 ≈ 560 px
            const cellH = 80 * 2 * (96 / 72); // rows 1–2 @ 80 pt ≈ 213.3 px
            sheet.addImage(logoId, {
              tl: {
                col: (cellW - logoW) / 2 / cellW,
                row: (cellH - logoH) / 2 / cellH,
              },
              ext: { width: logoW, height: logoH },
              editAs: 'oneCell',
            });
          }

          // ----- phone / email -----
          if (phone) {
            sheet.mergeCells('D1:E1');
            const c = sheet.getCell('D1');
            c.value = phone;
            c.alignment = { horizontal: 'center', vertical: 'middle' };
            c.font = { size: 11, bold: true };
          }
          if (email) {
            sheet.mergeCells('D2:E2');
            const c = sheet.getCell('D2');
            c.value = email;
            c.alignment = { horizontal: 'center', vertical: 'middle' };
            c.font = { size: 10 };
          }

          // ----- header row 4 -----
          const headerRow = sheet.getRow(4);
          headerRow.values = [
            'Наименование товара',
            'Артикул товара',
            'Цена наличными',
            'Минимальный заказ',
            'Изображение',
          ];
          headerRow.alignment = {
            vertical: 'middle',
            horizontal: 'center',
            wrapText: true,
          };
          headerRow.font = { bold: true };

          // ----- data rows -----
          const CHARS_PER_LINE = 72;
          const LINE_HEIGHT = 15;
          const IMG_SIZE = 100;

          let currentRow = 5;
          for (const r of normalizedRows) {
            const row = sheet.getRow(currentRow);
            const nameStr = r.product.name ?? '';

            const nameCell = row.getCell(1);
            nameCell.value = { text: nameStr, hyperlink: r.productUrl };
            nameCell.font = {
              color: { argb: 'FF0563C1' },
              underline: true,
            };
            nameCell.alignment = {
              vertical: 'middle',
              horizontal: 'center',
              wrapText: true,
            };

            const articalCell = row.getCell(2);
            articalCell.value = r.artical ?? '';
            articalCell.alignment = {
              vertical: 'middle',
              horizontal: 'center',
              wrapText: true,
            };

            const priceCell = row.getCell(3);
            priceCell.value = r.price ?? '';
            priceCell.alignment = {
              vertical: 'middle',
              horizontal: 'center',
              wrapText: true,
            };

            const minCell = row.getCell(4);
            minCell.value = r.minimumAllowed ?? '';
            minCell.alignment = {
              vertical: 'middle',
              horizontal: 'center',
              wrapText: true,
            };

            const lines = Math.max(
              1,
              Math.ceil(nameStr.length / CHARS_PER_LINE),
            );
            row.height = Math.max(80, lines * LINE_HEIGHT + 12);

            if (r.imageUrl) {
              try {
                const imgResp = await fetch(r.imageUrl);
                const imgBuf = await imgResp.arrayBuffer();
                const imgId = workBook.addImage({
                  buffer: imgBuf,
                  extension: 'jpeg',
                });
                sheet.addImage(imgId, {
                  tl: { col: 4, row: currentRow - 1 },
                  ext: { width: IMG_SIZE, height: IMG_SIZE },
                  editAs: 'oneCell',
                });
              } catch (e) {
                console.warn('Image fetch failed', e);
              }
              advance(); // ← real async step, React can repaint here
            }

            currentRow++;
          }

          // ----- finalize -----
          const buffer = await workBook.xlsx.writeBuffer();
          advance();

          const blob = new Blob([buffer], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          });
          const url = window.URL.createObjectURL(blob);
          const anchor = document.createElement('a');
          anchor.href = url;
          anchor.download = `${categoryName} прайс-лист NBHOZ ${
            new Date().toISOString().split('T')[0]
          }.xlsx`;
          anchor.click();
          window.URL.revokeObjectURL(url);
        }

        // ====================================================================
        // PDF
        // ====================================================================
        else if (format === 'pdf') {
          if (!JsPDF || !autoTable) {
            throw new Error(
              'PDF export requires JsPDF and autoTable to be passed in.',
            );
          }

          const doc = new JsPDF({
            orientation: 'landscape',
            unit: 'mm',
            format: 'a4',
          });

          // unique image URLs are what PDF actually fetches (deduped)
          const uniqueImageUrls = Array.from(
            new Set(
              normalizedRows
                .map((r) => r.imageUrl)
                .filter((u): u is string => Boolean(u)),
            ),
          );
          const totalSteps = uniqueImageUrls.length + 2; // +1 font, +1 save
          let doneSteps = 0;
          const advance = () => {
            doneSteps++;
            seLoadingProgress(
              Math.min(99, Math.round((doneSteps / totalSteps) * 100)),
            );
          };

          // ----- font -----
          let fontLoaded = false;
          try {
            await registerPdfFont(
              doc,
              PDF_FONT_REGULAR_URL,
              PDF_FONT_NAME,
              'normal',
            );
            try {
              await registerPdfFont(
                doc,
                PDF_FONT_BOLD_URL,
                PDF_FONT_NAME,
                'bold',
              );
            } catch {
              console.warn('Bold Roboto not found — using regular.');
            }
            doc.setFont(PDF_FONT_NAME, 'normal');
            fontLoaded = true;
          } catch (e) {
            console.warn('Cyrillic font not loaded:', e);
          }
          advance();

          const pageWidth = doc.internal.pageSize.getWidth();

          // ----- logo -----
          if (logo) {
            const logoW = 40;
            const logoH = (logoW * LOGO_SRC_H) / LOGO_SRC_W;
            doc.addImage(logo.dataUrl, 'PNG', 10, 8, logoW, logoH);
          }

          if (phone) doc.text(phone, pageWidth - 10, 14, { align: 'right' });
          if (email) doc.text(email, pageWidth - 10, 20, { align: 'right' });

          // ----- preload images (each fetch ticks progress) -----
          const imageDataMap = new Map<string, string | null>();
          for (const url of uniqueImageUrls) {
            try {
              const resp = await fetch(url);
              const blob = await resp.blob();
              imageDataMap.set(url, await blobToDataUrl(blob));
            } catch {
              imageDataMap.set(url, null);
            }
            advance();
          }

          const body = normalizedRows.map((r) => ({
            name: r.product.name ?? '',
            artical: r.artical,
            price: r.price,
            minimumAllowed: r.minimumAllowed,
            url: r.productUrl,
            imageUrl: r.imageUrl,
          }));

          autoTable(doc, {
            startY: 30,
            head: [
              [
                'Наименование товара',
                'Артикул товара',
                'Цена',
                'Минимальный заказ',
                'Изображение',
              ],
            ],
            body: body.map((b) => [
              b.name,
              b.artical,
              b.price,
              b.minimumAllowed,
              '',
            ]),
            styles: {
              font: fontLoaded ? PDF_FONT_NAME : 'helvetica',
              fontSize: 8,
              cellPadding: 2,
              valign: 'middle',
            },
            headStyles: {
              font: fontLoaded ? PDF_FONT_NAME : 'helvetica',
              fontStyle: 'bold',
              fillColor: [40, 40, 40],
              textColor: 255,
              halign: 'center',
            },
            bodyStyles: { minCellHeight: 24, valign: 'middle' },
            columnStyles: {
              0: { cellWidth: 120, halign: 'center' },
              1: { cellWidth: 30, halign: 'center' },
              2: { cellWidth: 25, halign: 'center' },
              3: { cellWidth: 35, halign: 'center' },
              4: { cellWidth: 25, halign: 'center' },
            },
            didParseCell: (data) => {
              if (data.section === 'body' && data.column.index === 0) {
                data.cell.styles.textColor = [5, 99, 193];
              }
            },
            didDrawCell: (data) => {
              if (data.section !== 'body') return;
              const row = body[data.row.index];
              if (!row) return;

              if (data.column.index === 0 && row.url) {
                doc.link(
                  data.cell.x,
                  data.cell.y,
                  data.cell.width,
                  data.cell.height,
                  { url: row.url },
                );
              }

              if (data.column.index === 4 && row.imageUrl) {
                const dataUrl = imageDataMap.get(row.imageUrl);
                if (dataUrl) {
                  const fmt = dataUrl.includes('image/png') ? 'PNG' : 'JPEG';
                  doc.addImage(
                    dataUrl,
                    fmt,
                    data.cell.x + 2,
                    data.cell.y + 2,
                    20,
                    20,
                  );
                }
              }
            },
          });

          doc.save(
            `${categoryName} прайс-лист NBHOZ ${
              new Date().toISOString().split('T')[0]
            }.pdf`,
          );
          advance();
        }

        seLoadingProgress(100);
        setLoadingData(false);
      } catch (error) {
        console.log(error);
        setLoadingData(false);
      }
    })
    .catch((error) => {
      console.log(error);
      setLoadingData(false);
    });
};

export { handleProductDownload };
