import Head from 'next/head';
import { useState } from 'react';
import styled from 'styled-components';
import StoreLayout from 'components/store/storeLayout/layouts';
import SEOstatic from 'components/store/SEO/SEOstatic';
import { devices } from 'components/store/lib/Devices';
import { baseUrl } from 'common/constant';
import DownloadLeadModal from 'components/store/DownloadLeadModal';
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

const DownloadsPage = () => {
  const dispatch = useAppDispatch();
  const creating = useAppSelector((s) => s.downloadRequests.loading);

  const [leadOpen, setLeadOpen] = useState(false);
  const [pendingFormat, setPendingFormat] = useState<'excel' | 'pdf' | null>(
    null,
  );
  const [loadingData, setLoadingData] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [activeFormat, setActiveFormat] = useState<'excel' | 'pdf' | null>(
    null,
  );

  const openLead = (format: 'excel' | 'pdf') => {
    setPendingFormat(format);
    setLeadOpen(true);
  };

  const handleLeadSubmit = async (lead: { phone: string; city: string }) => {
    if (!pendingFormat) return;
    const format = pendingFormat;

    const dto = buildDownloadLeadDTO({
      phone: lead.phone,
      city: lead.city,
      format,
      sourcePage: window.location.pathname,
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
        { offset: '0', limit: '10000', orderBy: 'DESC', sortBy: 'id' },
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
      setPendingFormat(null);
    }
  };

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

      <Wrapper>
        <Hero>
          <h1>Прайс-лист NBHOZ</h1>
          <p>
            Скачайте полный каталог оптовых товаров для дома и бизнеса. Укажите
            телефон и город, чтобы получить файл.
          </p>

          <Buttons>
            <DownloadBtn
              type="button"
              onClick={() => openLead('excel')}
              disabled={loadingData}
            >
              {loadingData && activeFormat === 'excel'
                ? `Загрузка ${loadingProgress}%`
                : 'Скачать Excel'}
            </DownloadBtn>
            <DownloadBtn
              type="button"
              onClick={() => openLead('pdf')}
              disabled={loadingData}
            >
              {loadingData && activeFormat === 'pdf'
                ? `Загрузка ${loadingProgress}%`
                : 'Скачать PDF'}
            </DownloadBtn>
          </Buttons>

          <Note>
            Файл содержит актуальные цены, артикулы и минимальные партии.
          </Note>
        </Hero>
      </Wrapper>

      <DownloadLeadModal
        open={leadOpen}
        format={pendingFormat}
        submitting={creating}
        onClose={() => {
          setLeadOpen(false);
          setPendingFormat(null);
        }}
        onSubmit={handleLeadSubmit}
      />
    </>
  );
};

DownloadsPage.PageLayout = StoreLayout;
export default DownloadsPage;

// ----------------------------- styles -----------------------------

const Wrapper = styled.div`
  width: 100%;
  min-height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;

  @media ${devices.mobileL} {
    padding: 30px 16px;
  }
`;

const Hero = styled.div`
  max-width: 640px;
  width: 100%;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;

  h1 {
    font-size: 2.2rem;
    font-family: var(--font-Jost);
  }
  p {
    font-size: 1rem;
    color: #555;
    max-width: 520px;
  }
`;

const Buttons = styled.div`
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  justify-content: center;
  margin-top: 12px;
`;

const DownloadBtn = styled.button`
  padding: 14px 28px;
  border-radius: 30px;
  background: #000;
  color: #fff;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: 200ms;
  &:hover:not(:disabled) {
    transform: scale(1.03);
  }
  &:active:not(:disabled) {
    transform: scale(1);
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const Note = styled.span`
  font-size: 0.85rem;
  color: #888;
  margin-top: 8px;
`;
