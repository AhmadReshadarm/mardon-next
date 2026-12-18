import {
  deleteProduct,
  fetchProducts,
  createProduct,
  editProduct,
} from 'redux/slicers/productsSlicer';
import { AppDispatch } from 'redux/store';
import {
  hasWhiteSpace,
  navigateTo,
  openErrorNotification,
} from '../../../common/helpers';
import { NextRouter } from 'next/router';
import { Page, paths } from 'routes/constants';
import { TableProps } from 'antd';
import { DataType } from 'common/interfaces/data-type.interface';
import {
  Category,
  ParameterProduct,
  Product,
  ProductResponse,
  ProductVariant,
} from 'swagger/services';
import { Dispatch, SetStateAction } from 'react';
import cloneDeep from 'lodash/cloneDeep';
import { ManageProductFields } from './ManageProductsFields.enum';
import { createImage } from 'redux/slicers/imagesSlicer';
import { onLocationChange } from 'components/store/catalog/helpers';
import { fetchProductsInExcelFile } from 'redux/slicers/store/catalogSlicer';
import { unwrapResult } from '@reduxjs/toolkit';
const handleDeleteProduct =
  (id: string, dispatch: AppDispatch, setVisible: any, offset: number) =>
  async () => {
    const handleLocationChange = onLocationChange(dispatch);
    const isSaved: any = await dispatch(deleteProduct(id));
    if (!isSaved.error) {
      dispatch(
        fetchProducts({
          offset: String(offset),
          limit: '12',
        }),
      );
      setVisible((prev) => !prev);
    }
    handleLocationChange();
  };

const handleDataConvertation = (
  form,
  imagesMap: Object,
  parameterProducts: ParameterProduct[],
  variantsLength: number,
  variantsUIArray: [{ id: number }],
) => {
  const newForm = { ...form };
  newForm.price = Number.parseInt(newForm.price, 10);
  newForm.available && (newForm.available = JSON.parse(newForm.available));
  newForm.parameterProducts = (parameterProducts || []).map(
    (parameterProduct) => ({
      parameterId: parameterProduct.parameter?.id,
      value: parameterProduct.value,
    }),
  );

  const productVariants: any[] = [];

  for (let index = 0; index < variantsLength; index++) {
    const variantId = variantsUIArray[index].id;
    // const id: string = form[`id[${index}]`];
    const id: string = form[`id[${variantsUIArray[index].id}]`];
    const price: number = form[`${ManageProductFields.Price}[${variantId}]`];
    const oldPrice: number =
      form[`${ManageProductFields.OldPrice}[${variantId}]`];
    const artical: string =
      form[`${ManageProductFields.Artical}[${variantId}]`];
    const minimumAllowedOrder: number =
      form[`${ManageProductFields.minimumAllowedOrder}[${variantId}]`];
    const available: boolean =
      form[`${ManageProductFields.Available}[${variantId}]`];
    const color: number = form[`${ManageProductFields.Color}[${variantId}]`];
    const payload = {
      id,
      price,
      oldPrice,
      // wholeSalePrice,
      artical,
      minimumAllowedOrder,
      available,
      color,
      images: null,
    };
    const images = imagesMap[variantId];

    if (images?.length) {
      const imageNameArray = images.map((image) => {
        return image.url.split('/api/images/')[1];
      });

      payload.images = imageNameArray.join(', ');
    }

    productVariants.push(payload);
  }

  newForm.productVariants = productVariants;
  newForm.avrgRating = 0;
  newForm.reviewCount = 0;
  newForm.questionCount = 0;

  return newForm;
};

const checkForEmptyColorFieldInVariant = (variants: ProductVariant[]) => {
  let isEmpty = false;
  let emptyVariant;
  variants.map((variant) => {
    if (!variant.color) {
      isEmpty = true;
      emptyVariant = variant;
    }
  });
  return { isEmpty, emptyVariant };
};
const checkForNoImageInVariant = (productVariants: ProductVariant[]) => {
  let isEmpty = false;
  let emptyVariant;
  productVariants.map((variant, index) => {
    if (variant.images == null) {
      isEmpty = true;
      emptyVariant = variant;
    }
  });
  return { isEmpty, emptyVariant };
};

// 👇 Scroll to element + red outline highlight
const scrollAndHighlightElement = (element: HTMLElement | null) => {
  if (!element || typeof window === 'undefined') return;

  element.scrollIntoView({ behavior: 'smooth', block: 'center' });

  const prevOutline = element.style.outline;
  const prevBorderRadius = element.style.borderRadius;
  const prevTransition = element.style.transition;

  element.style.outline = '2px solid #ff4d4f';
  element.style.borderRadius = '4px';
  element.style.transition = 'outline 0.3s ease';

  setTimeout(() => {
    element.style.outline = prevOutline;
    element.style.borderRadius = prevBorderRadius;
    element.style.transition = prevTransition;
  }, 3000);
};

// 👇 Scroll to a form field by its name (wraps the .ant-form-item)
const scrollToField = (fieldName: string) => {
  if (typeof window === 'undefined') return;

  const selectors = [`[id="${fieldName}"]`, `[id="id_${fieldName}"]`];
  for (const selector of selectors) {
    const input = document.querySelector(selector) as HTMLElement | null;
    if (input) {
      const formItem = input.closest('.ant-form-item') as HTMLElement | null;
      if (formItem) {
        scrollAndHighlightElement(formItem);
        return;
      }
    }
  }
};

// 👇 Scroll to a variant's form section and outline every one of its fields
const scrollToVariant = (variantUIId: number) => {
  if (typeof window === 'undefined') return;

  const inputs = document.querySelectorAll(`[id$="[${variantUIId}]"]`);
  if (!inputs.length) return;

  const formItems = new Set<HTMLElement>();
  inputs.forEach((input) => {
    const item = (input as HTMLElement).closest(
      '.ant-form-item',
    ) as HTMLElement | null;
    if (item) formItems.add(item);
  });

  const first = Array.from(formItems)[0];
  if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });

  formItems.forEach((item) => {
    item.style.outline = '2px solid #ff4d4f';
    item.style.borderRadius = '4px';
    setTimeout(() => {
      item.style.outline = '';
      item.style.borderRadius = '';
    }, 3000);
  });
};

//    Returns an error message string when invalid, or null when valid.
const validateProductTitle = (
  title: string,
  productVariants: ProductVariant[],
): string | null => {
  const productTitle = (title || '').trim();

  // 1) Max 70 characters (always enforced)
  if (productTitle.length > 70) {
    return `Название товара не должно превышать 70 символов (сейчас: ${productTitle.length})`;
  }

  // 2) Suffix check — ONLY when at least one variant has a real artical.
  //    If every variant's artical is "-" (or empty), the title is free-form
  //    and the user can just write the product name, no (… | …) suffix.
  const allArticals = productVariants.map((v) => (v.artical || '').trim());
  const hasRealArtical = allArticals.some((a) => a !== '-' && a !== '');

  if (!hasRealArtical) return null;

  // CODE = letters (Latin AND/OR Cyrillic) + hyphen + digits
  //        e.g. ST-4884, Д-790, K-130, C-16, С-22
  //        "-" is allowed as a placeholder for a variant without artical.
  //        Accepts regular hyphen "-" and non-breaking hyphen "‑" (U+2011).
  const codeSuffixMatch = productTitle.match(/\(([^()]*)\)$/);
  const titleCodes = codeSuffixMatch
    ? codeSuffixMatch[1]
        .split('|')
        .map((code) => code.trim())
        .filter(Boolean)
    : [];

  const isValidCode = (code: string) =>
    code === '-' || /^[A-Za-zА-Яа-яЁё]+[-‑]\d+$/.test(code);

  if (
    !codeSuffixMatch ||
    !titleCodes.length ||
    !titleCodes.every(isValidCode)
  ) {
    return 'Название товара должно заканчиваться на (Артикул) или (Артикул | Артикул), например: (ST-4884), (Д-790 | Д-791), (K-130), (C-16 | С-22), или (-) если артикула нет';
  }

  // 3) Number of codes in the title must match number of variants
  if (titleCodes.length !== productVariants.length) {
    return `Количество артикулов в названии (${titleCodes.length}) должно совпадать с количеством вариантов товара (${productVariants.length})`;
  }

  return null;
};

const handleFormSubmitProduct =
  (
    router: NextRouter,
    dispatch: AppDispatch,
    imagesMap: Object,
    parameterProducts: ParameterProduct[],
    variantsLength: number,
    // desc: string,
    variantsUIArray: any,
  ) =>
  async (form) => {
    // form.desc = desc;

    if (!form[ManageProductFields.Category]) {
      scrollToField(ManageProductFields.Category);
      openErrorNotification('Выберите категорию товара');
      return;
    }
    const convertedForm = handleDataConvertation(
      form,
      imagesMap,
      parameterProducts,
      variantsLength,
      variantsUIArray,
    );

    const titleError = validateProductTitle(
      form[ManageProductFields.Name],
      convertedForm.productVariants,
    );
    // if (titleError) {
    //   scrollToField(ManageProductFields.Name);
    //   openErrorNotification(titleError);
    //   return;
    // }

    if (hasWhiteSpace(form.url)) {
      scrollToField(ManageProductFields.Url);
      openErrorNotification(
        'В URL-адресе не допускается использование пробелов.',
      );
      return;
    }

    const keywords =
      form[ManageProductFields.Keywords]
        ?.split(',')
        .map((keyword: string) => keyword.trim())
        .filter(Boolean) || [];

    if (keywords.length < 10) {
      scrollToField(ManageProductFields.Keywords);
      openErrorNotification(
        'Введите не менее 10 ключевых слов, разделенных запятой',
      );
      return;
    }

    if (!form[ManageProductFields.Tags]?.length) {
      scrollToField(ManageProductFields.Tags);
      openErrorNotification('Выберите хотя бы один тег');
      return;
    }

    if (convertedForm.productVariants.length == 0) {
      if (typeof window !== 'undefined') {
        const addBtn = Array.from(document.querySelectorAll('button')).find(
          (btn) => btn.textContent?.includes('Добавить вариант'),
        ) as HTMLElement | undefined;
        scrollAndHighlightElement(addBtn || null);
      }
      openErrorNotification('Установить вариант товара');
      return;
    }

    const noImageCheck = checkForNoImageInVariant(
      convertedForm.productVariants,
    );
    if (noImageCheck.isEmpty) {
      const emptyIndex = convertedForm.productVariants.indexOf(
        noImageCheck.emptyVariant,
      );
      const uiVariantId = variantsUIArray[emptyIndex]?.id;
      if (uiVariantId !== undefined) scrollToVariant(uiVariantId);

      openErrorNotification(
        `Загрузите изображение или выберите его из базы данных. артикул товар ${noImageCheck.emptyVariant.artical}`,
      );
      return;
    }

    if (convertedForm.productVariants[0].price == undefined) {
      if (variantsUIArray[0]?.id !== undefined) {
        scrollToField(`${ManageProductFields.Price}[${variantsUIArray[0].id}]`);
      }
      openErrorNotification('Установить цену товара');
      return;
    }

    const noColorCheck = checkForEmptyColorFieldInVariant(
      convertedForm.productVariants,
    );
    if (noColorCheck.isEmpty) {
      const emptyIndex = convertedForm.productVariants.indexOf(
        noColorCheck.emptyVariant,
      );
      const uiVariantId = variantsUIArray[emptyIndex]?.id;
      if (uiVariantId !== undefined) scrollToVariant(uiVariantId);
      openErrorNotification(
        `Выберите цвет для ${
          checkForEmptyColorFieldInVariant(convertedForm.productVariants)
            .emptyVariant.artical
        }`,
      );
      return;
    }

    if (router.query.id) {
      const isSaved: any = await dispatch(
        editProduct({
          ...convertedForm,
          id: router.query.id,
        }),
      );

      if (!isSaved.error) {
        navigateTo(router, Page.ADMIN_PRODUCTS)();
      }

      return;
    }

    const isSaved: any = await dispatch(createProduct(convertedForm));

    if (!isSaved.error) {
      navigateTo(router, Page.ADMIN_PRODUCTS)();
    }
  };

const handleRedirectProducts = (id: string, router: NextRouter) => () => {
  router.push(`${paths[Page.ADMIN_PRODUCTS]}/${id}`);
};

const handleTableChange: TableProps<DataType>['onChange'] = (
  pagination,
  filters,
  sorter,
  extra,
) => {
  // console.log('params', pagination, filters, sorter, extra);
};

const multipleItemsConverter = (items) => {
  return items?.map((item) => item.id);
};

const imagesConverter = (images) => {
  const imagesArray = images?.split(',');

  const imagesUrlArray = imagesArray?.map((image, index) => {
    const newImage = {
      name: image.trim(),
      url: `/api/images/${image.trim()}`,
      uid: index,
    };
    return newImage;
  });

  return imagesUrlArray;
};

const initialValuesConverter = (product: Product, variants: any[]) => {
  const newProduct: any & Product = { ...product };
  newProduct.category = newProduct.category?.id;
  newProduct.tags = multipleItemsConverter(newProduct.tags);

  for (let index = 0; index < product?.productVariants?.length!; index++) {
    // const variant = product.productVariants![index];
    const dbVariant: any = product.productVariants?.[index];
    if (!dbVariant) return;
    // ------------
    const variantId = variants[index].id;

    newProduct[`id[${variantId}]`] = dbVariant.id;
    newProduct[`${ManageProductFields.Price}[${variantId}]`] = dbVariant.price;
    newProduct[`${ManageProductFields.OldPrice}[${variantId}]`] =
      dbVariant.oldPrice;
    newProduct[`${ManageProductFields.Artical}[${variantId}]`] =
      dbVariant.artical;
    newProduct[`${ManageProductFields.minimumAllowedOrder}[${variantId}]`] =
      dbVariant.minimumAllowedOrder;
    newProduct[`${ManageProductFields.Available}[${variantId}]`] =
      dbVariant.available;
    newProduct[`${ManageProductFields.Color}[${variantId}]`] =
      dbVariant.color?.id;
    // newProduct[variantId] = imagesConverter(dbVariant.images);
  }

  return newProduct;
};

const handleParameterChange =
  (
    index: number,
    setParameterProducts: Dispatch<SetStateAction<ParameterProduct[]>>,
  ) =>
  (e) => {
    setParameterProducts((prev) => {
      const parameterProducts = cloneDeep(prev);

      parameterProducts[index].value = e.target.value;

      return parameterProducts;
    });
  };

const handleCategoryChange =
  (
    categories: Category[],
    setCurCategory: Dispatch<SetStateAction<Category | undefined>>,
    setParameterProducts: Dispatch<SetStateAction<ParameterProduct[]>>,
  ) =>
  (id: string) => {
    const category = categories.find((category) => category.id === id)!;
    setCurCategory(category);
    setParameterProducts(
      category?.parameters?.map((parameter) => ({
        parameter: parameter,
        value: '',
      }))!,
    );
  };

async function uploadImage(file, dispatch) {
  const config = {
    headers: { 'content-type': 'multipart/form-data' },
  };

  const image = await dispatch(
    createImage({
      config,
      file,
    }),
  );

  return new Promise((resolve, reject) => {
    resolve({ data: { link: `/api/images/${image.payload}` } });
  });
}

// ------------------------------- download products as excel file ---------------------

// const handleProductDownloadInExcel = (
//   dispatch,
//   setLoadingData,
//   ExcelJs,
//   seLoadingProgress,
//   payload,
// ) => {
//   setLoadingData(true);

//   dispatch(fetchProductsInExcelFile(payload))
//     .then(unwrapResult)
//     .then((response: ProductResponse) => {
//       if (!response.rows || !Array.isArray(response.rows)) {
//         console.error(
//           'Error: Products data is missing or not in the expected format.',
//           response,
//         );
//         setLoadingData(false);
//         return;
//       }

//       const workBook = new ExcelJs.Workbook();
//       const sheet = workBook.addWorksheet('subscribers');

//       // 3 pairs: artical - price - new price - artical - price - new price - artical - price - new price
//       sheet.columns = [
//         { header: 'Артикул', key: 'artical1', width: 18 },
//         { header: 'Цена', key: 'price1', width: 10 },
//         { header: 'Новая цена', key: 'newPrice1', width: 12 },
//         { header: 'Артикул', key: 'artical2', width: 18 },
//         { header: 'Цена', key: 'price2', width: 10 },
//         { header: 'Новая цена', key: 'newPrice2', width: 12 },
//         { header: 'Артикул', key: 'artical3', width: 18 },
//         { header: 'Цена', key: 'price3', width: 10 },
//         { header: 'Новая цена', key: 'newPrice3', width: 12 },
//       ];

//       sheet.properties.defaultRowHeight = 20;

//       // A4 print settings
//       sheet.pageSetup = {
//         paperSize: 9, // A4
//         orientation: 'portrait',
//         fitToPage: true,
//         fitToWidth: 1,
//         fitToHeight: 0,
//         horizontalCentered: true,
//         margins: {
//           left: 0.3,
//           right: 0.3,
//           top: 0.4,
//           bottom: 0.4,
//           header: 0.2,
//           footer: 0.2,
//         },
//       };

//       const headerRow = sheet.getRow(1);
//       headerRow.font = { bold: true, size: 10 };
//       headerRow.alignment = {
//         vertical: 'middle',
//         horizontal: 'left',
//         wrapText: true,
//       };
//       headerRow.height = 24;

//       const cleanArtical = (artical?: string) => {
//         if (!artical) return '';
//         return artical.includes('|')
//           ? artical.split('|')[0].toLocaleUpperCase()
//           : artical.toLocaleUpperCase();
//       };

//       const formatPrice = (price?: string | number) =>
//         price ? `${price} ₽` : 'N/A';

//       // 1. Flatten all variants into a single array
//       const allVariants: ProductVariant[] = [];
//       response.rows.forEach((row) => {
//         if (row?.productVariants) {
//           allVariants.push(...row.productVariants);
//         }
//       });

//       const totalItems = allVariants.length;
//       // Calculate how many items fit in one column (round up to ensure all items are included)
//       const itemsPerColumn = Math.ceil(totalItems / 3);

//       const generateExcelRows = async () => {
//         for (let i = 0; i < itemsPerColumn; i++) {
//           // Update progress
//           const progress = Math.floor((i * 100) / itemsPerColumn);
//           seLoadingProgress(progress);

//           // Get items for each column based on the offset
//           const v1 = allVariants[i];
//           const v2 = allVariants[i + itemsPerColumn];
//           const v3 = allVariants[i + itemsPerColumn * 2];

//           const rowData = {
//             artical1: v1 ? cleanArtical(v1.artical) : '',
//             price1: v1 ? formatPrice(v1.price) : '',
//             newPrice1: '', // Left empty for manual entry

//             artical2: v2 ? cleanArtical(v2.artical) : '',
//             price2: v2 ? formatPrice(v2.price) : '',
//             newPrice2: '', // Left empty for manual entry

//             artical3: v3 ? cleanArtical(v3.artical) : '',
//             price3: v3 ? formatPrice(v3.price) : '',
//             newPrice3: '', // Left empty for manual entry
//           };

//           const row = sheet.addRow(rowData);
//           row.alignment = {
//             vertical: 'middle',
//             horizontal: 'left',
//             wrapText: true,
//           };
//         }

//         try {
//           const data = await workBook.xlsx.writeBuffer();
//           const blob = new Blob([data], {
//             type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
//           });
//           const url = window.URL.createObjectURL(blob);
//           const anchor = document.createElement('a');
//           anchor.href = url;
//           anchor.download = `${new Date().toISOString().split('T')[0]}.xlsx`;
//           anchor.click();
//           window.URL.revokeObjectURL(url);

//           seLoadingProgress(100);
//           setLoadingData(false);
//           seLoadingProgress(0);
//         } catch (error) {
//           console.log(error);
//           setLoadingData(false);
//         }
//       };

//       generateExcelRows();
//     })
//     .catch((error) => {
//       console.log(error);
//       setLoadingData(false);
//     });
// };

const handleProductDownloadInExcel = (
  dispatch,
  setLoadingData,
  ExcelJs,
  setLoadingProgress,
  payload,
) => {
  setLoadingData(true);
  dispatch(fetchProductsInExcelFile(payload))
    .then(unwrapResult)
    .then((response: ProductResponse) => {
      setLoadingData(true);
      if (!response.rows || !Array.isArray(response.rows)) {
        console.error(
          'Error: Products data is missing or not in the expected format.',
          response,
        );
        return; // Exit the function to prevent further errors
      }

      let workBook = new ExcelJs.Workbook();
      const sheet = workBook.addWorksheet('subscribers');
      sheet.columns = [
        { header: 'ID', key: 'id', width: 10 },
        { header: 'Наименование товара', key: 'name', width: 40 },
        { header: 'Артикул товара', key: 'artical', width: 20 },
        { header: 'Цена', key: 'price', width: 10 },
        { header: 'Ссылка на товара', key: 'link', width: 55 },
        { header: 'Изображение', key: 'image', width: 15 },
      ];
      sheet.getRow(1).alignment = {
        vertical: 'middle',
        horizontal: 'center',
        wrapText: true,
      };
      sheet.properties.defaultRowHeight = 70;

      let counter = 0;
      let progress = 0;
      const productIteration = async () => {
        if (counter < response.rows!.length) {
          progress = Math.floor((counter * 100) / response.rows!.length);
          setLoadingProgress(progress);

          await Promise.all(
            response.rows![counter]?.productVariants!?.map(
              async (variant: ProductVariant) => {
                const images = variant.images ? variant.images.split(', ') : [];

                const responseImage = await fetch(
                  `https://nbhoz.ru/api/images/compress/${
                    images[0]
                  }?qlty=1&width=${80}&height=${80}&lossless=false`,
                );

                const buffer = await responseImage.arrayBuffer();
                const imageId = workBook.addImage({
                  buffer: buffer,
                  extension: 'jpeg',
                });
                await sheet.addRow({
                  id: response.rows![counter]?.id,
                  name: response.rows![counter]?.name,
                  artical: variant.artical!.includes('|')
                    ? variant.artical!.split('|')[0].toLocaleUpperCase()
                    : variant.artical!.toLocaleUpperCase(),
                  price: variant.price ? `${variant.price} ₽` : 'N/A',
                  link: {
                    text: `https://nbhoz.ru/product/${
                      response.rows![counter]?.url
                    }`,
                    hyperlink: `https://nbhoz.ru/product/${
                      response.rows![counter]?.url
                    }`,
                  },
                });

                await sheet.addImage(imageId, {
                  tl: { col: 5, row: sheet.rowCount - 1 },
                  ext: { width: 80, height: 80 },
                  editAs: 'oneCell',
                });
                sheet.getRow(sheet.rowCount).alignment = {
                  vertical: 'middle',
                  horizontal: 'center',
                  wrapText: true,
                };
              },
            ),
          );

          counter = counter + 1;
          productIteration();
        } else {
          try {
            workBook.xlsx.writeBuffer().then((data) => {
              const blob = new Blob([data], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
              });
              const url = window.URL.createObjectURL(blob);
              const anchor = document.createElement('a');
              anchor.href = url;
              anchor.download = `${
                new Date().toISOString().split('T')[0]
              }.xlsx`;
              anchor.click();
              window.URL.revokeObjectURL(url);
            });
            setLoadingProgress(100);
            setLoadingData(false);
            setLoadingProgress(0);
          } catch (error) {
            console.log(error);
          }
        }
      };
      productIteration();
    })
    .catch((error) => {
      console.log(error);
    });
};

export {
  handleDeleteProduct,
  handleFormSubmitProduct,
  handleRedirectProducts,
  handleTableChange,
  initialValuesConverter,
  handleParameterChange,
  handleCategoryChange,
  uploadImage,
  handleProductDownloadInExcel,
  validateProductTitle,
};
