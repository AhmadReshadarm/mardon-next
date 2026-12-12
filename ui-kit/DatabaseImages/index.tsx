// import color from 'components/store/lib/ui.colors';
// import styled from 'styled-components';
// import { useEffect, useState } from 'react';
// import { useAppDispatch, useAppSelector } from 'redux/hooks';
// import { clearImageDBList } from 'redux/slicers/imagesSlicer';
// import { fetchImages } from 'redux/slicers/imagesSlicer';
// import { Pagination, Table } from 'antd';
// import { ColumnGroupType, ColumnType } from 'antd/lib/table/interface';
// import { DataType } from 'common/interfaces/data-type.interface';
// import { columnsImages } from './constantsImages';
// import { emptyLoading } from 'common/constants';
// import { dumyDataLoader } from './dumyDataLoader';

// type Props = {
//   setOpen: any;
//   isOpen?: boolean;
//   prodcutVariantIndex?: number;
//   isProducts: boolean;
//   slideNum?: number;
// };

// const DatabaseImages = ({
//   setOpen,
//   isOpen,
//   prodcutVariantIndex,
//   isProducts,
//   slideNum,
// }: Props) => {
//   const dispatch = useAppDispatch();
//   const { imageListInDB, loading, paginationLength } = useAppSelector(
//     (state) => state.images,
//   );

//   const [currentPage, setCurrentPage] = useState(1);
//   const [pageSize, setPageSize]: [number, any] = useState(20);

//   useEffect(() => {
//     dispatch(
//       fetchImages({
//         offset: String(0),
//         limit: '20',
//       }),
//     );
//     return () => {
//       dispatch(clearImageDBList());
//     };
//   }, []);

//   const dataSource = imageListInDB?.map(({ id, filename, originalName }) => {
//     return {
//       key: id,
//       filename,
//       originalName,
//       url: `/api/images/${filename}`,
//       isProducts,
//       setOpen,
//       slideNum,
//       prodcutVariantIndex,
//       dispatch,
//       offset: pageSize,
//     };
//   }) as unknown as DataType[];
//   const [byFileName, setByFileName] = useState(false);
//   const fetchImagesWithSearch = (evt) => {
//     dispatch(
//       fetchImages({
//         offset: String(0),
//         limit: '20',
//         originalName: !byFileName ? evt.target.value : '',
//         filename: byFileName ? evt.target.value : '',
//       }),
//     );
//     return () => {
//       dispatch(clearImageDBList());
//     };
//   };

//   const dumyDataSource = emptyLoading.map((item, index) => {
//     return {
//       key: index,
//       index: String(index),
//     };
//   });

//   return (
//     <Contaienr style={{ display: isOpen ? 'flex' : 'none' }}>
//       <Wrapper>
//         <CloseBtn onClick={() => setOpen(false)}>
//           <svg
//             width="15"
//             height="15"
//             viewBox="0 0 21 22"
//             fill="none"
//             xmlns="http://www.w3.org/2000/svg"
//           >
//             <line
//               x1="1"
//               y1="-1"
//               x2="26.3541"
//               y2="-1"
//               transform="matrix(0.683484 -0.729965 0.681649 0.731679 1.52267 21.0312)"
//               stroke="black"
//               stroke-width="2"
//               stroke-linecap="round"
//             />
//             <line
//               x1="1"
//               y1="-1"
//               x2="26.3044"
//               y2="-1"
//               transform="matrix(0.680786 0.732483 -0.684345 0.729158 0.21875 1.03125)"
//               stroke="black"
//               stroke-width="2"
//               stroke-linecap="round"
//             />
//           </svg>
//         </CloseBtn>

//         {loading ? (
//           <TableWrapper>
//             <Table
//               scroll={{
//                 y: 768,
//               }}
//               columns={
//                 dumyDataLoader as (
//                   | ColumnGroupType<{ index: string }>
//                   | ColumnType<{ index: string }>
//                 )[]
//               }
//               pagination={false}
//               dataSource={dumyDataSource}
//             />
//           </TableWrapper>
//         ) : (
//           <TableWrapper>
//             <Table
//               scroll={{
//                 y: 768,
//               }}
//               columns={
//                 columnsImages as (
//                   | ColumnGroupType<DataType>
//                   | ColumnType<DataType>
//                 )[]
//               }
//               pagination={false}
//               dataSource={dataSource}
//             />
//           </TableWrapper>
//         )}
//         <FooterWrapper>
//           <div className="input-wrapper">
//             <input
//               className="image-search-input"
//               type="text"
//               placeholder={byFileName ? 'Имя файла' : 'Имя изображения'}
//               onChange={fetchImagesWithSearch}
//             />
//             <label className="image-seach-check-by-file-name">
//               <input
//                 onChange={() => setByFileName(!byFileName)}
//                 type="checkbox"
//               />
//               <span>Поиск по имени файла</span>
//             </label>
//           </div>

//           <Pagination
//             current={currentPage}
//             total={paginationLength}
//             pageSize={pageSize}
//             pageSizeOptions={[12, 24, 36, 50, 100]}
//             onChange={(current, pageSize) => {
//               setPageSize(pageSize);
//               setCurrentPage(current);
//               dispatch(
//                 fetchImages({
//                   offset: String((current - 1) * pageSize),
//                   limit: String(pageSize),
//                 }),
//               );
//               return () => {
//                 dispatch(clearImageDBList());
//               };
//             }}
//           />
//         </FooterWrapper>
//       </Wrapper>
//     </Contaienr>
//   );
// };

// const Contaienr = styled.div`
//   width: 100vw;
//   height: 100vh;
//   display: flex;
//   flex-direction: column;
//   justify-content: center;
//   align-items: center;
//   gap: 50px;
//   position: fixed;
//   top: 0;
//   left: 0;
//   background-color: #ffffff36;
//   z-index: 9;
// `;

// const Wrapper = styled.div`
//   width: 90%;
//   height: 95%;
//   display: flex;
//   flex-direction: column;
//   justify-content: flex-start;
//   align-items: flex-start;
//   gap: 40px;
//   background-color: ${color.textPrimary};
//   border-radius: 25px;
//   box-shadow: 0px 0px 10px -2px #000;
//   padding: 20px;
//   position: relative;
// `;

// const FooterWrapper = styled.div`
//   width: 100%;
//   display: flex;
//   flex-direction: row;
//   justify-content: space-between;
//   align-items: center;
//   .input-wrapper {
//     display: flex;
//     flex-direction: column;
//     align-items: flex-start;
//     justify-content: center;
//     gap: 10px;
//     .image-search-input {
//       width: 300px;
//       height: 50px;
//       padding: 5px 10px;
//       border-radius: 15px;
//       border: 1px solid #00000042;
//     }
//     .image-seach-check-by-file-name {
//       display: flex;
//       flex-direction: row;
//       justify-content: flex-start;
//       align-items: flex-start;
//       gap: 10px;
//     }
//   }
// `;

// const TableWrapper = styled.div`
//   width: 100%;
//   height: 100%;
//   min-height: 80vh;
//   overflow: hidden;
//   display: flex;
//   flex-direction: column;
//   align-items: center;
//   justify-content: flex-start;
//   .ant-table-body {
//     max-height: 700px !important;
//   }
// `;

// const CloseBtn = styled.span`
//   width: 50px;
//   height: 50px;
//   border-radius: 50%;
//   display: flex;
//   background-color: #ffffff;
//   box-shadow: 0px 0px 10px -2px #000;
//   flex-direction: row;
//   justify-content: center;
//   align-items: center;
//   position: absolute;
//   right: 0px;
//   top: 0px;
//   z-index: 9;
// `;

// export default DatabaseImages;

// =======================================================================================
//                                👆 Old code
// =======================================================================================

// import color from 'components/store/lib/ui.colors';
// import styled from 'styled-components';
// import { useEffect, useMemo, useState } from 'react';
// import { useAppDispatch, useAppSelector } from 'redux/hooks';
// import {
//   clearImageDBList,
//   fetchImages,
//   fetchAllCompressed,
//   deleteCompressedImage,
// } from 'redux/slicers/imagesSlicer';
// import { Pagination, Table, Tag, Popconfirm } from 'antd';
// import { ColumnGroupType, ColumnType } from 'antd/lib/table/interface';
// import { DataType } from 'common/interfaces/data-type.interface';
// import { columnsImages } from './constantsImages';
// import { emptyLoading } from 'common/constants';
// import { dumyDataLoader } from './dumyDataLoader';
// import { CompressedImageResponse } from 'swagger/services';

// type Props = {
//   setOpen: any;
//   isOpen?: boolean;
//   prodcutVariantIndex?: number;
//   isProducts: boolean;
//   slideNum?: number;
// };

// const DatabaseImages = ({
//   setOpen,
//   isOpen,
//   prodcutVariantIndex,
//   isProducts,
//   slideNum,
// }: Props) => {
//   const dispatch = useAppDispatch();
//   const {
//     imageListInDB,
//     loading,
//     paginationLength,
//     compressedList,
//     compressedLoading,
//     compressedSaving,
//   } = useAppSelector((state) => state.images);

//   const [currentPage, setCurrentPage] = useState(1);
//   const [pageSize, setPageSize]: [number, any] = useState(20);
//   const [byFileName, setByFileName] = useState(false);

//   useEffect(() => {
//     dispatch(fetchImages({ offset: '0', limit: '20' }));
//     // one shot — used for per-original variant counts + the expand panel
//     dispatch(fetchAllCompressed({ offset: '0', limit: '5000' }));
//     return () => {
//       dispatch(clearImageDBList());
//     };
//   }, []);

//   // Group compressed by originalName so each row reads O(1)
//   const compressedByOriginal = useMemo(() => {
//     const map = new Map<string, CompressedImageResponse[]>();
//     for (const c of compressedList) {
//       const arr = map.get(c.originalName) ?? [];
//       arr.push(c);
//       map.set(c.originalName, arr);
//     }
//     return map;
//   }, [compressedList]);

//   const dataSource = imageListInDB?.map(({ id, filename, originalName }) => {
//     return {
//       key: id,
//       filename,
//       originalName,
//       url: `/api/images/${filename}`,
//       isProducts,
//       setOpen,
//       slideNum,
//       prodcutVariantIndex,
//       dispatch,
//       offset: pageSize,
//       compressedCount: compressedByOriginal.get(filename!)?.length ?? 0,
//     };
//   }) as unknown as DataType[];

//   const fetchImagesWithSearch = (evt) => {
//     dispatch(
//       fetchImages({
//         offset: '0',
//         limit: '20',
//         originalName: !byFileName ? evt.target.value : '',
//         filename: byFileName ? evt.target.value : '',
//       }),
//     );
//   };

//   const dumyDataSource = emptyLoading.map((_, index) => ({
//     key: index,
//     index: String(index),
//   }));

//   return (
//     <Contaienr style={{ display: isOpen ? 'flex' : 'none' }}>
//       <Wrapper>
//         <CloseBtn onClick={() => setOpen(false)}>
//           <svg width="15" height="15" viewBox="0 0 21 22" fill="none">
//             <line
//               x1="1"
//               y1="-1"
//               x2="26.3541"
//               y2="-1"
//               transform="matrix(0.683484 -0.729965 0.681649 0.731679 1.52267 21.0312)"
//               stroke="black"
//               strokeWidth="2"
//               strokeLinecap="round"
//             />
//             <line
//               x1="1"
//               y1="-1"
//               x2="26.3044"
//               y2="-1"
//               transform="matrix(0.680786 0.732483 -0.684345 0.729158 0.21875 1.03125)"
//               stroke="black"
//               strokeWidth="2"
//               strokeLinecap="round"
//             />
//           </svg>
//         </CloseBtn>

//         <TableWrapper>
//           {loading ? (
//             <Table
//               scroll={{ y: 768 }}
//               columns={
//                 dumyDataLoader as (
//                   | ColumnGroupType<{ index: string }>
//                   | ColumnType<{ index: string }>
//                 )[]
//               }
//               pagination={false}
//               dataSource={dumyDataSource}
//             />
//           ) : (
//             <Table
//               scroll={{ y: 768 }}
//               columns={
//                 columnsImages as (
//                   | ColumnGroupType<DataType>
//                   | ColumnType<DataType>
//                 )[]
//               }
//               pagination={false}
//               dataSource={dataSource}
//               expandable={{
//                 expandedRowRender: (record: any) => (
//                   <VariantsPanel
//                     fileName={record.filename}
//                     variants={compressedByOriginal.get(record.filename) ?? []}
//                     loadingCompressed={compressedLoading}
//                     savingCompressed={compressedSaving}
//                     onDelete={(id) =>
//                       dispatch(
//                         deleteCompressedImage({
//                           id,
//                           originalName: record.filename,
//                         }),
//                       )
//                     }
//                   />
//                 ),
//                 rowExpandable: (record: any) => Boolean(record.filename),
//                 expandRowByClick: false,
//               }}
//             />
//           )}
//         </TableWrapper>

//         <FooterWrapper>
//           <div className="input-wrapper">
//             <input
//               className="image-search-input"
//               type="text"
//               placeholder={byFileName ? 'Имя файла' : 'Имя изображения'}
//               onChange={fetchImagesWithSearch}
//             />
//             <label className="image-seach-check-by-file-name">
//               <input
//                 onChange={() => setByFileName(!byFileName)}
//                 type="checkbox"
//               />
//               <span>Поиск по имени файла</span>
//             </label>
//           </div>

//           <Pagination
//             current={currentPage}
//             total={paginationLength}
//             pageSize={pageSize}
//             pageSizeOptions={[12, 24, 36, 50, 100]}
//             onChange={(current, size) => {
//               setPageSize(size);
//               setCurrentPage(current);
//               dispatch(
//                 fetchImages({
//                   offset: String((current - 1) * size),
//                   limit: String(size),
//                 }),
//               );
//             }}
//           />
//         </FooterWrapper>
//       </Wrapper>
//     </Contaienr>
//   );
// };

// // ---------- Variants panel ----------

// const VariantsPanel = ({
//   fileName,
//   variants,
//   loadingCompressed,
//   savingCompressed,
//   onDelete,
// }: {
//   fileName: string;
//   variants: CompressedImageResponse[];
//   loadingCompressed: boolean;
//   savingCompressed: boolean;
//   onDelete: (id: string) => void;
// }) => {
//   if (loadingCompressed && variants.length === 0) {
//     return <PanelNotice>Загрузка сжатых версий…</PanelNotice>;
//   }
//   if (variants.length === 0) {
//     return (
//       <PanelNotice>
//         Пока нет сжатых версий для <strong>{fileName}</strong>
//       </PanelNotice>
//     );
//   }
//   return (
//     <PanelGrid>
//       {variants.map((v) => {
//         // Cache-hit URL — build from variant params, so the compressed
//         // endpoint returns the SAME file that's on disk (no re-encode).
//         const previewUrl = `/api/images/compress/${v.originalName}?width=${
//           v.width ?? ''
//         }&height=${v.height ?? ''}&qlty=${v.quality}&lossless=${v.lossless}`;
//         return (
//           <PanelCard key={v.id}>
//             <PanelImageWrap>
//               <img src={previewUrl} alt={v.filename!} loading="lazy" />
//             </PanelImageWrap>
//             <PanelMeta>
//               <div className="filename" title={v.filename!}>
//                 {v.filename}
//               </div>
//               <Tag color={v.lossless ? 'green' : 'blue'}>
//                 {v.lossless ? 'lossless' : 'lossy'}
//               </Tag>
//               <div className="badges">
//                 <Tag>{`${v.width ?? 'auto'}×${v.height ?? 'auto'}`}</Tag>
//                 <Tag>{`q${v.quality}`}</Tag>
//                 <Tag>
//                   {v.size ? `${(Number(v.size) / 1024).toFixed(0)} КБ` : '—'}
//                 </Tag>
//               </div>
//               <Popconfirm
//                 title="Удалить сжатую версию?"
//                 okText="Да"
//                 cancelText="Нет"
//                 onConfirm={() => onDelete(v.id!)}
//                 disabled={savingCompressed}
//               >
//                 <PanelDeleteBtn disabled={savingCompressed}>
//                   Удалить
//                 </PanelDeleteBtn>
//               </Popconfirm>
//             </PanelMeta>
//           </PanelCard>
//         );
//       })}
//     </PanelGrid>
//   );
// };

// export default DatabaseImages;

// // ---------- styled ----------

// const Contaienr = styled.div`
//   width: 100vw;
//   height: 100vh;
//   display: flex;
//   flex-direction: column;
//   justify-content: center;
//   align-items: center;
//   gap: 50px;
//   position: fixed;
//   top: 0;
//   left: 0;
//   background-color: #ffffff36;
//   z-index: 9;
// `;

// const Wrapper = styled.div`
//   width: 90%;
//   height: 95%;
//   display: flex;
//   flex-direction: column;
//   justify-content: flex-start;
//   align-items: flex-start;
//   gap: 40px;
//   background-color: ${color.textPrimary};
//   border-radius: 25px;
//   box-shadow: 0px 0px 10px -2px #000;
//   padding: 20px;
//   position: relative;
// `;

// const FooterWrapper = styled.div`
//   width: 100%;
//   display: flex;
//   flex-direction: row;
//   justify-content: space-between;
//   align-items: center;
//   .input-wrapper {
//     display: flex;
//     flex-direction: column;
//     align-items: flex-start;
//     justify-content: center;
//     gap: 10px;
//     .image-search-input {
//       width: 300px;
//       height: 50px;
//       padding: 5px 10px;
//       border-radius: 15px;
//       border: 1px solid #00000042;
//     }
//     .image-seach-check-by-file-name {
//       display: flex;
//       flex-direction: row;
//       justify-content: flex-start;
//       align-items: flex-start;
//       gap: 10px;
//     }
//   }
// `;

// const TableWrapper = styled.div`
//   width: 100%;
//   height: 100%;
//   min-height: 80vh;
//   overflow: hidden;
//   display: flex;
//   flex-direction: column;
//   align-items: center;
//   justify-content: flex-start;
//   .ant-table-body {
//     max-height: 700px !important;
//   }
// `;

// const CloseBtn = styled.span`
//   width: 50px;
//   height: 50px;
//   border-radius: 50%;
//   display: flex;
//   background-color: #ffffff;
//   box-shadow: 0px 0px 10px -2px #000;
//   flex-direction: row;
//   justify-content: center;
//   align-items: center;
//   position: absolute;
//   right: 0px;
//   top: 0px;
//   z-index: 9;
//   cursor: pointer;
// `;

// const PanelNotice = styled.div`
//   padding: 16px 20px;
//   color: #666;
//   font-size: 0.9rem;
//   strong {
//     color: #000;
//   }
// `;

// const PanelGrid = styled.div`
//   display: grid;
//   grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
//   gap: 12px;
//   padding: 14px;
//   background: #fafafa;
//   border-radius: 12px;
// `;

// const PanelCard = styled.div`
//   display: flex;
//   flex-direction: column;
//   background: #fff;
//   border: 1px solid #eee;
//   border-radius: 10px;
//   overflow: hidden;
//   transition: box-shadow 160ms;
//   &:hover {
//     box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
//   }
// `;

// const PanelImageWrap = styled.div`
//   width: 100%;
//   aspect-ratio: 1 / 1;
//   background: #f0f0f0;
//   overflow: hidden;
//   img {
//     width: 100%;
//     height: 100%;
//     object-fit: cover;
//     display: block;
//   }
// `;

// const PanelMeta = styled.div`
//   display: flex;
//   flex-direction: column;
//   gap: 6px;
//   padding: 10px;
//   font-size: 0.75rem;
//   .filename {
//     font-weight: 600;
//     color: #333;
//     word-break: break-all;
//     line-height: 1.25;
//   }
//   .badges {
//     display: flex;
//     flex-wrap: wrap;
//     gap: 4px;
//   }
// `;

// const PanelDeleteBtn = styled.button`
//   margin-top: 4px;
//   padding: 6px 10px;
//   font-size: 0.8rem;
//   background: #fff;
//   border: 1px solid #d33;
//   color: #d33;
//   border-radius: 6px;
//   cursor: pointer;
//   transition: 140ms;
//   &:hover:not(:disabled) {
//     background: #d33;
//     color: #fff;
//   }
//   &:disabled {
//     opacity: 0.5;
//     cursor: not-allowed;
//   }
// `;

// =======================================================================================

import color from 'components/store/lib/ui.colors';
import styled from 'styled-components';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from 'redux/hooks';
import {
  clearImageDBList,
  fetchImages,
  fetchAllCompressed,
  deleteCompressedImage,
} from 'redux/slicers/imagesSlicer';
import {
  Pagination,
  Table,
  Tag,
  Popconfirm,
  Empty,
  Segmented,
  Skeleton,
} from 'antd';
import {
  CopyOutlined,
  DeleteOutlined,
  AppstoreOutlined,
  UnorderedListOutlined,
  ReloadOutlined,
  CloseOutlined,
  PictureOutlined,
  CheckOutlined, // ← new
} from '@ant-design/icons';
import { ColumnGroupType, ColumnType } from 'antd/lib/table/interface';
import { DataType } from 'common/interfaces/data-type.interface';
import { columnsImages } from './constantsImages';
import { emptyLoading, imageFallback } from 'common/constants';
import { dumyDataLoader } from './dumyDataLoader';
import { CompressedImageResponse } from 'swagger/services';
import { handleImageDelete, handleSelectedImage } from './helpers'; // ← +handleSelectedImage
import { openSuccessNotification } from 'common/helpers/openSuccessNotidication.helper';
import { openErrorNotification } from 'common/helpers';

// ---- types (unchanged) ----
type Props = {
  setOpen: any;
  isOpen?: boolean;
  prodcutVariantIndex?: number;
  isProducts: boolean;
  slideNum?: number;
};

type ViewMode = 'grid' | 'list';
type FilterMode = 'all' | 'withVariants' | 'withoutVariants';

interface DecoratedRow {
  id: string;
  filename?: string;
  originalName?: string;
  compressedCount: number;
}

// ---- component ----
const DatabaseImages = ({
  setOpen,
  isOpen,
  prodcutVariantIndex,
  isProducts,
  slideNum,
}: Props) => {
  const dispatch = useAppDispatch();
  const {
    imageListInDB,
    loading,
    paginationLength,
    compressedList,
    compressedLoading,
    compressedSaving,
  } = useAppSelector((state) => state.images);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [byFileName, setByFileName] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [selectedFilename, setSelectedFilename] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    dispatch(fetchImages({ offset: '0', limit: '20' }));
    dispatch(fetchAllCompressed({ offset: '0', limit: '5000' }));
    setTimeout(() => searchInputRef.current?.focus(), 100);
    return () => {
      dispatch(clearImageDBList());
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedFilename) setSelectedFilename(null);
        else setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, selectedFilename, setOpen]);

  const compressedByOriginal = useMemo(() => {
    const map = new Map<string, CompressedImageResponse[]>();
    for (const c of compressedList) {
      const arr = map.get(c.originalName ?? '') ?? [];
      arr.push(c);
      map.set(c.originalName ?? '', arr);
    }
    return map;
  }, [compressedList]);

  const stats = useMemo(() => {
    const totalCompressed = compressedList.length;
    const totalBytes = compressedList.reduce(
      (sum, c) => sum + Number(c.size ?? 0),
      0,
    );
    return {
      images: paginationLength,
      compressed: totalCompressed,
      sizeMB: (totalBytes / (1024 * 1024)).toFixed(1),
    };
  }, [compressedList, paginationLength]);

  const rows: DecoratedRow[] = useMemo(() => {
    const base: DecoratedRow[] = (imageListInDB ?? []).map((img: any) => ({
      id: img.id,
      filename: img.filename,
      originalName: img.originalName,
      compressedCount:
        compressedByOriginal.get(img.filename ?? '')?.length ?? 0,
    }));
    if (filterMode === 'withVariants')
      return base.filter((r) => r.compressedCount > 0);
    if (filterMode === 'withoutVariants')
      return base.filter((r) => r.compressedCount === 0);
    return base;
  }, [imageListInDB, compressedByOriginal, filterMode]);

  const selectedRow = useMemo(
    () => rows.find((r) => r.filename === selectedFilename) ?? null,
    [rows, selectedFilename],
  );

  const selectedVariants = selectedFilename
    ? compressedByOriginal.get(selectedFilename) ?? []
    : [];

  // ---- handlers ----
  const runSearch = (value: string, byFilename: boolean) => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      setCurrentPage(1);
      dispatch(
        fetchImages({
          offset: '0',
          limit: String(pageSize),
          originalName: !byFilename ? value : '',
          filename: byFilename ? value : '',
        }),
      );
    }, 280);
  };

  const handleRefresh = () => {
    setSearchValue('');
    setCurrentPage(1);
    dispatch(fetchImages({ offset: '0', limit: String(pageSize) }));
    dispatch(fetchAllCompressed({ offset: '0', limit: '5000' }));
  };

  const handleDeleteOriginal = (filename: string) => {
    handleImageDelete(filename, dispatch, pageSize);
    setTimeout(
      () => dispatch(fetchAllCompressed({ offset: '0', limit: '5000' })),
      400,
    );
    if (selectedFilename === filename) setSelectedFilename(null);
  };

  const handleCopyUrl = (filename: string) => {
    if (!navigator?.clipboard) {
      openErrorNotification('Буфер обмена не поддерживается');
      return;
    }
    navigator.clipboard.writeText(`/api/images/${filename}`);
    openSuccessNotification('URL скопирован');
  };

  // NEW — centralised select action (grid card, drawer, list Edit button)
  const handleSelectImage = (filename: string) => {
    handleSelectedImage(
      filename,
      isProducts,
      dispatch,
      prodcutVariantIndex!,
      setOpen,
      slideNum,
    );
  };

  const handlePageChange = (page: number, size: number) => {
    setPageSize(size);
    setCurrentPage(page);
    dispatch(
      fetchImages({
        offset: String((page - 1) * size),
        limit: String(size),
      }),
    );
  };

  const listDataSource = rows.map((r) => ({
    ...r,
    key: r.id,
    url: `/api/images/${r.filename}`,
    isProducts,
    setOpen,
    slideNum,
    prodcutVariantIndex,
    dispatch,
    offset: pageSize,
  })) as unknown as DataType[];

  const dumyDataSource = emptyLoading.map((_, i) => ({
    key: i,
    index: String(i),
  }));

  return (
    <Container
      style={{ display: isOpen ? 'flex' : 'none' }}
      role="dialog"
      aria-modal="true"
      aria-label="Управление изображениями"
    >
      <Panel>
        {/* HEADER */}
        <Header>
          <HeaderLeft>
            <Title>Управление изображениями</Title>
            <StatsRow>
              <StatChip>
                <strong>{stats.images}</strong>
                <span>изображений</span>
              </StatChip>
              <StatChip $tone="green">
                <strong>{stats.compressed}</strong>
                <span>сжатых версий</span>
              </StatChip>
              <StatChip $tone="blue">
                <strong>{stats.sizeMB}</strong>
                <span>МБ кэша</span>
              </StatChip>
            </StatsRow>
          </HeaderLeft>
          <HeaderRight>
            <IconButton
              onClick={handleRefresh}
              title="Обновить"
              aria-label="Обновить"
            >
              <ReloadOutlined />
            </IconButton>
            <IconButton
              onClick={() => setOpen(false)}
              title="Закрыть"
              aria-label="Закрыть"
            >
              <CloseOutlined />
            </IconButton>
          </HeaderRight>
        </Header>

        {/* TOOLBAR */}
        <Toolbar>
          <SearchBox>
            <SearchInput
              ref={searchInputRef as any}
              type="text"
              placeholder={
                byFileName ? 'Поиск по имени файла…' : 'Поиск по названию…'
              }
              value={searchValue}
              onChange={(e) => {
                setSearchValue(e.target.value);
                runSearch(e.target.value, byFileName);
              }}
            />
            <SearchToggle>
              <input
                type="checkbox"
                id="byFileName"
                checked={byFileName}
                onChange={() => {
                  setByFileName(!byFileName);
                  if (searchValue) runSearch(searchValue, !byFileName);
                }}
              />
              <label htmlFor="byFileName">по имени файла</label>
            </SearchToggle>
          </SearchBox>
          <ToolbarRight>
            <Segmented
              value={filterMode}
              onChange={(v) => setFilterMode(v as FilterMode)}
              options={[
                { label: 'Все', value: 'all' },
                { label: 'Со сжатыми', value: 'withVariants' },
                { label: 'Без сжатых', value: 'withoutVariants' },
              ]}
            />
            <Segmented
              value={viewMode}
              onChange={(v) => setViewMode(v as ViewMode)}
              options={[
                { value: 'grid', icon: <AppstoreOutlined /> },
                { value: 'list', icon: <UnorderedListOutlined /> },
              ]}
            />
          </ToolbarRight>
        </Toolbar>

        {/* BODY */}
        <Body>
          <BodyMain>
            {viewMode === 'grid' ? (
              loading ? (
                <SkeletonGrid count={Math.min(pageSize, 12)} />
              ) : rows.length === 0 ? (
                <EmptyWrap>
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description={
                      filterMode === 'withVariants'
                        ? 'Нет изображений со сжатыми версиями'
                        : filterMode === 'withoutVariants'
                        ? 'Все изображения имеют сжатые версии'
                        : 'Нет изображений'
                    }
                  />
                </EmptyWrap>
              ) : (
                <ImageGrid>
                  {rows.map((row) => (
                    <ImageCard
                      key={row.filename}
                      row={row}
                      isSelected={selectedFilename === row.filename}
                      selectionMode={isProducts}
                      onClick={() => setSelectedFilename(row.filename ?? null)}
                      onSelect={() => handleSelectImage(row.filename!)}
                      onCopy={() => handleCopyUrl(row.filename!)}
                      onDelete={() => handleDeleteOriginal(row.filename!)}
                    />
                  ))}
                </ImageGrid>
              )
            ) : (
              <Table
                scroll={{ y: 600 }}
                columns={
                  columnsImages as (
                    | ColumnGroupType<DataType>
                    | ColumnType<DataType>
                  )[]
                }
                pagination={false}
                dataSource={listDataSource}
                loading={loading}
                rowKey="key"
                onRow={(record: any) => ({
                  // FIX: don't open drawer when the click came from a
                  // button/link/input inside the row. The Edit / Copy /
                  // Delete buttons now behave independently, and only
                  // free areas of the row toggle the drawer.
                  onClick: (e) => {
                    const t = e.target as HTMLElement;
                    if (
                      t.closest('button') ||
                      t.closest('a') ||
                      t.closest('input')
                    ) {
                      return;
                    }
                    setSelectedFilename(record.filename ?? null);
                  },
                  style: { cursor: 'pointer' },
                })}
              />
            )}
          </BodyMain>

          {/* DRAWER */}
          <DetailDrawer $open={Boolean(selectedFilename)}>
            {selectedRow && (
              <>
                <DrawerHeader>
                  <IconButton
                    onClick={() => setSelectedFilename(null)}
                    title="Назад"
                    aria-label="Назад"
                  >
                    <CloseOutlined />
                  </IconButton>
                  <DrawerTitle title={selectedRow.filename}>
                    {selectedRow.filename}
                  </DrawerTitle>
                </DrawerHeader>

                <DrawerBody>
                  <LargePreview>
                    <img
                      src={`/api/images/${selectedRow.filename}`}
                      alt={selectedRow.filename ?? ''}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src =
                          imageFallback as any;
                      }}
                    />
                  </LargePreview>

                  <DrawerSection>
                    <DrawerSectionTitle>
                      Исходное изображение
                    </DrawerSectionTitle>
                    <MutedText>{selectedRow.originalName}</MutedText>

                    <ActionsRow>
                      {/* FIX — "Выбрать" also present in the drawer */}
                      {isProducts && (
                        <ActionPill
                          $primary
                          onClick={() =>
                            handleSelectImage(selectedRow.filename!)
                          }
                        >
                          <CheckOutlined /> Выбрать
                        </ActionPill>
                      )}
                      <ActionPill
                        onClick={() =>
                          handleCopyUrl(selectedRow.filename ?? '')
                        }
                      >
                        <CopyOutlined /> URL
                      </ActionPill>
                      <Popconfirm
                        title="Удалить исходное изображение и все его сжатые версии?"
                        okText="Удалить"
                        cancelText="Отмена"
                        onConfirm={() =>
                          handleDeleteOriginal(selectedRow.filename ?? '')
                        }
                      >
                        <ActionPill $danger>
                          <DeleteOutlined /> Удалить
                        </ActionPill>
                      </Popconfirm>
                    </ActionsRow>
                  </DrawerSection>

                  <DrawerSection>
                    <DrawerSectionTitle>
                      Сжатые версии ({selectedVariants.length})
                    </DrawerSectionTitle>
                    {compressedLoading && selectedVariants.length === 0 ? (
                      <Skeleton active paragraph={{ rows: 3 }} title={false} />
                    ) : selectedVariants.length === 0 ? (
                      <MutedText>
                        Пока нет сжатых версий. Они появятся автоматически при
                        первом запросе через <code>/api/images/compress/…</code>
                        .
                      </MutedText>
                    ) : (
                      <VariantList>
                        {selectedVariants.map((v) => {
                          const previewUrl = `/api/images/compress/${
                            v.originalName
                          }?width=${v.width ?? ''}&height=${
                            v.height ?? ''
                          }&qlty=${v.quality}&lossless=${v.lossless}`;
                          return (
                            <VariantRow key={v.id}>
                              <VariantThumb>
                                <img
                                  src={previewUrl}
                                  alt={v.filename ?? ''}
                                  loading="lazy"
                                />
                              </VariantThumb>
                              <VariantInfo>
                                <VariantFilename title={v.filename}>
                                  {v.width ?? 'auto'}×{v.height ?? 'auto'} · q
                                  {v.quality} ·{' '}
                                  <Tag
                                    color={v.lossless ? 'green' : 'blue'}
                                    style={{ marginInlineEnd: 0 }}
                                  >
                                    {v.lossless ? 'LL' : 'Lossy'}
                                  </Tag>
                                </VariantFilename>
                                <VariantMeta>
                                  {v.size
                                    ? `${(Number(v.size) / 1024).toFixed(0)} КБ`
                                    : '—'}
                                </VariantMeta>
                              </VariantInfo>
                              <Popconfirm
                                title="Удалить эту сжатую версию?"
                                okText="Удалить"
                                cancelText="Отмена"
                                onConfirm={() =>
                                  dispatch(
                                    deleteCompressedImage({
                                      id: v.id!,
                                      originalName: v.originalName!,
                                    }),
                                  )
                                }
                                disabled={compressedSaving}
                              >
                                <MiniDangerBtn
                                  disabled={compressedSaving}
                                  aria-label="Удалить сжатую версию"
                                >
                                  <DeleteOutlined />
                                </MiniDangerBtn>
                              </Popconfirm>
                            </VariantRow>
                          );
                        })}
                      </VariantList>
                    )}
                  </DrawerSection>
                </DrawerBody>
              </>
            )}
          </DetailDrawer>
        </Body>

        {/* FOOTER */}
        <Footer>
          <FooterInfo>
            {rows.length} из {paginationLength}
          </FooterInfo>
          <Pagination
            current={currentPage}
            total={paginationLength}
            pageSize={pageSize}
            pageSizeOptions={[12, 24, 36, 50, 100]}
            showSizeChanger
            onChange={handlePageChange}
            onShowSizeChange={handlePageChange}
          />
        </Footer>
      </Panel>
    </Container>
  );
};

// ---------------------------------------------------------------------------
// Image card (grid)
// ---------------------------------------------------------------------------
const ImageCard = ({
  row,
  isSelected,
  selectionMode,
  onClick,
  onSelect,
  onCopy,
  onDelete,
}: {
  row: DecoratedRow;
  isSelected: boolean;
  selectionMode: boolean;
  onClick: () => void;
  onSelect: () => void;
  onCopy: () => void;
  onDelete: () => void;
}) => {
  const thumbUrl = `/api/images/compress/${row.filename}?width=400&qlty=80`;

  return (
    <Card $selected={isSelected} onClick={onClick}>
      <CardThumb>
        <img
          src={thumbUrl}
          alt={row.filename ?? ''}
          loading="lazy"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = imageFallback as any;
          }}
        />
        {row.compressedCount > 0 && (
          <VariantBadge>
            <PictureOutlined />
            {row.compressedCount}
          </VariantBadge>
        )}
      </CardThumb>
      <CardBody>
        <CardFilename title={row.filename ?? ''}>{row.filename}</CardFilename>
        <CardActions>
          {/* FIX — "select" action restored in grid mode */}
          {selectionMode && (
            <MiniIconBtn
              $primary
              title="Выбрать это изображение"
              aria-label="Выбрать это изображение"
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
            >
              <CheckOutlined />
            </MiniIconBtn>
          )}
          <MiniIconBtn
            title="Копировать URL"
            onClick={(e) => {
              e.stopPropagation();
              onCopy();
            }}
          >
            <CopyOutlined />
          </MiniIconBtn>
          <Popconfirm
            title="Удалить изображение и все его сжатые версии?"
            okText="Удалить"
            cancelText="Отмена"
            onConfirm={(e) => {
              e?.stopPropagation();
              onDelete();
            }}
          >
            <MiniIconBtn
              $danger
              title="Удалить"
              onClick={(e) => e.stopPropagation()}
            >
              <DeleteOutlined />
            </MiniIconBtn>
          </Popconfirm>
        </CardActions>
      </CardBody>
    </Card>
  );
};

const SkeletonGrid = ({ count }: { count: number }) => (
  <ImageGrid>
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCard key={i}>
        <Skeleton.Image active style={{ width: '100%', height: '100%' }} />
        <Skeleton.Input
          active
          size="small"
          style={{ width: '80%', marginTop: 10 }}
        />
      </SkeletonCard>
    ))}
  </ImageGrid>
);

export default DatabaseImages;

// ---------------------------------------------------------------------------
// Styled components
// ---------------------------------------------------------------------------
const Container = styled.div`
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  position: fixed;
  top: 0;
  left: 0;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(3px);
  z-index: 9;
`;

const Panel = styled.div`
  width: 94%;
  max-width: 1440px;
  height: 94%;
  background: ${color.textPrimary};
  border-radius: 22px;
  box-shadow: 0 25px 60px -12px rgba(0, 0, 0, 0.35);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
`;

const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 20px 28px;
  border-bottom: 1px solid #eef0f3;
  flex-wrap: wrap;
`;

const HeaderLeft = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const HeaderRight = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const Title = styled.h2`
  margin: 0;
  font-size: 1.4rem;
  font-family: var(--font-Jost);
  font-weight: 600;
  color: #0f172a;
`;

const StatsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const StatChip = styled.div<{ $tone?: 'green' | 'blue' }>`
  display: flex;
  align-items: baseline;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.78rem;
  background: ${({ $tone }) =>
    $tone === 'green' ? '#e6f4ea' : $tone === 'blue' ? '#e8f0fe' : '#f1f5f9'};
  color: ${({ $tone }) =>
    $tone === 'green' ? '#0f5132' : $tone === 'blue' ? '#1a3d7c' : '#334155'};
  strong {
    font-size: 0.95rem;
    font-weight: 700;
  }
`;

const Toolbar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 28px;
  border-bottom: 1px solid #eef0f3;
  flex-wrap: wrap;
`;

const ToolbarRight = styled.div`
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
`;

const SearchBox = styled.div`
  flex: 1;
  min-width: 260px;
  max-width: 520px;
  display: flex;
  gap: 10px;
  align-items: center;
`;

const SearchInput = styled.input`
  flex: 1;
  height: 42px;
  padding: 0 14px;
  border: 1px solid #d8dde3;
  border-radius: 12px;
  font-size: 0.92rem;
  outline: none;
  transition: 140ms;
  &:focus {
    border-color: #0f172a;
  }
`;

const SearchToggle = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.82rem;
  color: #475569;
  white-space: nowrap;
  cursor: pointer;
`;

const Body = styled.div`
  flex: 1;
  display: flex;
  overflow: hidden;
  position: relative;
`;

const BodyMain = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px 28px;
`;

const ImageGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 16px;
`;

const Card = styled.div<{ $selected?: boolean }>`
  background: #fff;
  border: 2px solid ${({ $selected }) => ($selected ? '#0f172a' : '#eef0f3')};
  border-radius: 14px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 160ms, border-color 160ms, box-shadow 160ms;
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 18px -6px rgba(0, 0, 0, 0.12);
    border-color: #c7cdd5;
  }
`;

const CardThumb = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  background: #f3f4f6;
  overflow: hidden;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;

const VariantBadge = styled.span`
  position: absolute;
  top: 8px;
  right: 8px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  background: rgba(15, 23, 42, 0.82);
  color: #fff;
  font-size: 0.72rem;
  font-weight: 600;
  border-radius: 20px;
  backdrop-filter: blur(4px);
`;

const CardBody = styled.div`
  padding: 10px 12px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const CardFilename = styled.div`
  font-size: 0.78rem;
  color: #334155;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const CardActions = styled.div`
  display: flex;
  gap: 6px;
  justify-content: flex-end;
`;

const SkeletonCard = styled.div`
  background: #fff;
  border: 1px solid #eef0f3;
  border-radius: 14px;
  overflow: hidden;
  padding-bottom: 12px;
  padding-left: 12px;
  padding-right: 12px;
  display: flex;
  flex-direction: column;
  height: 220px;
  .ant-skeleton-image {
    width: 100% !important;
    height: 160px !important;
  }
`;

const EmptyWrap = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 320px;
`;

// ------------------------- Detail drawer -------------------------
const DetailDrawer = styled.aside<{ $open: boolean }>`
  width: ${({ $open }) => ($open ? '380px' : '0')};
  min-width: ${({ $open }) => ($open ? '380px' : '0')};
  overflow: hidden;
  background: #fafbfc;
  border-left: ${({ $open }) => ($open ? '1px solid #eef0f3' : 'none')};
  display: flex;
  flex-direction: column;
  transition: width 240ms ease, min-width 240ms ease;
`;

const DrawerHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 18px;
  border-bottom: 1px solid #eef0f3;
  background: #fff;
`;

const DrawerTitle = styled.div`
  flex: 1;
  font-size: 0.9rem;
  font-weight: 600;
  color: #0f172a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const DrawerBody = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 16px 18px 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const LargePreview = styled.div`
  width: 100%;
  min-height: 300px;
  aspect-ratio: 1 / 1;
  background: #eef0f3;
  border-radius: 12px;
  overflow: hidden;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;

const DrawerSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const DrawerSectionTitle = styled.h4`
  margin: 0;
  font-size: 0.85rem;
  font-weight: 600;
  color: #0f172a;
  text-transform: uppercase;
  letter-spacing: 0.04em;
`;

const MutedText = styled.div`
  font-size: 0.82rem;
  color: #64748b;
  line-height: 1.5;
  word-break: break-all;
  code {
    background: #eef2f7;
    padding: 1px 5px;
    border-radius: 4px;
    font-size: 0.75rem;
  }
`;

const ActionsRow = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 4px;
`;

const VariantList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 4px;
`;

const VariantRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  background: #fff;
  border: 1px solid #eef0f3;
  border-radius: 10px;
`;

const VariantThumb = styled.div`
  width: 52px;
  height: 52px;
  border-radius: 8px;
  background: #eef0f3;
  overflow: hidden;
  flex-shrink: 0;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;

const VariantInfo = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
`;

const VariantFilename = styled.div`
  font-size: 0.78rem;
  color: #0f172a;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 6px;
`;

const VariantMeta = styled.div`
  font-size: 0.7rem;
  color: #64748b;
`;

// ------------------------- Footer -------------------------
const Footer = styled.footer`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 28px;
  border-top: 1px solid #eef0f3;
  background: #fff;
  gap: 16px;
  flex-wrap: wrap;
`;

const FooterInfo = styled.div`
  font-size: 0.82rem;
  color: #64748b;
`;

// ---------- FIX: type="button" via attrs on every styled button ----------
const IconButton = styled.button.attrs({ type: 'button' as const })`
  width: 40px;
  height: 40px;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  background: #fff;
  color: #475569;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: 140ms;
  font-size: 1rem;
  &:hover {
    background: #0f172a;
    border-color: #0f172a;
    color: #fff;
  }
`;

const MiniIconBtn = styled.button.attrs({ type: 'button' as const })<{
  $danger?: boolean;
  $primary?: boolean;
}>`
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 1px solid
    ${({ $danger, $primary }) =>
      $danger ? '#f5c2c2' : $primary ? '#86efac' : '#e5e7eb'};
  background: ${({ $danger, $primary }) =>
    $danger ? '#fdf2f2' : $primary ? '#ecfdf5' : '#fff'};
  color: ${({ $danger, $primary }) =>
    $danger ? '#b91c1c' : $primary ? '#047857' : '#475569'};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: 140ms;
  &:hover {
    background: ${({ $danger, $primary }) =>
      $danger ? '#b91c1c' : $primary ? '#047857' : '#0f172a'};
    border-color: ${({ $danger, $primary }) =>
      $danger ? '#b91c1c' : $primary ? '#047857' : '#0f172a'};
    color: #fff;
  }
`;

const ActionPill = styled.button.attrs({ type: 'button' as const })<{
  $danger?: boolean;
  $primary?: boolean;
}>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: 10px;
  font-size: 0.82rem;
  cursor: pointer;
  border: 1px solid
    ${({ $danger, $primary }) =>
      $danger ? '#f5c2c2' : $primary ? '#86efac' : '#e5e7eb'};
  background: ${({ $danger, $primary }) =>
    $danger ? '#fdf2f2' : $primary ? '#ecfdf5' : '#fff'};
  color: ${({ $danger, $primary }) =>
    $danger ? '#b91c1c' : $primary ? '#047857' : '#334155'};
  transition: 140ms;
  &:hover {
    background: ${({ $danger, $primary }) =>
      $danger ? '#b91c1c' : $primary ? '#047857' : '#0f172a'};
    border-color: ${({ $danger, $primary }) =>
      $danger ? '#b91c1c' : $primary ? '#047857' : '#0f172a'};
    color: #fff;
  }
`;

const MiniDangerBtn = styled.button.attrs({ type: 'button' as const })`
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  border-radius: 8px;
  border: 1px solid #f5c2c2;
  background: #fdf2f2;
  color: #b91c1c;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: 140ms;
  &:hover:not(:disabled) {
    background: #b91c1c;
    border-color: #b91c1c;
    color: #fff;
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
