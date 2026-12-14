import { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Form,
  DatePicker,
  Switch,
  Input,
  Select,
  Button,
  Tag,
  Popconfirm,
  Empty,
} from 'antd';
import dayjs from 'dayjs';
import { useAppDispatch, useAppSelector } from 'redux/hooks';
import {
  createDownloadCall,
  updateDownloadCall,
  deleteDownloadCall,
} from 'redux/slicers/downloadRequestsSlicer';
import {
  DownloadRequestResponse,
  DownloadCallDTO,
  EnumDownloadCallDTOCustomerResponse,
} from 'swagger/services';
import { TDownloadRequests } from 'redux/types';
import { formatDate, formatDuration } from './helpers';
import styles from './CallModal.module.css';

const { Option } = Select;
const { TextArea } = Input;

type Props = {
  open: boolean;
  request: DownloadRequestResponse | null;
  onClose: () => void;
};

interface CallFormValues {
  calledAt: any;
  pickedUp: boolean;
  durationSeconds: number;
  customerResponse: 'positive' | 'negative' | null;
  note: string;
  saleSuccessful: boolean;
}

export default function CallModal({ open, request, onClose }: Props) {
  const dispatch = useAppDispatch();
  const { callSaving } = useAppSelector<TDownloadRequests>(
    (s) => s.downloadRequests,
  );

  const [form] = Form.useForm<CallFormValues>();
  const [editingCallId, setEditingCallId] = useState<string | null>(null);

  // Reset form whenever a different request opens
  useEffect(() => {
    if (!open) return;
    setEditingCallId(null);
    form.resetFields();
    form.setFieldsValue({
      calledAt: dayjs(),
      pickedUp: false,
      durationSeconds: 0,
      customerResponse: null,
      note: '',
      saleSuccessful: false,
    });
  }, [open, request?.id]);

  const calls = useMemo(() => {
    const arr = request?.calls ?? [];
    return [...arr].sort(
      (a, b) =>
        new Date(b.calledAt ?? 0).getTime() -
        new Date(a.calledAt ?? 0).getTime(),
    );
  }, [request?.calls]);

  const handleEdit = (call: any) => {
    setEditingCallId(call.id);
    form.setFieldsValue({
      calledAt: dayjs(call.calledAt),
      pickedUp: call.pickedUp ?? false,
      durationSeconds: call.durationSeconds ?? 0,
      customerResponse: call.customerResponse ?? null,
      note: call.note ?? '',
      saleSuccessful: call.saleSuccessful ?? false,
    });
  };

  const handleCancelEdit = () => {
    setEditingCallId(null);
    form.resetFields();
    form.setFieldsValue({
      calledAt: dayjs(),
      pickedUp: false,
      durationSeconds: 0,
      customerResponse: null,
      note: '',
      saleSuccessful: false,
    });
  };

  const handleSubmit = async (values: CallFormValues) => {
    if (!request) return;

    const body: DownloadCallDTO = {
      calledAt: values.calledAt
        ? values.calledAt.toISOString()
        : new Date().toISOString(),
      pickedUp: Boolean(values.pickedUp),
      durationSeconds: Number(values.durationSeconds) || 0,
      // ← cast the string literal to the generated enum, undefined when empty
      customerResponse: values.customerResponse
        ? (values.customerResponse as unknown as EnumDownloadCallDTOCustomerResponse)
        : undefined,
      // ← note: null → undefined (DTO has `note?: string`)
      note: values.note || undefined,
      saleSuccessful: Boolean(values.saleSuccessful),
    };

    if (editingCallId) {
      await dispatch(
        updateDownloadCall({
          requestId: request.id!,
          callId: editingCallId,
          body,
        }),
      );
    } else {
      await dispatch(
        createDownloadCall({
          requestId: request.id!,
          body,
        }),
      );
    }

    handleCancelEdit();
  };

  const handleDelete = (callId: string) => {
    if (!request) return;
    dispatch(deleteDownloadCall({ requestId: request.id!, callId }));
  };

  if (!request) return null;

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={820}
      title={null}
      destroyOnClose
    >
      <div className={styles.header}>
        <div className={styles.headerTitle}>Звонки по заявке #{request.id}</div>
        <div className={styles.requestInfo}>
          <InfoItem label="Телефон" value={request.phone} mono />
          <InfoItem label="Город" value={request.city} />
          <InfoItem label="Формат" value={request.format} />
          <InfoItem label="Запрошено" value={request.requestedData} />
          <InfoItem label="Создано" value={formatDate(request.createdAt)} />
        </div>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionTitle}>
          История звонков ({calls.length})
        </div>
        {calls.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="Ещё не было звонков"
          />
        ) : (
          <div className={styles.callList}>
            {calls.map((call) => (
              <div
                key={call.id}
                className={`${styles.callCard} ${
                  editingCallId === call.id ? styles.callCardEditing : ''
                }`}
              >
                <div className={styles.callCardHead}>
                  <div className={styles.callCardDate}>
                    {formatDate(call.calledAt)}
                  </div>
                  <div className={styles.callCardBadges}>
                    {call.pickedUp ? (
                      <Tag color="green">Ответил</Tag>
                    ) : (
                      <Tag color="orange">Не ответил</Tag>
                    )}
                    {call.customerResponse === 'positive' && (
                      <Tag color="blue">Положительно</Tag>
                    )}
                    {call.customerResponse === 'negative' && (
                      <Tag color="red">Отрицательно</Tag>
                    )}
                    {call.saleSuccessful && <Tag color="green">✓ Продажа</Tag>}
                    <Tag>{formatDuration(call.durationSeconds)}</Tag>
                  </div>
                </div>
                {call.note && (
                  <div className={styles.callNote}>{call.note}</div>
                )}
                <div className={styles.callActions}>
                  <Button
                    size="small"
                    type="default"
                    onClick={() => handleEdit(call)}
                  >
                    Редактировать
                  </Button>
                  <Popconfirm
                    title="Удалить эту запись о звонке?"
                    okText="Удалить"
                    cancelText="Отмена"
                    onConfirm={() => handleDelete(call.id!)}
                  >
                    <Button size="small" danger>
                      Удалить
                    </Button>
                  </Popconfirm>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={styles.section}>
        <div className={styles.sectionTitle}>
          {editingCallId ? 'Редактировать звонок' : 'Добавить новый звонок'}
        </div>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className={styles.form}
        >
          <div className={styles.formRow}>
            <Form.Item
              label="Дата и время"
              name="calledAt"
              rules={[{ required: true, message: 'Укажите дату' }]}
              className={styles.formItemHalf}
            >
              <DatePicker
                showTime={{ format: 'HH:mm' }}
                format="DD.MM.YYYY HH:mm"
                style={{ width: '100%' }}
              />
            </Form.Item>

            <Form.Item
              label="Ответили?"
              name="pickedUp"
              valuePropName="checked"
              className={styles.formItemQuarter}
            >
              <Switch />
            </Form.Item>

            <Form.Item
              label="Длительность (сек)"
              name="durationSeconds"
              className={styles.formItemQuarter}
            >
              <Input type="number" min={0} />
            </Form.Item>
          </div>

          <div className={styles.formRow}>
            <Form.Item
              label="Реакция клиента"
              name="customerResponse"
              className={styles.formItemHalf}
            >
              <Select allowClear placeholder="Выберите реакцию">
                <Option value="positive">Положительная</Option>
                <Option value="negative">Отрицательная</Option>
              </Select>
            </Form.Item>

            <Form.Item
              label="Продажа состоялась?"
              name="saleSuccessful"
              valuePropName="checked"
              className={styles.formItemHalf}
            >
              <Switch />
            </Form.Item>
          </div>

          <Form.Item label="Заметка" name="note">
            <TextArea
              rows={3}
              placeholder="Опишите, о чём говорили с клиентом…"
              maxLength={2000}
              showCount
            />
          </Form.Item>

          <div className={styles.formActions}>
            {editingCallId && (
              <Button onClick={handleCancelEdit}>Отмена</Button>
            )}
            <Button type="primary" htmlType="submit" loading={callSaving}>
              {editingCallId ? 'Обновить звонок' : 'Добавить звонок'}
            </Button>
          </div>
        </Form>
      </div>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
const InfoItem = ({
  label,
  value,
  mono,
}: {
  label: string;
  value?: string | null;
  mono?: boolean;
}) => (
  <div className={styles.infoItem}>
    <span className={styles.infoLabel}>{label}</span>
    <span className={`${styles.infoValue} ${mono ? styles.mono : ''}`}>
      {value || '—'}
    </span>
  </div>
);
