// import { UploadOutlined } from '@ant-design/icons';
// import { Button, Progress, Upload } from 'antd';
// import { useUploadImage } from 'common/hooks/useUploadImage';
// import styled from 'styled-components';

// interface Props {
//   fileList: any[];
//   isProduct?: boolean;
//   slideNum?: number;
// }

// const ImageUpload = ({ fileList, isProduct, slideNum }: Props) => {
//   const { uploadImage, progress, setCatalogUpload, handleRemoveImage } =
//     useUploadImage(slideNum);

//   return (
//     <>
//       <Upload
//         listType="picture"
//         customRequest={uploadImage}
//         fileList={fileList}
//         onRemove={handleRemoveImage}
//       >
//         <Wrapper>
//           {(isProduct || fileList.length < 1) && (
//             <Button
//               onClick={() =>
//                 setCatalogUpload(!isProduct && !slideNum ? true : false)
//               }
//               id="uploadBtn"
//               icon={<UploadOutlined />}
//             >
//               Загрузить
//             </Button>
//           )}
//         </Wrapper>
//       </Upload>
//       {progress > 0 && <Progress percent={progress} />}
//     </>
//   );
// };

// const Wrapper = styled.div`
//   display: flex;
//   flex-direction: column;
//   align-items: flex-start;
//   justify-content: flex-start;
//   gap: 10px;
// `;

// export default ImageUpload;

import { UploadOutlined } from '@ant-design/icons';
import { Progress, Upload } from 'antd';
import { useUploadImage } from 'common/hooks/useUploadImage';
import { useEffect, useMemo } from 'react';
import styles from 'components/admin/categories/categories.module.scss';

interface Props {
  fileList: any[];
  isProduct?: boolean;
  slideNum?: number;
}

const ImageUpload = ({ fileList, isProduct, slideNum }: Props) => {
  const { uploadImage, progress, setCatalogUpload, handleRemoveImage } =
    useUploadImage(slideNum);

  // ── Single image unless explicitly multi (`isProduct`) ──
  //    Categories and slides accept exactly ONE image; products can have many.
  const isMultiImage = !!isProduct;
  const displayList = isMultiImage ? fileList : fileList.slice(0, 1);
  const canUpload = isMultiImage || displayList.length < 1;

  return (
    <>
      <div className={styles.imageGrid}>
        {displayList.map((file, idx) => (
          <ImageTile
            key={file?.name || `img-${idx}`}
            file={file}
            onRemove={() => handleRemoveImage({ name: file?.name })}
          />
        ))}

        {canUpload && (
          <Upload
            customRequest={uploadImage}
            showUploadList={false}
            accept="image/*"
          >
            <button
              type="button"
              className={styles.imageUploadCell}
              onClick={() =>
                setCatalogUpload(!isProduct && !slideNum ? true : false)
              }
              aria-label="Загрузить изображение"
            >
              <UploadOutlined />
              <span>Загрузить</span>
            </button>
          </Upload>
        )}
      </div>
      {progress > 0 && <Progress percent={progress} />}
    </>
  );
};

interface TileProps {
  file: any;
  onRemove: () => void;
}

const ImageTile = ({ file, onRemove }: TileProps) => {
  const previewSrc = useMemo(() => {
    if (file?.url) return file.url;
    if (file?.thumbUrl) return file.thumbUrl;
    if (file?.originFileObj instanceof File) {
      return URL.createObjectURL(file.originFileObj);
    }
    return '';
  }, [file?.url, file?.thumbUrl, file?.originFileObj]);

  useEffect(() => {
    return () => {
      if (previewSrc && previewSrc.startsWith('blob:')) {
        URL.revokeObjectURL(previewSrc);
      }
    };
  }, [previewSrc]);

  return (
    <div className={styles.imageTile}>
      {previewSrc ? (
        <img
          src={previewSrc}
          alt={file?.name || 'Изображение категории'}
          className={styles.imageTile__img}
          draggable={false}
        />
      ) : null}
      <button
        type="button"
        className={styles.imageTile__remove}
        onClick={onRemove}
        aria-label={`Удалить ${file?.name || 'изображение'}`}
      >
        ×
      </button>
    </div>
  );
};

export default ImageUpload;
