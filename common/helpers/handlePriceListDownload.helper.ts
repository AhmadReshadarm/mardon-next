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
  specs: string;
  priceNum: string | number;
  price: string;
  priceViaBankTNum: string | number;
  priceViaBankT: string;
  minimumAllowedNum: number | string;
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

const formatCurrency = (
  val: number | string | null | undefined,
  decimals = 0,
): string => {
  if (val === 'N/A' || val === null || val === undefined) return 'N/A';
  const num = typeof val === 'string' ? parseFloat(val) : val;
  if (isNaN(num)) return 'N/A';
  return (
    num.toLocaleString('ru-RU', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }) + ' ₽'
  );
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
          const parameters = product.parameterProducts?.filter(
            (p, i) => !(p.value == '_' || p.value == '-' || p.value == ''),
          );

          const parametersPair =
            parameters
              ?.map((p) => `${p.parameter?.name}: ${p.value}`)
              .join(', ') ?? '';

          normalizedRows.push({
            product,
            variant,
            imageUrl: images[0]
              ? `https://nbhoz.ru/api/images/compress/${images[0]}?qlty=100&width=405&height=405&lossless=true`
              : null,
            productUrl: `https://nbhoz.ru/product/${product.url ?? ''}`,
            artical,
            specs: parametersPair,
            priceNum: variant.price ? variant.price : 'N/A',
            price: variant.price ? `${variant.price} ₽` : 'N/A',
            priceViaBankTNum: variant.price
              ? Number(((variant.price * 112) / 100).toFixed(2))
              : 'N/A',
            priceViaBankT: variant.price
              ? `${((variant.price * 112) / 100).toFixed(2)} ₽`
              : 'N/A',
            minimumAllowedNum: variant.minimumAllowedOrder!,
            minimumAllowed: `${variant.minimumAllowedOrder} штук`,
          });
        }
      }
      // Number(number.toFixed(upto)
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
          const sheet = workBook.addWorksheet('Прайс-лист NBHOZ', {
            views: [{ state: 'frozen', ySplit: 3 }], // Freeze header rows when scrolling
          });
          // const sheet = workBook.addWorksheet('products');

          sheet.columns = [
            { key: 'image', width: 22 },
            { key: 'artical', width: 20 },
            { key: 'name', width: 50 },
            { key: 'specs', width: 30 },
            { key: 'price', width: 14 },
            { key: 'priceViaBankT', width: 18 },
            { key: 'minimumAllowed', width: 20 },
            { key: 'orderBoxes', width: 15 },
            { key: 'totalSum', width: 18 },
            { key: 'totalSumBT', width: 18 },
          ];

          // ----- progress tracker -----
          const totalSteps = imageRowCount + 1; // +1 for workbook buffer
          let doneSteps = 0;
          const advance = () => {
            doneSteps++;
            seLoadingProgress(
              Math.min(99, Math.round((doneSteps / totalSteps) * 100)),
            );
          };

          if (logo) {
            const logoId = workBook.addImage({
              buffer: logo.buffer,
              extension: 'png',
            });
            const logoW = 120;
            const logoH = (logoW * LOGO_SRC_H) / LOGO_SRC_W;

            sheet.addImage(logoId, {
              tl: {
                col: 0,
                row: 0,
              },
              ext: { width: logoW, height: logoH },
            });
            const firstRow = sheet.getRow(1);
            firstRow.height = 50;
          }

          // ----- phone / email -----
          if (phone) {
            sheet.mergeCells('D1:E1');
            const c = sheet.getCell('D1');
            c.value = { text: phone, hyperlink: 'https://wa.me/+79254865444' };
            c.alignment = { horizontal: 'center', vertical: 'middle' };
            c.font = { size: 11, bold: true };
          }
          if (email) {
            sheet.mergeCells('D2:E2');
            const c = sheet.getCell('D2');
            c.value = { text: email, hyperlink: `mailto:${email}` };
            c.alignment = { horizontal: 'center', vertical: 'middle' };
            c.font = { size: 10 };
            const secondRow = sheet.getRow(2);
            secondRow.height = 35;
          }

          // ----- header row 3 -----
          const headerRow = sheet.getRow(3);
          headerRow.values = [
            'Фото',
            'Артикул',
            'Наименование (ссылка)',
            'Характеристики',
            'Опт. цена (Нал.)',
            'Опт. цена (Рас.cче.)',
            'Квант (кор.)',
            'Заказ (коробок)',
            'Сумма заказа (Нал)',
            'Сумма заказа (Рас.cче.)',
          ];
          headerRow.alignment = {
            vertical: 'middle',
            horizontal: 'center',
            wrapText: true,
          };
          headerRow.font = { bold: true };

          // ----- data rows -----

          const IMG_SIZE = 150;

          let currentRow = 4;
          for (const r of normalizedRows) {
            const row = sheet.getRow(currentRow);
            // images
            if (r.imageUrl) {
              try {
                const imgResp = await fetch(r.imageUrl);
                const imgBuf = await imgResp.arrayBuffer();
                const imgId = workBook.addImage({
                  buffer: imgBuf,
                  extension: 'jpeg',
                });
                sheet.addImage(imgId, {
                  tl: { col: 0, row: currentRow - 1 },
                  ext: { width: IMG_SIZE, height: IMG_SIZE },
                  editAs: 'oneCell',
                });
              } catch (e) {
                console.warn('Image fetch failed', e);
              }
              advance(); // ← real async step, React can repaint here
            }
            // Артикул
            const articalCell = row.getCell(2);
            articalCell.value = r.artical ?? '';
            articalCell.alignment = {
              vertical: 'middle',
              horizontal: 'center',
              wrapText: true,
            };
            // name
            const nameStr = r.product.name ?? '';
            const nameCell = row.getCell(3);
            nameCell.value = { text: nameStr, hyperlink: r.productUrl };
            nameCell.alignment = {
              vertical: 'middle',
              horizontal: 'center',
              wrapText: true,
            };
            //  specs
            const specsCell = row.getCell(4);
            specsCell.value = r.specs;
            specsCell.alignment = {
              vertical: 'middle',
              horizontal: 'center',
              wrapText: true,
            };
            // price
            const priceCell = row.getCell(5);
            priceCell.value = r.priceNum ?? 'N/A';
            if (r.priceNum !== null) priceCell.numFmt = '#,##0 "₽"';
            priceCell.alignment = {
              vertical: 'middle',
              horizontal: 'center',
              wrapText: true,
            };

            // price via bank transfer
            const priceBankTCell = row.getCell(6);
            priceBankTCell.value =
              typeof r.priceViaBankTNum === 'number'
                ? r.priceViaBankTNum
                : 'N/A';
            if (typeof r.priceViaBankTNum === 'number')
              priceBankTCell.numFmt = '#,##0.00 "₽"';
            priceBankTCell.alignment = {
              vertical: 'middle',
              horizontal: 'center',
              wrapText: true,
            };
            // min allowed order
            const minCell = row.getCell(7);
            minCell.value = r.minimumAllowedNum;
            minCell.numFmt = '#,##0 "штук"';
            minCell.alignment = {
              vertical: 'middle',
              horizontal: 'center',
              wrapText: true,
            };
            // Column 8 (H): Buyer Input (Boxes)
            const inputCell = row.getCell(8);
            inputCell.value = 0;
            inputCell.alignment = {
              vertical: 'middle',
              horizontal: 'center',
              wrapText: true,
            };
            inputCell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFFFF9DB' },
            };
            // Column 9 (I): Total Sum Cash (E * G * H)
            const totalSumCell = row.getCell(9);
            totalSumCell.value = {
              formula: `IFERROR(E${currentRow}*G${currentRow}*H${currentRow}, 0)`,
            };
            totalSumCell.numFmt = '#,##0 "₽"';
            totalSumCell.alignment = {
              vertical: 'middle',
              horizontal: 'center',
              wrapText: true,
            };

            // Column 10 (J): Total Sum Bank Transfer (F * G * H)
            const totalSumBTCell = row.getCell(10);
            totalSumBTCell.value = {
              formula: `IFERROR(F${currentRow}*G${currentRow}*H${currentRow}, 0)`,
            };
            totalSumBTCell.numFmt = '#,##0.00 "₽"';
            totalSumBTCell.alignment = {
              vertical: 'middle',
              horizontal: 'center',
              wrapText: true,
            };

            row.height = 130;

            currentRow++;
          }

          const lastDataRow = currentRow - 1;

          if (lastDataRow >= 4) {
            // const totalRow = sheet.getRow(currentRow);
            // totalRow.height = 32;

            // Label in Column H ("Заказ (коробок)") right next to the totals
            const labelCell = sheet.getCell('G2');
            labelCell.value = 'Итого заказ:';
            labelCell.font = { bold: true, size: 11 };
            labelCell.alignment = { vertical: 'middle', horizontal: 'right' };

            // Column H (8) Grand total boxes
            const totalBoxs = sheet.getCell('H2');
            totalBoxs.value = { formula: `SUM(H4:H${lastDataRow})` };
            totalBoxs.numFmt = '#,##0 "кор."';
            totalBoxs.font = { bold: true, size: 11 };
            totalBoxs.alignment = {
              vertical: 'middle',
              horizontal: 'center',
            };
            totalBoxs.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFF2F2F2' },
            };

            // Column I (9): Grand Total Cash
            const totalCashCell = sheet.getCell('I2');
            totalCashCell.value = { formula: `SUM(I4:I${lastDataRow})` };
            totalCashCell.numFmt = '#,##0 "₽"';
            totalCashCell.font = { bold: true, size: 11 };
            totalCashCell.alignment = {
              vertical: 'middle',
              horizontal: 'center',
            };
            totalCashCell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFF2F2F2' },
            };

            // Column J (10): Grand Total Bank Transfer
            const totalBTCell = sheet.getCell('J2');
            totalBTCell.value = { formula: `SUM(J4:J${lastDataRow})` };
            totalBTCell.numFmt = '#,##0.00 "₽"';
            totalBTCell.font = { bold: true, size: 11 };
            totalBTCell.alignment = {
              vertical: 'middle',
              horizontal: 'center',
            };
            totalBTCell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFF2F2F2' },
            };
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

          // ----- 1. Force A4 LANDSCAPE in mm, independent of the `orientation` flag -----
          const doc = new JsPDF({
            orientation: 'landscape',
            unit: 'mm',
            format: [297, 210], // ← hard A4 landscape; overrides any default
          });

          const pageWidth = doc.internal.pageSize.getWidth(); // 297
          const pageHeight = doc.internal.pageSize.getHeight(); // 210
          const sideMargin = 8;

          // ----- progress -----
          const uniqueImageUrls = Array.from(
            new Set(
              normalizedRows
                .map((r) => r.imageUrl)
                .filter((u): u is string => Boolean(u)),
            ),
          );
          const totalSteps = uniqueImageUrls.length + 2; // +font +save
          let doneSteps = 0;
          const advance = () => {
            doneSteps++;
            seLoadingProgress(
              Math.min(99, Math.round((doneSteps / totalSteps) * 100)),
            );
          };

          // ----- 2. Font -----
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

          // ----- 3. Logo + header -----
          if (logo) {
            const logoW = 40;
            const logoH = (logoW * LOGO_SRC_H) / LOGO_SRC_W;
            doc.addImage(logo.dataUrl, 'PNG', 10, 8, logoW, logoH);
          }
          if (phone) doc.text(phone, pageWidth - 10, 14, { align: 'right' });
          if (email) doc.text(email, pageWidth - 10, 20, { align: 'right' });

          // ----- 4. Preload images (with validation) -----
          const imageDataMap = new Map<string, string | null>();
          for (const url of uniqueImageUrls) {
            try {
              const resp = await fetch(url);
              if (!resp.ok) {
                imageDataMap.set(url, null);
                advance();
                continue;
              }
              const blob = await resp.blob();
              if (!blob.type.startsWith('image/')) {
                // Some servers return HTML error pages — reject them
                imageDataMap.set(url, null);
                advance();
                continue;
              }
              imageDataMap.set(url, await blobToDataUrl(blob));
            } catch {
              imageDataMap.set(url, null);
            }
            advance();
          }

          // ----- 5. Body data -----
          const body = normalizedRows.map((r) => ({
            artical: r.artical,
            name: r.product.name ?? '',
            specs: r.specs,
            price: formatCurrency(r.priceNum, 0),
            priceViaBankT: formatCurrency(r.priceViaBankTNum, 2),
            minimumAllowed:
              typeof r.minimumAllowedNum === 'number'
                ? `${r.minimumAllowedNum.toLocaleString('ru-RU')} штук`
                : 'N/A',
            url: r.productUrl,
            imageUrl: r.imageUrl,
          }));

          // ----- 6. Table -----
          // Column widths sum to 226 mm (fits landscape 281 mm with 8 mm margins).
          autoTable(doc, {
            startY: 32,
            margin: {
              top: 32,
              right: sideMargin,
              bottom: sideMargin,
              left: sideMargin,
            },
            showHead: 'everyPage',
            rowPageBreak: 'avoid',
            head: [
              [
                'Фото',
                'Артикул',
                'Наименование (ссылка)',
                'Характеристики',
                'Опт. цена (Нал.)',
                'Опт. цена (Рас.сче.)',
                'Квант (кор.)',
              ],
            ],
            body: body.map((b) => [
              '', // image column — drawn via didDrawCell
              b.artical,
              b.name,
              b.specs,
              b.price,
              b.priceViaBankT,
              b.minimumAllowed,
            ]),
            styles: {
              font: fontLoaded ? PDF_FONT_NAME : 'helvetica',
              fontSize: 8,
              cellPadding: 2,
              valign: 'middle',
              halign: 'center',
              overflow: 'linebreak',
            },
            headStyles: {
              font: fontLoaded ? PDF_FONT_NAME : 'helvetica',
              fontStyle: 'bold',
              fillColor: [40, 40, 40],
              textColor: 255,
              halign: 'center',
              valign: 'middle',
            },
            bodyStyles: { minCellHeight: 32, valign: 'middle' },
            columnStyles: {
              0: { cellWidth: 40, halign: 'center' }, // Фото (user)
              1: { cellWidth: 22, halign: 'center' }, // Артикул
              2: { cellWidth: 45, halign: 'center' }, // Наименование (user)
              3: { cellWidth: 45, halign: 'left' }, // Характеристики (user)
              4: { cellWidth: 24, halign: 'right' }, // Цена (Нал.)
              5: { cellWidth: 26, halign: 'right' }, // Цена (Рас.сче.)
              6: { cellWidth: 24, halign: 'center' }, // Квант
            },
            didParseCell: (data) => {
              if (data.section !== 'body') return;
              if (data.column.index === 2) {
                data.cell.styles.textColor = [5, 99, 193];
              }
            },
            didDrawCell: (data) => {
              if (data.section !== 'body') return;
              const row = body[data.row.index];
              if (!row) return;

              // Clickable name → product page
              if (data.column.index === 2 && row.url) {
                doc.link(
                  data.cell.x,
                  data.cell.y,
                  data.cell.width,
                  data.cell.height,
                  { url: row.url },
                );
              }

              // Image cell — guarded, clipped, centered
              if (data.column.index === 0) {
                if (!row.imageUrl) return;
                const dataUrl = imageDataMap.get(row.imageUrl);
                if (!dataUrl) return; // fetch failed / not an image → leave blank

                const cw = Number(data.cell.width);
                const ch = Number(data.cell.height);
                if (!cw || !ch || cw <= 4 || ch <= 4) return; // safety guard

                const size = Math.min(cw - 4, ch - 4, 22);
                if (size < 8) return; // too small to be useful

                const x = data.cell.x + (cw - size) / 2;
                const y = data.cell.y + (ch - size) / 2;

                try {
                  const fmt = dataUrl.includes('image/png') ? 'PNG' : 'JPEG';
                  doc.addImage(dataUrl, fmt, x, y, size, size);
                } catch (e) {
                  console.warn('addImage failed for', row.imageUrl, e);
                }
              }
            },
          });

          // ----- 7. Save -----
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
