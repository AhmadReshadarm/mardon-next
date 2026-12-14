import { ColumnsType } from 'antd/lib/table';
import { Tag } from 'antd';
import { DownloadRequestResponse } from 'swagger/services';
import { formatDate } from './helpers';
import styles from '../../../../pages/admin/settings/download-requests/download-requests.module.css';

export interface DownloadRequestRow extends DownloadRequestResponse {
  key?: string;
}

export const columns: ColumnsType<DownloadRequestRow> = [
  {
    title: 'ID',
    dataIndex: 'id',
    key: 'id',
    width: 70,
    sorter: true,
  },
  {
    title: 'Телефон',
    dataIndex: 'phone',
    key: 'phone',
    width: 160,
    sorter: true,
    render: (v: string) => <span className={styles.phoneCell}>{v}</span>,
  },
  {
    title: 'Город',
    dataIndex: 'city',
    key: 'city',
    width: 140,
    sorter: true,
  },
  {
    title: 'Формат',
    dataIndex: 'format',
    key: 'format',
    width: 100,
    render: (v: string) => <Tag>{v}</Tag>,
  },
  {
    title: 'Устройство',
    dataIndex: 'deviceType',
    key: 'deviceType',
    width: 110,
    render: (v: string) => <Tag color={deviceColor(v)}>{v}</Tag>,
  },
  {
    title: 'Запрошено',
    dataIndex: 'requestedData',
    key: 'requestedData',
    width: 180,
    ellipsis: true,
  },
  {
    title: 'Страница',
    dataIndex: 'sourcePage',
    key: 'sourcePage',
    width: 160,
    ellipsis: true,
  },
  {
    title: 'IP',
    dataIndex: 'ipAddress',
    key: 'ipAddress',
    width: 130,
    ellipsis: true,
  },
  {
    title: 'Дата',
    dataIndex: 'createdAt',
    key: 'createdAt',
    width: 160,
    sorter: true,
    render: (v: string) => formatDate(v),
  },
  {
    title: 'Звонки',
    key: 'calls',
    width: 220,
    render: (_, record) => {
      const calls = record.calls ?? [];
      if (calls.length === 0) {
        return <span className={styles.noCalls}>—</span>;
      }
      const latest = [...calls].sort(
        (a, b) =>
          new Date(b.calledAt ?? 0).getTime() -
          new Date(a.calledAt ?? 0).getTime(),
      )[0];
      return (
        <div className={styles.callCell}>
          <Tag>{calls.length} звонк.</Tag>
          {latest?.saleSuccessful && <Tag color="green">Продажа</Tag>}
          {latest?.customerResponse === 'positive' && (
            <Tag color="blue">Положительный</Tag>
          )}
          {latest?.customerResponse === 'negative' && (
            <Tag color="red">Отрицательный</Tag>
          )}
          {!latest?.pickedUp && <Tag color="orange">Не ответил</Tag>}
        </div>
      );
    },
  },
];

const deviceColor = (v?: string) => {
  switch (v) {
    case 'mobile':
      return 'magenta';
    case 'tablet':
      return 'purple';
    case 'desktop':
      return 'cyan';
    default:
      return 'default';
  }
};
