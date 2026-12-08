import styled from 'styled-components';
import color from 'components/store/lib/ui.colors';
import InfoDropdown from './DropDownsParrent';
import { CategoryInTree } from 'swagger/services';
import Link from 'next/link';
import { devices } from 'components/store/lib/Devices';
import TagsModal from 'components/store/storeLayout/utils/HeaderCatalog/Tagsmodal';
import { DownloadSVG } from 'components/store/storeLayout/utils/headerIcons/SVGIconsHeader';
import { useState } from 'react';
import { handleProductDownload } from 'common/helpers/handlePriceListDownload.helper';
import { useAppDispatch } from 'redux/hooks';
import ExcelJs from 'exceljs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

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

  return (
    <InfoContainer key="info-product-page">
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
            <div className="dropdown-content">
              <div className="dropdown-text">
                <SubCategoriesWrapper>
                  {category.children?.map((subCategory, index) => {
                    return (
                      <SubCategoriesContainer key={index}>
                        <Link
                          href={`/catalog?categories=${category.url}&subCategories=${subCategory.url}`}
                          prefetch={false}
                        >
                          <span className="sub-category">
                            {subCategory.name}
                          </span>
                        </Link>
                        <TagsModal
                          category={category.url!}
                          subCategory={subCategory.url!}
                        />
                      </SubCategoriesContainer>
                    );
                  })}
                </SubCategoriesWrapper>
              </div>
              <div className="button-wrapper">
                <div className="download_botton_wrapper">
                  <button
                    onMouseEnter={() => setIconColor('#fff')}
                    onMouseLeave={() => setIconColor('#000')}
                    onClick={() => setDropDown(!isDropDownOpen)}
                    className="download_button"
                  >
                    <span>Скачать прайс-лист</span>
                    <DownloadSVG fill={iconColor} />
                  </button>
                  <div
                    style={{ display: isDropDownOpen ? 'flex' : 'none' }}
                    className="download_dropDown_wrapper"
                  >
                    <button
                      onClick={async () => {
                        setActiveFormat('excel');
                        try {
                          await handleProductDownload(
                            dispatch,
                            setLoadingData,
                            ExcelJs,
                            null,
                            null,
                            setLoadingProgress,
                            {
                              offset: '0',
                              limit: '10000',
                              orderBy: 'DESC',
                              sortBy: 'id',
                              parent: category.url,
                              publish: true,
                            },
                            {
                              format: 'excel',
                              branding: {
                                logoUrl: '/static/NBHOZ_LOGO.png',
                                phone: 'Позвоните: +7 (925) 486-54-44',
                                email: 'Напишите: info@nbhoz.ru',
                              },
                            },
                          );
                        } finally {
                          setActiveFormat(null);
                        }
                      }}
                      className="download_button_dropDown"
                    >
                      {loadingData && activeFormat === 'excel'
                        ? `Загрузка ${loadingProgress}%`
                        : 'Скачать Excel'}
                    </button>
                    <button
                      onClick={async () => {
                        try {
                          setActiveFormat('pdf');
                          await handleProductDownload(
                            dispatch,
                            setLoadingData,
                            null,
                            jsPDF,
                            autoTable,
                            setLoadingProgress,
                            {
                              offset: '0',
                              limit: '10000',
                              orderBy: 'DESC',
                              sortBy: 'id',
                              parent: category.url,
                              publish: true,
                            },
                            {
                              format: 'pdf',
                              branding: {
                                logoUrl: '/static/NBHOZ_LOGO.png',
                                phone: 'Позвоните: +7 (925) 486-54-44',
                                email: 'Напишите: info@nbhoz.ru',
                              },
                            },
                          );
                        } finally {
                          setActiveFormat(null);
                        }
                      }}
                      className="download_button_dropDown"
                    >
                      {loadingData && activeFormat === 'pdf'
                        ? `Загрузка ${loadingProgress}%`
                        : 'Скачать PDF'}
                    </button>
                  </div>
                </div>
                <Link
                  href={`/catalog?categories=${category.url!}`}
                  prefetch={false}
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
    </InfoContainer>
  );
};

export const InfoContainer = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-itmes: center;
  border-radius: 15px;
  user-select: none;
  .dropdown-content {
    width: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: flex-start;
    gap: 40px;
    .dropdown-text {
      width: 100%;
      padding: 30px 0 0 80px;
      text-align: left;
    }
    .button-wrapper {
      width: 100%;
      display: flex;
      flex-direction: row;
      justify-content: space-around;
      align-items: center;
      gap: 5px;
      .download_botton_wrapper {
        position: relative;
        .download_button {
          padding: 15px 20px;
          border: 1px solid;
          border-radius: 30px;
          display: flex;
          flex-direction: row;
          justify-content: center;
          align-items: center;
          gap: 15px;
          transition: 250ms;
          span {
            font-size: 1rem;
          }
          &:hover {
            background-color: #000;
            transform: scale(1.02);
            span {
              color: #fff;
            }
          }
          &:active {
            transform: scale(1);
          }
        }
        .download_dropDown_wrapper {
          position: absolute;
          top: 65px;
          left: 0px;
          width: 225px;
          height: 160px;
          border-radius: 30px;
          border: 1px solid #e5e2d9;
          background-color: #fff;
          box-shadow: 1px 4px 6px 1px #cbcbcb;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 15px;
          .download_button_dropDown {
            width: 200px;
            height: 50px;
            border: 1px solid;
            border-radius: 30px;
            display: flex;
            flex-direction: row;
            justify-content: center;
            align-items: center;
            gap: 15px;
            background-color: #000;
            font-size: 1rem;
            color: #fff;
            transition: 250ms;
            span {
            }
            &:hover {
              transform: scale(1.02);
            }
            &:active {
              transform: scale(1);
            }
          }
        }
      }

      a {
        padding: 15px 20px;
        border-radius: 60px;
        background-color: #000000;
        transition: 150ms;
        cursor: pointer;
        display: flex;
        flex-direction: row;
        justify-content: center;
        align-items: center;
        border: 1px solid #000;
        &:hover {
          background-color: ${color.backgroundPrimary};

          button {
            span {
              color: #000;
            }
          }
          transform: scale(1.01);
        }
        &:active {
          transform: scale(1);
        }
        button {
          cursor: pointer;
          span {
            font-family: ver(--font-Jost);
            font-size: 1rem;
            color: #fff;
            cursor: pointer;
          }
        }
      }
    }
  }
  @media ${devices.tabletS} {
    .dropdown-content {
      .dropdown-text {
        padding: 0;
      }
      .button-wrapper {
        a {
          button {
            span {
              font-size: 0.8rem;
            }
          }
        }
        .download_botton_wrapper {
          .download_button {
            span {
              font-size: 0.8rem;
            }
          }
          .download_dropDown_wrapper {
            top: 100px;
          }
        }
      }
    }
  }
  @media ${devices.mobileL} {
    .dropdown-content {
      .dropdown-text {
        padding: 0;
      }
      .button-wrapper {
        a {
          button {
            span {
              font-size: 0.8rem;
            }
          }
        }
        .download_botton_wrapper {
          .download_button {
            span {
              font-size: 0.8rem;
            }
          }
          .download_dropDown_wrapper {
            top: 100px;
          }
        }
      }
    }
  }
  @media ${devices.mobileM} {
    .dropdown-content {
      .dropdown-text {
        padding: 0;
      }
      .button-wrapper {
        a {
          button {
            span {
              font-size: 0.8rem;
            }
          }
        }
        .download_botton_wrapper {
          .download_button {
            span {
              font-size: 0.8rem;
            }
          }
          .download_dropDown_wrapper {
            top: 100px;
          }
        }
      }
    }
  }
  @media ${devices.mobileS} {
    .dropdown-content {
      .dropdown-text {
        padding: 0;
      }
      .button-wrapper {
        a {
          button {
            span {
              font-size: 0.8rem;
            }
          }
        }
        .download_botton_wrapper {
          .download_button {
            span {
              font-size: 0.8rem;
            }
          }
          .download_dropDown_wrapper {
            top: 100px;
          }
        }
      }
    }
  }
`;

const SubCategoriesWrapper = styled.div`
  width: 100%;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 30px;
  padding: 0 0 15px 15px;
  @media ${devices.desktop} {
    grid-template-columns: repeat(2, 1fr);
  }
  @media ${devices.laptopL} {
    grid-template-columns: repeat(2, 1fr);
  }
  @media ${devices.laptopM} {
    grid-template-columns: repeat(2, 1fr);
  }
  @media ${devices.laptopS} {
    grid-template-columns: repeat(2, 1fr);
  }
  @media ${devices.tabletL} {
    grid-template-columns: repeat(1, 1fr);
  }
  @media ${devices.tabletS} {
    grid-template-columns: repeat(1, 1fr);
  }
  @media ${devices.mobileL} {
    grid-template-columns: repeat(1, 1fr);
  }
  @media ${devices.mobileM} {
    grid-template-columns: repeat(1, 1fr);
  }
  @media ${devices.mobileS} {
    grid-template-columns: repeat(1, 1fr);
  }
`;

const SubCategoriesContainer = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: flex-start;
  gap: 10px;
  .sub-category {
    transition: 200ms;
    font-size: 1rem;
    font-weight: 500;
    font-family: var(--font-Jost);
  }
`;

export default CatalogModal;
