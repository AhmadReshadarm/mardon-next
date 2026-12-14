import Head from 'next/head';
import { useEffect, useMemo, useState } from 'react';
import { Table, Tag } from 'antd';
import { useAppDispatch, useAppSelector } from 'redux/hooks';
import AdminLayout from 'components/admin/adminLayout/layout';
import styles from './download-requests.module.css';
import { fetchDownloadRequests } from 'redux/slicers/downloadRequestsSlicer';
import { TDownloadRequests } from 'redux/types';
import { DownloadRequestResponse } from 'swagger/services';
import { columns } from 'components/admin/settings/downloadRequests/constants';
import CallModal from 'components/admin/settings/downloadRequests/CallModal';

const DEFAULT_SORT_BY = 'createdAt';
const DEFAULT_ORDER_BY: 'ASC' | 'DESC' = 'DESC';

const DownloadRequestsPage = () => {
  const dispatch = useAppDispatch();
  const { DownloadRequests, length, listLoading } =
    useAppSelector<TDownloadRequests>((s) => s.downloadRequests);

  const [sortBy, setSortBy] = useState(DEFAULT_SORT_BY);
  const [orderBy, setOrderBy] = useState<'ASC' | 'DESC'>(DEFAULT_ORDER_BY);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const [modalOpen, setModalOpen] = useState(false);
  const [activeRequest, setActiveRequest] =
    useState<DownloadRequestResponse | null>(null);

  // Initial load
  useEffect(() => {
    dispatch(
      fetchDownloadRequests({
        sortBy: DEFAULT_SORT_BY,
        orderBy: DEFAULT_ORDER_BY,
        offset: '0',
        limit: '20',
      }),
    );
  }, []);

  // ---------------------------------------------------------------------
  // Controlled sortOrder on columns — keeps the header indicator in sync
  // with sortBy / orderBy at all times (survives page changes, refreshes).
  // ---------------------------------------------------------------------
  const columnsWithSort = useMemo(
    () =>
      (columns as any[]).map((col) =>
        col.sorter
          ? {
              ...col,
              sortOrder:
                sortBy === col.key
                  ? orderBy === 'ASC'
                    ? 'ascend'
                    : 'descend'
                  : null,
            }
          : col,
      ),
    [sortBy, orderBy],
  );

  const dataSource = useMemo(
    () => DownloadRequests.map((r) => ({ ...r, key: r.id })),
    [DownloadRequests],
  );

  const activeRequestLive = useMemo(
    () =>
      activeRequest
        ? DownloadRequests.find((r) => r.id === activeRequest.id) ??
          activeRequest
        : null,
    [activeRequest, DownloadRequests],
  );

  // ---------------------------------------------------------------------
  // Single Table onChange — handles BOTH pagination and sort changes so we
  // never fire two fetches for one interaction.
  // ---------------------------------------------------------------------
  const handleTableChange = (pagination: any, _filters: any, sorter: any) => {
    const page = pagination?.current ?? currentPage;
    const size = pagination?.pageSize ?? pageSize;

    setCurrentPage(page);
    setPageSize(size);

    // Normalise — antd gives an object for single sort, an array for multi
    const s = Array.isArray(sorter) ? sorter[0] : sorter;

    let nextSortBy = sortBy;
    let nextOrderBy = orderBy;

    if (s) {
      if (s.order) {
        // ascend → DESC toggle works because antd uses our controlled
        // sortOrder as the "current" state to compute the next one.
        nextSortBy = s.field;
        nextOrderBy = s.order === 'ascend' ? 'ASC' : 'DESC';
      } else {
        // Third click on the same column → antd clears the sort.
        // Revert to the page default so the request always carries a
        // deterministic sortBy / orderBy.
        nextSortBy = DEFAULT_SORT_BY;
        nextOrderBy = DEFAULT_ORDER_BY;
      }
      setSortBy(nextSortBy);
      setOrderBy(nextOrderBy);
    }

    dispatch(
      fetchDownloadRequests({
        sortBy: nextSortBy,
        orderBy: nextOrderBy,
        offset: String((page - 1) * size),
        limit: String(size),
      }),
    );
  };

  return (
    <>
      <Head>
        <title>
          Администрирование {`>`} Настройки {`>`} Запросы на скачивание | NBHOZ
        </title>
      </Head>

      <div className={styles.pageHeader}>
        <h1 className={styles.title}>Запросы на скачивание</h1>
        <div className={styles.stats}>
          <Tag color="blue">Всего: {length}</Tag>
        </div>
      </div>

      <Table
        loading={listLoading}
        scroll={{ y: 700 }}
        columns={columnsWithSort as any}
        dataSource={dataSource}
        pagination={{
          current: currentPage,
          pageSize,
          total: length,
          showSizeChanger: true,
          pageSizeOptions: [12, 24, 36, 50, 100],
        }}
        onChange={handleTableChange}
        onRow={(record) => ({
          onClick: (e) => {
            const t = e.target as HTMLElement;
            if (t.closest('button') || t.closest('a')) return;
            setActiveRequest(record);
            setModalOpen(true);
          },
          style: { cursor: 'pointer' },
        })}
      />

      <CallModal
        open={modalOpen}
        request={activeRequestLive}
        onClose={() => {
          setModalOpen(false);
          setActiveRequest(null);
        }}
      />
    </>
  );
};

DownloadRequestsPage.PageLayout = AdminLayout;
export default DownloadRequestsPage;
