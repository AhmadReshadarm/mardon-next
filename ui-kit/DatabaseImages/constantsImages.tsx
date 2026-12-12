// import { Button, Image as ImageComp } from 'antd';
// import { CopyOutlined, EditOutlined } from '@ant-design/icons';
// import { ColumnsType } from 'antd/lib/table';
// import { imageFallback } from 'common/constants';
// import { handleImageDelete, handleSelectedImage } from './helpers';
// import styles from './products.module.scss';
// import { AppDispatch } from 'redux/store';
// import { openSuccessNotification } from 'common/helpers/openSuccessNotidication.helper';
// import { openErrorNotification } from 'common/helpers';
// import ActionButtons from 'components/admin/generalComponents/ActionButtons';

// export interface ImageProp {
//   id?: string;
//   filename?: string;
//   originalName?: string;
//   mimeType?: string;
//   size?: number;
//   slideNum?: number;
//   dispatch: AppDispatch;
//   isProducts: boolean;
//   setOpen: any;
//   prodcutVariantIndex: number;
//   offset: number;
// }

// export const columnsImages: ColumnsType<ImageProp> = [
//   {
//     title: 'Изображения',
//     dataIndex: 'images',
//     render: (_, record) => {
//       return (
//         <ImageComp
//           className={styles.productsTable__contentStyle}
//           src={`/api/images/${record.filename}`}
//           fallback={imageFallback}
//         />
//       );
//     },
//     width: '10%',
//   },
//   {
//     title: 'Имя',
//     dataIndex: 'originalName',
//     width: '25%',
//   },
//   {
//     title: 'URL',
//     dataIndex: 'url',
//     width: '30%',
//   },
//   {
//     title: 'Действия',
//     render: (_, record) => {
//       return (
//         <>
//           <ActionButtons
//             id={record.filename as string}
//             handleDelete={() =>
//               handleImageDelete(
//                 record.filename!,
//                 record.dispatch,
//                 record.offset,
//               )
//             }
//             option={'images'}
//             title="Изображения"
//           />

//           <Button
//             type="default"
//             shape="circle"
//             style={{ marginLeft: '10px' }}
//             icon={<CopyOutlined />}
//             onClick={() => {
//               if (!navigator?.clipboard) {
//                 console.warn('Clipboard not supported');
//                 openErrorNotification('Буфер обмена не поддерживается');
//                 return false;
//               }
//               navigator.clipboard.writeText(`/api/images/${record.filename}`);
//               openSuccessNotification('URL скопирован');
//             }}
//           />
//           <Button
//             type="default"
//             shape="circle"
//             icon={<EditOutlined />}
//             style={{ marginLeft: '10px' }}
//             onClick={() =>
//               handleSelectedImage(
//                 record.filename!,
//                 record.isProducts,
//                 record.dispatch,
//                 record.prodcutVariantIndex,
//                 record.setOpen,
//                 record.slideNum,
//               )
//             }
//           />
//         </>
//       );
//     },
//     width: '10%',
//   },
// ];

// ==================================================================================
//                              👆 Old code
// ==================================================================================

import { Button, Image as ImageComp } from 'antd';
import { CopyOutlined, EditOutlined } from '@ant-design/icons';
import { ColumnsType } from 'antd/lib/table';
import { imageFallback } from 'common/constants';
import { handleImageDelete, handleSelectedImage } from './helpers';
import styles from './products.module.scss';
import { AppDispatch } from 'redux/store';
import { openSuccessNotification } from 'common/helpers/openSuccessNotidication.helper';
import { openErrorNotification } from 'common/helpers';
import ActionButtons from 'components/admin/generalComponents/ActionButtons';

export interface ImageProp {
  id?: string;
  filename?: string;
  originalName?: string;
  mimeType?: string;
  size?: number;
  slideNum?: number;
  dispatch: AppDispatch;
  isProducts: boolean;
  setOpen: any;
  prodcutVariantIndex: number;
  offset: number;
  compressedCount?: number; // ← new
}

export const columnsImages: ColumnsType<ImageProp> = [
  {
    title: 'Изображения',
    dataIndex: 'images',
    render: (_, record) => {
      return (
        <ImageComp
          className={styles.productsTable__contentStyle}
          src={`/api/images/${record.filename}`}
          fallback={imageFallback}
        />
      );
    },
    width: '10%',
  },
  {
    title: 'Имя',
    dataIndex: 'originalName',
    width: '22%',
  },
  {
    title: 'URL',
    dataIndex: 'url',
    width: '25%',
  },
  {
    // NEW — column of counted variants; the actual list lives in the
    // expandable sub-row rendered by the table.
    title: 'Сжатые',
    dataIndex: 'compressedCount',
    key: 'compressedCount',
    align: 'center',
    width: '10%',
    render: (count: number | undefined) => {
      const value = count ?? 0;
      if (value === 0) {
        return <span className={styles.compressedEmpty}>—</span>;
      }
      return (
        <span className={styles.compressedBadge} title="Открыть строку">
          {value}
        </span>
      );
    },
  },
  {
    title: 'Действия',
    render: (_, record) => {
      return (
        <>
          <ActionButtons
            id={record.filename as string}
            handleDelete={() =>
              handleImageDelete(
                record.filename!,
                record.dispatch,
                record.offset,
              )
            }
            option={'images'}
            title="Изображения"
          />

          <Button
            type="default"
            shape="circle"
            style={{ marginLeft: '10px' }}
            icon={<CopyOutlined />}
            onClick={() => {
              if (!navigator?.clipboard) {
                console.warn('Clipboard not supported');
                openErrorNotification('Буфер обмена не поддерживается');
                return false;
              }
              navigator.clipboard.writeText(`/api/images/${record.filename}`);
              openSuccessNotification('URL скопирован');
            }}
          />
          <Button
            type="default"
            shape="circle"
            icon={<EditOutlined />}
            style={{ marginLeft: '10px' }}
            onClick={() =>
              handleSelectedImage(
                record.filename!,
                record.isProducts,
                record.dispatch,
                record.prodcutVariantIndex,
                record.setOpen,
                record.slideNum,
              )
            }
          />
        </>
      );
    },
    width: '10%',
  },
];
