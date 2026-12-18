// import { UploadOutlined } from '@ant-design/icons';
// import { Button, Progress, Upload } from 'antd';
// import { useMultipleUploadImage } from 'common/hooks/useMultipleUploadImage';

// interface Props {
//   fileList: any[];
//   index: number;
//   isProduct?: boolean;
// }

// const MultipleImageUpload = ({ fileList, isProduct, index }: Props) => {
//   const { uploadImage, progress, handleRemoveImage } = useMultipleUploadImage(
//     index,
//   );

//   return (
//     <>
//       <Upload
//         listType="picture"
//         customRequest={uploadImage}
//         fileList={fileList}
//         onRemove={handleRemoveImage}
//       >
//         {(isProduct || fileList.length < 1) && (
//           <Button icon={<UploadOutlined />}> Загрузить</Button>
//         )}
//       </Upload>
//       {progress > 0 && <Progress percent={progress} />}
//     </>
//   );
// };

// export default MultipleImageUpload;

import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { UploadOutlined } from '@ant-design/icons';
import { Progress, Upload } from 'antd';
import { useEffect, useMemo } from 'react';
import { useMultipleUploadImage } from 'common/hooks/useMultipleUploadImage';
import styles from 'components/admin/products/products.module.scss';

interface Props {
  fileList: any[];
  index: number;
  isProduct?: boolean;
}

// Stable id for dnd-kit — matches what we pass to SortableContext
const getFileId = (file: any): string => String(file?.uid ?? file?.name ?? '');

const MultipleImageUpload = ({ fileList, isProduct, index }: Props) => {
  const { uploadImage, progress, handleRemoveImage, reorderImages } =
    useMultipleUploadImage(index);

  const sensors = useSensors(
    // distance:5 — tiny clicks don't start a drag, so the remove button
    // and image taps still work normally.
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = fileList.findIndex((f) => getFileId(f) === active.id);
    const newIndex = fileList.findIndex((f) => getFileId(f) === over.id);
    if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return;

    reorderImages(oldIndex, newIndex);
  };

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={fileList.map((f) => getFileId(f))}
          strategy={rectSortingStrategy}
        >
          <div className={styles.imageGrid}>
            {fileList.map((file, idx) => (
              <SortableImageItem
                key={getFileId(file) || `img-${idx}`}
                file={file}
                onRemove={() => handleRemoveImage({ name: file.name, index })}
              />
            ))}

            {(isProduct || fileList.length < 1) && (
              <Upload
                customRequest={uploadImage}
                showUploadList={false}
                accept="image/*"
              >
                <button
                  type="button"
                  className={styles.imageUploadCell}
                  aria-label="Загрузить изображение"
                >
                  <UploadOutlined />
                  <span>Загрузить</span>
                </button>
              </Upload>
            )}
          </div>
        </SortableContext>
      </DndContext>

      {progress > 0 && <Progress percent={progress} />}
    </>
  );
};

interface SortableItemProps {
  file: any;
  onRemove: () => void;
}

const SortableImageItem = ({ file, onRemove }: SortableItemProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: getFileId(file) });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 10 : 1,
  };

  // Preview src: prefer server url → antd thumbUrl → blob of raw file
  const previewSrc = useMemo(() => {
    if (file?.url) return file.url;
    if (file?.thumbUrl) return file.thumbUrl;
    if (file?.originFileObj instanceof File) {
      return URL.createObjectURL(file.originFileObj);
    }
    return '';
  }, [file?.url, file?.thumbUrl, file?.originFileObj]);

  // Revoke any blob URL we created, to avoid leaks on reorder/unmount
  useEffect(() => {
    return () => {
      if (previewSrc && previewSrc.startsWith('blob:')) {
        URL.revokeObjectURL(previewSrc);
      }
    };
  }, [previewSrc]);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={styles.imageTile}
      {...attributes}
      {...listeners}
    >
      {previewSrc ? (
        <img
          src={previewSrc}
          alt={file?.name || 'Изображение товара'}
          className={styles.imageTile__img}
          draggable={false}
        />
      ) : (
        <div className={styles.imageTile__placeholder}>
          <UploadOutlined />
        </div>
      )}

      <button
        type="button"
        className={styles.imageTile__remove}
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        onPointerDown={(e) => e.stopPropagation()}
        aria-label={`Удалить ${file?.name || 'изображение'}`}
      >
        ×
      </button>
    </div>
  );
};

export default MultipleImageUpload;
