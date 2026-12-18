// import { Button, Spin, Table } from 'antd';
// import { ColumnGroupType, ColumnType } from 'antd/lib/table/interface';
// import { AppContext } from 'common/context/AppContext';
// import { navigateTo } from 'common/helpers';
// import { handleDateFormatter } from 'common/helpers/handleDateFormatter';
// import { DataType } from 'common/interfaces/data-type.interface';
// import AdminLayout from 'components/admin/adminLayout/layout';
// import { columns } from 'components/admin/categories/constants';
// import { useRouter } from 'next/router';
// import { useContext, useEffect, useState } from 'react';
// import { useAppDispatch, useAppSelector } from 'redux/hooks';
// import { Page } from 'routes/constants';

// import {
//   clearCategories,
//   fetchCategories,
// } from '../../../redux/slicers/categoriesSlicer';
// import styles from './index.module.scss';
// import Head from 'next/head';

// const CategoriesPage = () => {
//   const [currentPage, setCurrentPage] = useState<number>(1);
//   const { offset, setOffset } = useContext(AppContext);

//   const dispatch = useAppDispatch();
//   const categories = useAppSelector((state) => state.categories.categories);
//   const isLoading = useAppSelector((state) => state.categories.loading);
//   const router = useRouter();

//   const dataSource = categories?.map(
//     ({ id, name, image, createdAt, updatedAt, url, parent }) => {
//       return {
//         key: id,
//         id,
//         name,
//         image,
//         createdAt: handleDateFormatter(createdAt),
//         updatedAt: handleDateFormatter(updatedAt),
//         url,
//         parent,
//       };
//     },
//   ) as unknown as DataType[];

//   useEffect(() => {
//     dispatch(
//       fetchCategories({
//         offset: String(offset),
//         limit: '20',
//         sortBy: 'id',
//         orderBy: 'ASC',
//       }),
//     );

//     return () => {
//       dispatch(clearCategories());
//       setOffset(0);
//     };
//   }, []);

//   return (
//     <>
//       <Head>
//         <title>Администрирование {`>`} Категории | NBHOZ</title>
//       </Head>
//       <div className={styles.categoriesHeader}>
//         <h1 className={styles.categoriesHeader__title}>Категории</h1>
//         <Button
//           className={styles.categoriesHeader__createCategoryButton}
//           type="primary"
//           onClick={navigateTo(router, Page.ADMIN_CREATE_CATEGORY)}
//         >
//           Создать новую категорию
//         </Button>
//       </div>
//       {isLoading ? (
//         <Spin className={styles.spinner} size="large" />
//       ) : (
//         <Table
//           scroll={{
//             // x: 1366,
//             y: 768,
//           }}
//           pagination={{
//             pageSize: 20,
//             current: currentPage,
//             locale: { items_per_page: '/ странице' },
//           }}
//           columns={
//             columns as (ColumnGroupType<DataType> | ColumnType<DataType>)[]
//           }
//           dataSource={dataSource}
//           onChange={(event) => {
//             const newOffset = ((event.current as number) - 1) * 20;
//             setOffset(newOffset);
//             dispatch(
//               fetchCategories({
//                 offset: String(newOffset),
//                 limit: '20',
//                 sortBy: 'id',
//                 orderBy: 'ASC',
//               }),
//             );
//             setCurrentPage(event.current as number);
//           }}
//         />
//       )}
//     </>
//   );
// };

// CategoriesPage.PageLayout = AdminLayout;

// export default CategoriesPage;

import { Button, Empty, Popconfirm, Popover, Spin } from 'antd';
import {
  DeleteOutlined,
  DownOutlined,
  EditOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import { AppContext } from 'common/context/AppContext';
import { navigateTo, openErrorNotification } from 'common/helpers';
import { imageFallback } from 'common/constants';
import AdminLayout from 'components/admin/adminLayout/layout';
import { useRouter } from 'next/router';
import { useContext, useEffect, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from 'redux/hooks';
import { Page, paths } from 'routes/constants';
import {
  clearCategories,
  deleteCategory,
  fetchCategories,
} from '../../../redux/slicers/categoriesSlicer';
import { Category } from 'swagger/services';
import Head from 'next/head';
import styles from './index.module.scss';

const CategoriesPage = () => {
  const { setOffset } = useContext(AppContext);
  const dispatch = useAppDispatch();
  const categories = useAppSelector((state) => state.categories.categories);
  const isLoading = useAppSelector((state) => state.categories.loading);
  const router = useRouter();

  // Load ALL categories in one shot — the grid needs parents + children
  useEffect(() => {
    dispatch(
      fetchCategories({
        offset: '0',
        limit: '1000',
        sortBy: 'id',
        orderBy: 'ASC',
      }),
    );

    return () => {
      dispatch(clearCategories());
      setOffset(0);
    };
  }, [dispatch, setOffset]);

  const parentCategories = useMemo(
    () => (categories || []).filter((c) => !c.parent),
    [categories],
  );

  const subcategoriesByParent = useMemo(() => {
    const map: Record<string, Category[]> = {};
    (categories || []).forEach((cat) => {
      if (cat.parent) {
        const parentId = String(cat.parent.id);
        if (!map[parentId]) map[parentId] = [];
        map[parentId].push(cat);
      }
    });
    return map;
  }, [categories]);

  const handleEdit = (id: string) => () => {
    router.push(`${paths[Page.ADMIN_CATEGORIES]}/${id}`);
  };

  const handleDelete = (id: string) => async () => {
    const result: any = await dispatch(deleteCategory(id));
    if (result.error) {
      openErrorNotification('Не удалось удалить категорию');
      return;
    }
    dispatch(
      fetchCategories({
        offset: '0',
        limit: '1000',
        sortBy: 'id',
        orderBy: 'ASC',
      }),
    );
  };

  const totalSubcategories =
    (categories?.length || 0) - parentCategories.length;

  return (
    <>
      <Head>
        <title>Администрирование {`>`} Категории | NBHOZ</title>
      </Head>

      <div className={styles.categoriesHeader}>
        <div className={styles.categoriesHeader__titleBlock}>
          <h1 className={styles.categoriesHeader__title}>Категории</h1>
          <p className={styles.categoriesHeader__subtitle}>
            {parentCategories.length} родительских · {totalSubcategories}{' '}
            подкатегорий
          </p>
        </div>
        <Button
          type="primary"
          size="large"
          icon={<PlusOutlined />}
          onClick={navigateTo(router, Page.ADMIN_CREATE_CATEGORY)}
        >
          Создать категорию
        </Button>
      </div>

      {isLoading ? (
        <Spin className={styles.spinner} size="large" />
      ) : parentCategories.length === 0 ? (
        <Empty description="Категорий пока нет" />
      ) : (
        <div className={styles.parentGrid}>
          {parentCategories.map((parent) => (
            <CategoryCard
              key={parent.id}
              category={parent}
              subcategories={subcategoriesByParent[String(parent.id)] || []}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </>
  );
};

interface CategoryCardProps {
  category: Category;
  subcategories: Category[];
  onEdit: (id: string) => () => void;
  onDelete: (id: string) => () => Promise<void>;
}

const CategoryCard = ({
  category,
  subcategories,
  onEdit,
  onDelete,
}: CategoryCardProps) => {
  return (
    <div className={styles.categoryCard}>
      <div className={styles.categoryCard__image}>
        <img
          src={`/api/images/${category.image}`}
          alt={category.name}
          onError={(e) => {
            e.currentTarget.src = imageFallback;
          }}
        />
      </div>

      <div className={styles.categoryCard__body}>
        <h3 className={styles.categoryCard__name}>{category.name}</h3>
        {category.url && (
          <p className={styles.categoryCard__url}>/{category.url}</p>
        )}
      </div>

      <div className={styles.categoryCard__actions}>
        <Popover
          trigger="click"
          placement="bottomLeft"
          content={
            !subcategories.length ? (
              <div className={styles.subcategoryEmpty}>Нет подкатегорий</div>
            ) : (
              <div className={styles.subcategoryGrid}>
                {subcategories.map((sub) => (
                  <SubcategoryCard
                    key={sub.id}
                    subcategory={sub}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                ))}
              </div>
            )
          }
        >
          <Button
            icon={<DownOutlined />}
            disabled={subcategories.length === 0}
            className={styles.categoryCard__subsButton}
          >
            Подкатегории ({subcategories.length})
          </Button>
        </Popover>

        <Button
          type="primary"
          icon={<EditOutlined />}
          onClick={onEdit(category.id as string)}
          className={styles.categoryCard__editButton}
        >
          Редактировать
        </Button>

        <Popconfirm
          title="Удалить категорию?"
          description={`Удалить «${category.name}»? Это действие необратимо.`}
          okText="Удалить"
          cancelText="Отмена"
          okButtonProps={{ danger: true }}
          onConfirm={onDelete(category.id as string)}
        >
          <Button
            danger
            icon={<DeleteOutlined />}
            className={styles.categoryCard__deleteButton}
            aria-label={`Удалить ${category.name}`}
          />
        </Popconfirm>
      </div>
    </div>
  );
};

interface SubcategoryCardProps {
  subcategory: Category;
  onEdit: (id: string) => () => void;
  onDelete: (id: string) => () => Promise<void>;
}

const SubcategoryCard = ({
  subcategory,
  onEdit,
  onDelete,
}: SubcategoryCardProps) => {
  return (
    <div
      role="button"
      tabIndex={0}
      className={styles.subcategoryCard}
      onClick={onEdit(subcategory.id as string)}
      onKeyDown={(e) => {
        // Only handle keyboard activation when the card itself is focused,
        // not when focus is on the nested delete button.
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onEdit(subcategory.id as string)();
        }
      }}
    >
      <div className={styles.subcategoryCard__image}>
        <img
          src={`/api/images/${subcategory.image}`}
          alt={subcategory.name}
          onError={(e) => {
            e.currentTarget.src = imageFallback;
          }}
        />
      </div>
      <span className={styles.subcategoryCard__name}>{subcategory.name}</span>

      <Popconfirm
        title="Удалить подкатегорию?"
        description={`Удалить «${subcategory.name}»?`}
        okText="Удалить"
        cancelText="Отмена"
        okButtonProps={{ danger: true }}
        onConfirm={onDelete(subcategory.id as string)}
      >
        <button
          type="button"
          className={styles.subcategoryCard__delete}
          onClick={(e) => e.stopPropagation()}
          aria-label={`Удалить ${subcategory.name}`}
        >
          <DeleteOutlined />
        </button>
      </Popconfirm>
    </div>
  );
};

CategoriesPage.PageLayout = AdminLayout;

export default CategoriesPage;
