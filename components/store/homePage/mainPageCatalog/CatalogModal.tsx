// import styled from 'styled-components';
// import color from 'components/store/lib/ui.colors';
// import InfoDropdown from './DropDownsParrent';
// import { CategoryInTree } from 'swagger/services';
// import Link from 'next/link';
// import { devices } from 'components/store/lib/Devices';
// import TagsModal from 'components/store/storeLayout/utils/HeaderCatalog/Tagsmodal';
// import { DownloadSVG } from 'components/store/storeLayout/utils/headerIcons/SVGIconsHeader';
// import { useState } from 'react';
// import { handleProductDownload } from 'common/helpers/handlePriceListDownload.helper';
// import { useAppDispatch, useAppSelector } from 'redux/hooks';
// import ExcelJs from 'exceljs';
// import jsPDF from 'jspdf';
// import autoTable from 'jspdf-autotable';
// import { motion } from 'framer-motion';
// import {
//   buildDownloadLeadDTO,
//   storeLead,
// } from 'common/helpers/downloadLead.helper';
// import { createDownloadRequest } from 'redux/slicers/downloadRequestsSlicer';
// import DownloadLeadModal from 'ui-kit/DownloadLeadModal/index';

// type Props = {
//   categories: CategoryInTree[];
//   setIndex: any;
//   stateIndex: number;
//   paginateImage: any;
// };
// const CatalogModal: React.FC<Props> = ({
//   categories,
//   setIndex,
//   stateIndex,
//   paginateImage,
// }) => {
//   const dispatch = useAppDispatch();
//   const [iconColor, setIconColor] = useState('#000');
//   const [loadingProgress, setLoadingProgress] = useState(0);
//   const [loadingData, setLoadingData] = useState(false);
//   const [isDropDownOpen, setDropDown] = useState(false);
//   const [activeFormat, setActiveFormat] = useState<'excel' | 'pdf' | null>(
//     null,
//   );

//   const creating = useAppSelector((s) => s.downloadRequests.loading);

//   const [leadOpen, setLeadOpen] = useState(false);
//   const [pendingDownload, setPendingDownload] = useState<{
//     format: 'excel' | 'pdf';
//     categoryUrl: string;
//     requestedData: string;
//   } | null>(null);

//   const openLead = (
//     format: 'excel' | 'pdf',
//     categoryUrl: string,
//     requestedData: string,
//   ) => {
//     setPendingDownload({ format, categoryUrl, requestedData });
//     setLeadOpen(true);
//   };

//   const handleLeadSubmit = async (lead: { phone: string; city: string }) => {
//     if (!pendingDownload) return;
//     const { format, categoryUrl, requestedData } = pendingDownload;

//     const dto = buildDownloadLeadDTO({
//       phone: lead.phone,
//       city: lead.city,
//       format,
//       sourcePage: window.location.pathname,
//       requestedData,
//     });
//     const result = await dispatch(createDownloadRequest(dto));
//     if (createDownloadRequest.rejected.match(result)) return; // keep modal open

//     storeLead(lead.phone, lead.city);

//     setActiveFormat(format);
//     try {
//       await handleProductDownload(
//         dispatch,
//         setLoadingData,
//         format === 'excel' ? ExcelJs : null,
//         format === 'pdf' ? jsPDF : null,
//         format === 'pdf' ? autoTable : null,
//         setLoadingProgress,
//         {
//           offset: '0',
//           limit: '10000',
//           orderBy: 'DESC',
//           sortBy: 'id',
//           parent: categoryUrl,
//           publish: true,
//         },
//         {
//           format,
//           branding: {
//             logoUrl: '/static/NBHOZ_LOGO.png',
//             phone: 'Позвоните: +7 (925) 486-54-44',
//             email: 'Напишите: info@nbhoz.ru',
//           },
//         },
//       );
//     } finally {
//       setActiveFormat(null);
//       setLeadOpen(false);
//       setPendingDownload(null);
//       setDropDown(false);
//     }
//   };

//   return (
//     <InfoContainer key="info-product-page">
//       {categories.map((category, index) => {
//         return (
//           <InfoDropdown
//             paginateImage={paginateImage}
//             setIndex={setIndex}
//             index={index}
//             stateIndex={stateIndex}
//             key={`${category.url}${index}`}
//             title={category.name!}
//           >
//             <div className="dropdown-content">
//               <div className="dropdown-text">
//                 <SubCategoriesWrapper>
//                   {category.children?.map((subCategory, index) => {
//                     return (
//                       <SubCategoriesContainer key={index}>
//                         <Link
//                           href={`/catalog?categories=${category.url}&subCategories=${subCategory.url}`}
//                           prefetch={false}
//                         >
//                           <span className="sub-category">
//                             {subCategory.name}
//                           </span>
//                         </Link>
//                         <TagsModal
//                           category={category.url!}
//                           subCategory={subCategory.url!}
//                         />
//                       </SubCategoriesContainer>
//                     );
//                   })}
//                 </SubCategoriesWrapper>
//               </div>
//               <div className="button-wrapper">
//                 <div className="download_botton_wrapper">
//                   <button
//                     onMouseEnter={() => setIconColor('#fff')}
//                     onMouseLeave={() => setIconColor('#000')}
//                     onClick={() => setDropDown(!isDropDownOpen)}
//                     className="download_button"
//                   >
//                     <span>Скачать прайс-лист</span>
//                     <DownloadSVG fill={iconColor} />
//                   </button>
//                   <div
//                     style={{ display: isDropDownOpen ? 'flex' : 'none' }}
//                     className="download_dropDown_wrapper"
//                   >
//                     <div className="close_button_parrent">
//                       <button
//                         onClick={() => setDropDown(false)}
//                         className="dropdown_close_button"
//                       >
//                         <motion.svg
//                           width="44"
//                           height="41"
//                           viewBox="0 0 44 41"
//                           fill="none"
//                           xmlns="http://www.w3.org/2000/svg"
//                           key="menu-global-indecator-normat-state"
//                           initial="init"
//                           whileHover={{
//                             scale: 1.1,
//                           }}
//                           whileTap={{ scale: 1 }}
//                         >
//                           <path
//                             d="M32.7214 29.836L13.2763 10.3907C12.7559 9.87025 11.912 9.8693 11.3907 10.3907C10.8693 10.912 10.8702 11.7559 11.3907 12.2763L30.8358 31.7216C31.3562 32.242 32.2 32.243 32.7214 31.7216C33.2428 31.2002 33.2418 30.3564 32.7214 29.836Z"
//                             fill={color.inactiveIcons}
//                           />
//                           <path
//                             d="M13.2764 31.7215L32.7217 12.2764C33.2422 11.756 33.2431 10.9122 32.7217 10.3908C32.2004 9.86943 31.3565 9.87037 30.8361 10.3908L11.3908 29.8359C10.8704 30.3564 10.8694 31.2002 11.3908 31.7215C11.9122 32.2429 12.756 32.242 13.2764 31.7215Z"
//                             fill={color.inactiveIcons}
//                           />
//                         </motion.svg>
//                       </button>
//                     </div>
//                     <button
//                       onClick={() =>
//                         openLead('excel', category.url!, category.name!)
//                       }
//                       className="download_button_dropDown"
//                       disabled={loadingData}
//                     >
//                       {loadingData && activeFormat == 'excel'
//                         ? `Загрузка ${loadingProgress}%`
//                         : 'Скачать Excel'}
//                     </button>
//                     <button
//                       onClick={() =>
//                         openLead('pdf', category.url!, category.name!)
//                       }
//                       className="download_button_dropDown"
//                       disabled={loadingData}
//                     >
//                       {loadingData && activeFormat == 'pdf'
//                         ? `Загрузка ${loadingProgress}%`
//                         : 'Скачать PDF'}
//                     </button>
//                   </div>
//                 </div>
//                 <Link
//                   href={`/catalog?categories=${category.url!}`}
//                   prefetch={false}
//                 >
//                   <button>
//                     <span>ПЕРЕЙТИ К {category.name?.toLocaleUpperCase()}</span>
//                   </button>
//                 </Link>
//               </div>
//             </div>
//           </InfoDropdown>
//         );
//       })}
//       <DownloadLeadModal
//         open={leadOpen}
//         format={pendingDownload?.format ?? null}
//         submitting={creating}
//         loadingData={loadingData}
//         loadingProgress={loadingProgress}
//         onClose={() => {
//           setLeadOpen(false);
//           setPendingDownload(null);
//         }}
//         onSubmit={handleLeadSubmit}
//       />
//     </InfoContainer>
//   );
// };

// export const InfoContainer = styled.div`
//   width: 100%;
//   display: flex;
//   flex-direction: column;
//   justify-content: flex-start;
//   align-itmes: center;
//   border-radius: 15px;
//   user-select: none;
//   .dropdown-content {
//     width: 100%;
//     display: flex;
//     flex-direction: column;
//     justify-content: center;
//     align-items: flex-start;
//     gap: 40px;
//     .dropdown-text {
//       width: 100%;
//       padding: 30px 0 0 80px;
//       text-align: left;
//     }
//     .button-wrapper {
//       width: 100%;
//       display: flex;
//       flex-direction: row;
//       justify-content: space-around;
//       align-items: center;
//       gap: 5px;
//       .download_botton_wrapper {
//         position: relative;

//         .download_button {
//           padding: 15px 20px;
//           border: 1px solid;
//           border-radius: 30px;
//           display: flex;
//           flex-direction: row;
//           justify-content: center;
//           align-items: center;
//           gap: 15px;
//           transition: 250ms;
//           span {
//             font-size: 1rem;
//           }
//           &:hover {
//             background-color: #000;
//             transform: scale(1.02);
//             span {
//               color: #fff;
//             }
//           }
//           &:active {
//             transform: scale(1);
//           }
//         }
//         .download_dropDown_wrapper {
//           position: absolute;
//           top: 65px;
//           left: 0px;
//           width: 225px;
//           height: 180px;
//           border-radius: 30px;
//           border: 1px solid #e5e2d9;
//           background-color: #fff;
//           box-shadow: 1px 4px 6px 1px #cbcbcb;
//           flex-direction: column;
//           align-items: center;
//           justify-content: center;
//           gap: 15px;
//           .close_button_parrent {
//             position: relative;
//             .dropdown_close_button {
//               width: 25px;
//               height: 25px;
//               cursor: pointer;
//               position: absolute;
//               top: -25px;
//               right: -100px;
//               display: flex;
//             }
//           }
//           .download_button_dropDown {
//             width: 200px;
//             height: 50px;
//             border: 1px solid;
//             border-radius: 30px;
//             display: flex;
//             flex-direction: row;
//             justify-content: center;
//             align-items: center;
//             gap: 15px;
//             background-color: #000;
//             font-size: 1rem;
//             color: #fff;
//             transition: 250ms;
//             span {
//             }
//             &:hover {
//               transform: scale(1.02);
//             }
//             &:active {
//               transform: scale(1);
//             }
//             &:disabled {
//               opacity: 0.6;
//               cursor: not-allowed;
//             }
//           }
//         }
//       }

//       a {
//         padding: 15px 20px;
//         border-radius: 60px;
//         background-color: #000000;
//         transition: 150ms;
//         cursor: pointer;
//         display: flex;
//         flex-direction: row;
//         justify-content: center;
//         align-items: center;
//         border: 1px solid #000;
//         &:hover {
//           background-color: ${color.backgroundPrimary};

//           button {
//             span {
//               color: #000;
//             }
//           }
//           transform: scale(1.01);
//         }
//         &:active {
//           transform: scale(1);
//         }
//         button {
//           cursor: pointer;
//           span {
//             font-family: ver(--font-Jost);
//             font-size: 1rem;
//             color: #fff;
//             cursor: pointer;
//           }
//         }
//       }
//     }
//   }
//   @media ${devices.tabletS} {
//     .dropdown-content {
//       .dropdown-text {
//         padding: 0;
//       }
//       .button-wrapper {
//         a {
//           button {
//             span {
//               font-size: 0.8rem;
//             }
//           }
//         }
//         .download_botton_wrapper {
//           .download_button {
//             span {
//               font-size: 0.8rem;
//             }
//           }
//           .download_dropDown_wrapper {
//             top: 100px;
//           }
//         }
//       }
//     }
//   }
//   @media ${devices.mobileL} {
//     .dropdown-content {
//       .dropdown-text {
//         padding: 0;
//       }
//       .button-wrapper {
//         a {
//           button {
//             span {
//               font-size: 0.8rem;
//             }
//           }
//         }
//         .download_botton_wrapper {
//           .download_button {
//             span {
//               font-size: 0.8rem;
//             }
//           }
//           .download_dropDown_wrapper {
//             top: 100px;
//           }
//         }
//       }
//     }
//   }
//   @media ${devices.mobileM} {
//     .dropdown-content {
//       .dropdown-text {
//         padding: 0;
//       }
//       .button-wrapper {
//         a {
//           button {
//             span {
//               font-size: 0.8rem;
//             }
//           }
//         }
//         .download_botton_wrapper {
//           .download_button {
//             span {
//               font-size: 0.8rem;
//             }
//           }
//           .download_dropDown_wrapper {
//             top: 100px;
//           }
//         }
//       }
//     }
//   }
//   @media ${devices.mobileS} {
//     .dropdown-content {
//       .dropdown-text {
//         padding: 0;
//       }
//       .button-wrapper {
//         a {
//           button {
//             span {
//               font-size: 0.8rem;
//             }
//           }
//         }
//         .download_botton_wrapper {
//           .download_button {
//             span {
//               font-size: 0.8rem;
//             }
//           }
//           .download_dropDown_wrapper {
//             top: 100px;
//           }
//         }
//       }
//     }
//   }
// `;

// const SubCategoriesWrapper = styled.div`
//   width: 100%;
//   display: grid;
//   grid-template-columns: repeat(2, 1fr);
//   gap: 30px;
//   padding: 0 0 15px 15px;
//   @media ${devices.desktop} {
//     grid-template-columns: repeat(2, 1fr);
//   }
//   @media ${devices.laptopL} {
//     grid-template-columns: repeat(2, 1fr);
//   }
//   @media ${devices.laptopM} {
//     grid-template-columns: repeat(2, 1fr);
//   }
//   @media ${devices.laptopS} {
//     grid-template-columns: repeat(2, 1fr);
//   }
//   @media ${devices.tabletL} {
//     grid-template-columns: repeat(1, 1fr);
//   }
//   @media ${devices.tabletS} {
//     grid-template-columns: repeat(1, 1fr);
//   }
//   @media ${devices.mobileL} {
//     grid-template-columns: repeat(1, 1fr);
//   }
//   @media ${devices.mobileM} {
//     grid-template-columns: repeat(1, 1fr);
//   }
//   @media ${devices.mobileS} {
//     grid-template-columns: repeat(1, 1fr);
//   }
// `;

// const SubCategoriesContainer = styled.div`
//   display: flex;
//   flex-direction: column;
//   justify-content: flex-start;
//   align-items: flex-start;
//   gap: 10px;
//   .sub-category {
//     transition: 200ms;
//     font-size: 1rem;
//     font-weight: 500;
//     font-family: var(--font-Jost);
//   }
// `;

// export default CatalogModal;

import InfoDropdown from './DropDownsParrent';
import { CategoryInTree } from 'swagger/services';
import Link from 'next/link';
import TagsModal from 'components/store/storeLayout/utils/HeaderCatalog/Tagsmodal';
import { DownloadSVG } from 'components/store/storeLayout/utils/headerIcons/SVGIconsHeader';
import { useState } from 'react';
import { handleProductDownload } from 'common/helpers/handlePriceListDownload.helper';
import { useAppDispatch, useAppSelector } from 'redux/hooks';
import ExcelJs from 'exceljs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { motion } from 'framer-motion';
import {
  buildDownloadLeadDTO,
  storeLead,
} from 'common/helpers/downloadLead.helper';
import { createDownloadRequest } from 'redux/slicers/downloadRequestsSlicer';
import DownloadLeadModal from 'ui-kit/DownloadLeadModal/index';
import color from 'components/store/lib/ui.colors';
import styles from './styles/CatalogModal.module.css';

type Props = {
  categories: CategoryInTree[];
  setIndex: any;
  stateIndex: number;
  paginateImage: any;
};

const CatalogModal: React.FC<Props> = ({
  categories,
  setIndex,
  stateIndex,
  paginateImage,
}) => {
  const dispatch = useAppDispatch();
  const [iconColor, setIconColor] = useState('#000');
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingData, setLoadingData] = useState(false);
  const [isDropDownOpen, setDropDown] = useState(false);
  const [activeFormat, setActiveFormat] = useState<'excel' | 'pdf' | null>(
    null,
  );

  const creating = useAppSelector((s) => s.downloadRequests.loading);

  const [leadOpen, setLeadOpen] = useState(false);
  const [pendingDownload, setPendingDownload] = useState<{
    format: 'excel' | 'pdf';
    categoryUrl: string;
    requestedData: string;
  } | null>(null);

  const openLead = (
    format: 'excel' | 'pdf',
    categoryUrl: string,
    requestedData: string,
  ) => {
    setPendingDownload({ format, categoryUrl, requestedData });
    setLeadOpen(true);
  };

  const handleLeadSubmit = async (lead: { phone: string; city: string }) => {
    if (!pendingDownload) return;
    const { format, categoryUrl, requestedData } = pendingDownload;

    const dto = buildDownloadLeadDTO({
      phone: lead.phone,
      city: lead.city,
      format,
      sourcePage: window.location.pathname,
      requestedData,
    });
    const result = await dispatch(createDownloadRequest(dto));
    if (createDownloadRequest.rejected.match(result)) return;

    storeLead(lead.phone, lead.city);

    setActiveFormat(format);
    try {
      await handleProductDownload(
        dispatch,
        setLoadingData,
        format === 'excel' ? ExcelJs : null,
        format === 'pdf' ? jsPDF : null,
        format === 'pdf' ? autoTable : null,
        setLoadingProgress,
        {
          offset: '0',
          limit: '10000',
          orderBy: 'DESC',
          sortBy: 'id',
          parent: categoryUrl,
          publish: true,
        },
        {
          format,
          branding: {
            logoUrl: '/static/NBHOZ_LOGO.png',
            phone: 'Позвоните: +7 (925) 486-54-44',
            email: 'Напишите: info@nbhoz.ru',
          },
        },
      );
    } finally {
      setActiveFormat(null);
      setLeadOpen(false);
      setPendingDownload(null);
      setDropDown(false);
    }
  };

  return (
    <div className={styles.infoContainer} key="info-product-page">
      {categories.map((category, index) => {
        return (
          <InfoDropdown
            paginateImage={paginateImage}
            setIndex={setIndex}
            index={index}
            stateIndex={stateIndex}
            key={`${category.url}${index}`}
            title={category.name!}
          >
            <div className={styles.dropdownContent}>
              <div className={styles.dropdownText}>
                <div className={styles.subCategoriesWrapper}>
                  {category.children?.map((subCategory, index) => {
                    return (
                      <div
                        className={styles.subCategoriesContainer}
                        key={index}
                      >
                        <Link
                          href={`/catalog?categories=${category.url}&subCategories=${subCategory.url}`}
                          prefetch={false}
                        >
                          <span className={styles.subCategory}>
                            {subCategory.name}
                          </span>
                        </Link>
                        <TagsModal
                          category={category.url!}
                          subCategory={subCategory.url!}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className={styles.buttonWrapper}>
                <div className={styles.downloadButtonWrapper}>
                  <button
                    onMouseEnter={() => setIconColor('#fff')}
                    onMouseLeave={() => setIconColor('#000')}
                    onClick={() => setDropDown(!isDropDownOpen)}
                    className={styles.downloadButton}
                  >
                    <span>Скачать прайс-лист</span>
                    <DownloadSVG fill={iconColor} />
                  </button>
                  <div
                    style={{ display: isDropDownOpen ? 'flex' : 'none' }}
                    className={styles.downloadDropdownWrapper}
                  >
                    <div className={styles.closeButtonParent}>
                      <button
                        onClick={() => setDropDown(false)}
                        className={styles.dropdownCloseButton}
                      >
                        <motion.svg
                          width="25"
                          height="25"
                          viewBox="0 0 44 41"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          key="menu-global-indecator-normat-state"
                          initial="init"
                          // whileHover={{ scale: 1.1 }}
                          // whileTap={{ scale: 1 }}
                        >
                          <path
                            d="M32.7214 29.836L13.2763 10.3907C12.7559 9.87025 11.912 9.8693 11.3907 10.3907C10.8693 10.912 10.8702 11.7559 11.3907 12.2763L30.8358 31.7216C31.3562 32.242 32.2 32.243 32.7214 31.7216C33.2428 31.2002 33.2418 30.3564 32.7214 29.836Z"
                            fill={color.inactiveIcons}
                          />
                          <path
                            d="M13.2764 31.7215L32.7217 12.2764C33.2422 11.756 33.2431 10.9122 32.7217 10.3908C32.2004 9.86943 31.3565 9.87037 30.8361 10.3908L11.3908 29.8359C10.8704 30.3564 10.8694 31.2002 11.3908 31.7215C11.9122 32.2429 12.756 32.242 13.2764 31.7215Z"
                            fill={color.inactiveIcons}
                          />
                        </motion.svg>
                      </button>
                    </div>
                    <button
                      onClick={() =>
                        openLead('excel', category.url!, category.name!)
                      }
                      className={styles.downloadButtonDropdown}
                      disabled={loadingData}
                    >
                      {loadingData && activeFormat == 'excel'
                        ? `Загрузка ${loadingProgress}%`
                        : 'Скачать Excel'}
                    </button>
                    <button
                      onClick={() =>
                        openLead('pdf', category.url!, category.name!)
                      }
                      className={styles.downloadButtonDropdown}
                      disabled={loadingData}
                    >
                      {loadingData && activeFormat == 'pdf'
                        ? `Загрузка ${loadingProgress}%`
                        : 'Скачать PDF'}
                    </button>
                  </div>
                </div>
                <Link
                  href={`/catalog?categories=${category.url!}`}
                  prefetch={false}
                  className={styles.categoryLink}
                >
                  <button>
                    <span>ПЕРЕЙТИ К {category.name?.toLocaleUpperCase()}</span>
                  </button>
                </Link>
              </div>
            </div>
          </InfoDropdown>
        );
      })}
      <DownloadLeadModal
        open={leadOpen}
        format={pendingDownload?.format ?? null}
        submitting={creating}
        loadingData={loadingData}
        loadingProgress={loadingProgress}
        onClose={() => {
          setLeadOpen(false);
          setPendingDownload(null);
        }}
        onSubmit={handleLeadSubmit}
      />
    </div>
  );
};

export default CatalogModal;
