import Head from 'next/head';
import { useEffect, useState } from 'react';
import StoreLayout from 'components/store/storeLayout/layouts';
import SEOstatic from 'components/store/SEO/SEOstatic';
import { baseUrl } from 'common/constant';
import DownloadLeadModal from 'ui-kit/DownloadLeadModal/index';
import { useAppDispatch, useAppSelector } from 'redux/hooks';
import { createDownloadRequest } from 'redux/slicers/downloadRequestsSlicer';
import {
  buildDownloadLeadDTO,
  storeLead,
} from 'common/helpers/downloadLead.helper';
import { handleProductDownload } from 'common/helpers/handlePriceListDownload.helper';
import ExcelJs from 'exceljs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { TGlobalState } from 'redux/types';
import { fetchCategories } from 'redux/slicers/store/globalSlicer';
import CategoryCard from 'components/store/DownloadsPage/CategoryCard';
import styles from './downloads.module.css';
import CategoryCardSkeletonGrid from 'components/store/DownloadsPage/CategoryCardSkeleton';

type PendingDownload = {
  format: 'excel' | 'pdf';
  categoryUrl?: string; // undefined → "download all"
  categoryName: string;
  requestedData: string;
};

const DownloadsPage = () => {
  const dispatch = useAppDispatch();
  const creating = useAppSelector((s) => s.downloadRequests.loading);
  const { categories, loading } = useAppSelector<TGlobalState>(
    (state) => state.global,
  );

  const [leadOpen, setLeadOpen] = useState(false);
  const [pendingDownload, setPendingDownload] =
    useState<PendingDownload | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [activeFormat, setActiveFormat] = useState<'excel' | 'pdf' | null>(
    null,
  );
  const [activeCategoryUrl, setActiveCategoryUrl] = useState<string | null>(
    null,
  );

  const isDownloading = activeFormat !== null;

  const openLead = (
    format: 'excel' | 'pdf',
    categoryUrl: string | undefined,
    categoryName: string,
  ) => {
    setPendingDownload({
      format,
      categoryUrl,
      categoryName,
      requestedData: categoryName,
    });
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
    setActiveCategoryUrl(categoryUrl ?? null);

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
          ...(categoryUrl ? { parent: categoryUrl } : {}),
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
      setActiveCategoryUrl(null);
      setLeadOpen(false);
      setPendingDownload(null);
    }
  };

  useEffect(() => {
    if (categories.length === 0) {
      dispatch(fetchCategories());
    }
  }, [dispatch]);

  // console.log(categories);

  return (
    <>
      <SEOstatic
        page={{
          realName: 'Скачать прайс-лист | NBHOZ',
          name: 'Скачать прайс-лист | NBHOZ',
          url: '/downloads',
          desc: 'Скачайте полный прайс-лист оптовых товаров для дома и бизнеса в формате Excel или PDF.',
          keywords:
            'скачать прайс, прайс-лист оптом, оптовые цены, товары для дома, NBHOZ',
          createdAt: '2023-10-18T00:00:00Z',
          updatedAt: new Date().toISOString(),
        }}
        image={`${baseUrl}/static/logo_800x800.png`}
      />
      <Head>
        <link rel="canonical" href={`${baseUrl}/downloads`} />
      </Head>

      <main className={styles.page}>
        {/* ---------- Hero ---------- */}
        <section className={styles.hero}>
          <h1 className={styles.title}>Прайс-лист NBHOZ</h1>
          <p className={styles.subtitle}>
            Скачайте полный каталог оптовых товаров для дома и бизнеса. Укажите
            телефон и город, чтобы получить файл.
          </p>

          <div className={styles.heroActions}>
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={() => openLead('excel', undefined, 'Все товары')}
              disabled={isDownloading}
            >
              {activeFormat === 'excel' && !activeCategoryUrl
                ? `Загрузка ${loadingProgress}%`
                : 'Скачать всё (Excel)'}
            </button>
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={() => openLead('pdf', undefined, 'Все товары')}
              disabled={isDownloading}
            >
              {activeFormat === 'pdf' && !activeCategoryUrl
                ? `Загрузка ${loadingProgress}%`
                : 'Скачать всё (PDF)'}
            </button>
          </div>

          <span className={styles.note}>
            Файл содержит актуальные цены, артикулы и минимальные партии.
          </span>
        </section>

        {/* ---------- Categories ---------- */}
        <section className={styles.categoriesSection}>
          <h2 className={styles.sectionTitle}>Прайс-листы по категориям</h2>

          {/* {loading ? (
            <div className={styles.state}>Загрузка категорий…</div>
          ) : !categories || categories.length === 0 ? (
            <div className={styles.state}>Нет доступных категорий</div>
          ) : (
            <div className={styles.grid}>
              {categories.map((category) => (
                <CategoryCard
                  key={category.id ?? category.url}
                  category={category}
                  onDownload={(format) =>
                    openLead(format, category.url, category.name ?? 'Категория')
                  }
                  activeFormat={activeFormat}
                  activeCategoryUrl={activeCategoryUrl}
                  progress={loadingProgress}
                  disabled={isDownloading}
                />
              ))}
            </div>
          )} */}

          {loading ? (
            <div className={styles.grid}>
              <CategoryCardSkeletonGrid count={8} />
            </div>
          ) : !categories || categories.length === 0 ? (
            <div className={styles.state}>Нет доступных категорий</div>
          ) : (
            <div className={styles.grid}>
              {categories.map((category) => (
                <CategoryCard
                  key={category.id ?? category.url}
                  category={category}
                  onDownload={(format) =>
                    openLead(format, category.url, category.name ?? 'Категория')
                  }
                  activeFormat={activeFormat}
                  activeCategoryUrl={activeCategoryUrl}
                  progress={loadingProgress}
                  disabled={isDownloading}
                />
              ))}
            </div>
          )}
        </section>
      </main>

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
    </>
  );
};

DownloadsPage.PageLayout = StoreLayout;
export default DownloadsPage;
