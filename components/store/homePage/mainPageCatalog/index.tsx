// import { Container } from 'components/store/storeLayout/common';
// import styled from 'styled-components';
// import color from 'components/store/lib/ui.colors';
// import { TGlobalState } from 'redux/types';
// import { useAppDispatch, useAppSelector } from 'redux/hooks';
// import CatalogModal from './CatalogModal';
// import { UseImagePaginat } from 'components/store/storeLayout/helpers';
// import { useEffect, useState } from 'react';
// import ImageSlider from './ImageSlider';
// import { devices } from 'components/store/lib/Devices';
// import { useInViewport } from 'components/store/storeLayout/useInViewport';
// import { fetchCategories, fetchTags } from 'redux/slicers/store/globalSlicer';
// import Loader from './Loader';

// const MainPageCatalog = (): JSX.Element => {
//   const dispatch = useAppDispatch();

//   const categoriesData = useAppSelector<TGlobalState['categories']>(
//     (state) => state.global.categories,
//   );

//   const isLoading = useAppSelector<TGlobalState['loading']>(
//     (state) => state.global.loading,
//   );

//   const [page, direction, setPage, paginateImage] = UseImagePaginat();
//   const [index, setIndex] = useState(0);
//   const { isInViewport, ref } = useInViewport();

//   useEffect(() => {
//     if (
//       isInViewport &&
//       (!categoriesData || categoriesData.length === 0) &&
//       !isLoading
//     ) {
//       dispatch(fetchCategories());
//       dispatch(fetchTags());
//     }
//   }, [isInViewport, isLoading, dispatch, categoriesData]);

//   if (isLoading && (!categoriesData || categoriesData.length === 0)) {
//     return (
//       <Container
//         flex_direction="column"
//         justify_content="center"
//         align_items="center"
//         ref={ref}
//       >
//         <Wrapper>
//           <Loader />
//         </Wrapper>
//       </Container>
//     );
//   }

//   if (!isLoading && (!categoriesData || categoriesData.length === 0)) {
//     return (
//       <Container
//         flex_direction="column"
//         justify_content="center"
//         align_items="center"
//         ref={ref}
//       >
//         <Wrapper>
//           <Loader />
//         </Wrapper>
//       </Container>
//     );
//   }

//   if (!categoriesData) {
//     return (
//       <Container
//         flex_direction="column"
//         justify_content="center"
//         align_items="center"
//         ref={ref}
//       >
//         <Wrapper>
//           <Loader />
//         </Wrapper>
//       </Container>
//     );
//   }

//   return (
//     <Container
//       flex_direction="column"
//       justify_content="center"
//       align_items="center"
//       bg_color={color.bgPrimary}
//       ref={ref}
//     >
//       <Wrapper>
//         <HeaderWrapper>
//           <div className="header-title-wrapper">
//             <h2>Ассортимент</h2>
//           </div>
//         </HeaderWrapper>

//         <CatalogContentWrapper role="navigation">
//           <ImageSlider
//             categories={categoriesData}
//             page={page}
//             index={index}
//             direction={direction}
//           />
//           <CatalogModal
//             paginateImage={paginateImage}
//             stateIndex={index}
//             setIndex={setIndex}
//             categories={categoriesData}
//           />
//         </CatalogContentWrapper>
//       </Wrapper>
//     </Container>
//   );
// };

// const Wrapper = styled.div`
//   max-width: 1500px;
//   width: 100%;
//   display: flex;
//   flex-direction: column;
//   align-items: center;
//   justify-content: center;
//   padding: 20px;
//   @media ${devices.laptopL} {
//     max-width: 1230px;
//   }
//   @media ${devices.laptopM} {
//     max-width: 1230px;
//   }
//   @media ${devices.laptopS} {
//     max-width: unset;
//   }
//   @media ${devices.tabletL} {
//     max-width: unset;
//   }
//   @media ${devices.tabletS} {
//     max-width: unset;
//   }
//   @media ${devices.mobileL} {
//     max-width: unset;
//   }
//   @media ${devices.mobileM} {
//     max-width: unset;
//   }
//   @media ${devices.mobileS} {
//     max-width: unset;
//   }
// `;
// const HeaderWrapper = styled.div`
//   width: 100%;
//   display: flex;
//   flex-direction: column;
//   justify-content: center;
//   align-items: center;
//   gap: 30px;
//   border-bottom: 1px solid ${color.textSecondary};
//   position: relative;
//   .header-title-wrapper {
//     max-width: 1500px;
//     width: 100%;
//     display: flex;
//     flex-direction: row;
//     justify-content: flex-end;
//     align-items: center;
//     padding: 0 30px 20px 0;
//     border-bottom: 1px solid ${color.textSecondary};
//     z-index: 2;
//     margin-bottom: -1px;
//     h2 {
//       font-size: 2rem;
//     }
//   }
//   .header-divder-wrapper {
//     width: 50%;
//     align-self: flex-end;
//     border-bottom: 20px solid ${color.textPrimary};
//     z-index: 1;
//     position: absolute;
//     top: 40px;
//     right: 0;
//   }
// `;

// const CatalogContentWrapper = styled.nav`
//   width: 100%;
//   display: flex;
//   flex-direction: row;
//   justify-content: center;
//   align-items: center;
//   padding: 30px 0;
//   gap: 100px;
//   @media ${devices.laptopS} {
//     flex-direction: column;
//     gap: 30px;
//   }
//   @media ${devices.tabletL} {
//     flex-direction: column;
//     gap: 30px;
//   }
//   @media ${devices.tabletS} {
//     flex-direction: column;
//     gap: 30px;
//   }
//   @media ${devices.mobileL} {
//     flex-direction: column;
//     gap: 30px;
//   }
//   @media ${devices.mobileM} {
//     flex-direction: column;
//     gap: 30px;
//   }

//   @media ${devices.mobileS} {
//     flex-direction: column;
//     gap: 30px;
//   }
// `;

// export default MainPageCatalog;

import { Container } from 'components/store/storeLayout/common';
import color from 'components/store/lib/ui.colors';
import { TGlobalState } from 'redux/types';
import { useAppDispatch, useAppSelector } from 'redux/hooks';
import CatalogModal from './CatalogModal';
import { UseImagePaginat } from 'components/store/storeLayout/helpers';
import { useEffect, useState } from 'react';
import ImageSlider from './ImageSlider';
import { useInViewport } from 'components/store/storeLayout/useInViewport';
import { fetchCategories, fetchTags } from 'redux/slicers/store/globalSlicer';
import Loader from './Loader';
import styles from './styles/MainPageCatalog.module.css';

const MainPageCatalog = (): JSX.Element => {
  const dispatch = useAppDispatch();

  const categoriesData = useAppSelector<TGlobalState['categories']>(
    (state) => state.global.categories,
  );

  const isLoading = useAppSelector<TGlobalState['loading']>(
    (state) => state.global.loading,
  );

  const [page, direction, setPage, paginateImage] = UseImagePaginat();
  const [index, setIndex] = useState(0);
  const { isInViewport, ref } = useInViewport();

  useEffect(() => {
    if (
      isInViewport &&
      (!categoriesData || categoriesData.length === 0) &&
      !isLoading
    ) {
      dispatch(fetchCategories());
      dispatch(fetchTags());
    }
  }, [isInViewport, isLoading, dispatch, categoriesData]);

  // Unified loading / empty state
  if (isLoading || !categoriesData || categoriesData.length === 0) {
    return (
      <Container
        flex_direction="column"
        justify_content="center"
        align_items="center"
        ref={ref}
      >
        <div className={styles.wrapper}>
          <Loader />
        </div>
      </Container>
    );
  }

  return (
    <Container
      flex_direction="column"
      justify_content="center"
      align_items="center"
      bg_color={color.bgPrimary}
      ref={ref}
    >
      <div className={styles.wrapper}>
        <div className={styles.headerWrapper}>
          <div className={styles.headerTitleWrapper}>
            <h2>Ассортимент</h2>
          </div>
        </div>

        <nav className={styles.catalogContentWrapper} role="navigation">
          <ImageSlider
            categories={categoriesData}
            page={page}
            index={index}
            direction={direction}
          />
          <CatalogModal
            paginateImage={paginateImage}
            stateIndex={index}
            setIndex={setIndex}
            categories={categoriesData}
          />
        </nav>
      </div>
    </Container>
  );
};

export default MainPageCatalog;
