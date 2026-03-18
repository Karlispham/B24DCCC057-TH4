import { Button, Form, Input, InputNumber, Modal, Select, Space, Table } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { useModel } from 'umi';
import MyDatePicker from '@/components/MyDatePicker';

const renderFieldInput = (type: string, name: string) => {
  switch (type) {
    case 'number':
      return <InputNumber style={{ width: '100%' }} />;
    case 'date':
      return <MyDatePicker />;
    default:
      return <Input />;
  }
};

const ThongTinVanBang = () => {
  const { books, decisions, fields, diplomas, addDiploma, updateDiploma, deleteDiploma } = useModel('vanbang' as any) as import('@/models/vanbang').VanBangModel;
  const [bookId, setBookId] = useState<string>();
  const [decisionId, setDecisionId] = useState<string>();
  const [visible, setVisible] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    if (!bookId && books.length) setBookId(books[0].id);
  }, [books, bookId]);

  useEffect(() => {
    if (!decisionId && bookId) {
      const ds = decisions.filter((d) => d.bookId === bookId);
      if (ds.length) setDecisionId(ds[0].id);
    }
  }, [bookId, decisions, decisionId]);

  const decisionOptions = useMemo(
    () => decisions.filter((d) => d.bookId === bookId),
    [decisions, bookId],
  );

  const records = useMemo(
    () => diplomas.filter((d) => d.bookId === bookId && (!decisionId || d.decisionId === decisionId)),
    [diplomas, bookId, decisionId],
  );

  const openModal = (record?: any) => {
    setEditing(record);
    const base = record
      ? {
          bookId: record.bookId,
          decisionId: record.decisionId,
          msv: record.msv,
          hoTen: record.hoTen,
          ngaySinh: record.ngaySinh,
          ...record.fields,
        }
      : {
          bookId,
          decisionId,
          msv: '',
          hoTen: '',
          ngaySinh: null,
        };
    form.setFieldsValue(base);
    setVisible(true);
  };

  const handleOk = async () => {
    const values = await form.validateFields();
    const fieldValues: Record<string, any> = {};
    fields.forEach((f) => {
      fieldValues[f.key] = values[f.key] ?? null;
    });
    if (editing) {
      updateDiploma(editing.id, {
        msv: values.msv,
        hoTen: values.hoTen,
        ngaySinh: values.ngaySinh,
        fields: fieldValues,
        decisionId: values.decisionId,
      });
    } else {
      addDiploma(values.bookId, values.decisionId, values.msv, values.hoTen, values.ngaySinh, fieldValues);
    }
    setVisible(false);
    setEditing(null);
  };

  const columns = useMemo(() => {
    const base = [
      { title: 'Số vào sổ', dataIndex: 'soVaoSo', key: 'soVaoSo', width: 120 },
      { title: 'Số hiệu', dataIndex: 'soHieu', key: 'soHieu', width: 160 },
      { title: 'MSV', dataIndex: 'msv', key: 'msv', width: 120 },
      { title: 'Họ tên', dataIndex: 'hoTen', key: 'hoTen', width: 220 },
      { title: 'Ngày sinh', dataIndex: 'ngaySinh', key: 'ngaySinh', width: 140 },
    ];
    const dynamic = fields.map((f) => ({ title: f.label, dataIndex: ['fields', f.key], key: f.key, width: 160 }));
    const actions = {
      title: 'Thao tác',
      key: 'action',
      width: 180,
      render: (record: any) => (
        <Space>
          <Button size='small' onClick={() => openModal(record)}>
            Sửa
          </Button>
          <Button
            size='small'
            danger
            onClick={() =>
              Modal.confirm({
                title: 'Xóa thông tin văn bằng',
                onOk: () => deleteDiploma(record.id),
              })
            }
          >
            Xóa
          </Button>
        </Space>
      ),
    };
    return [...base, ...dynamic, actions];
  }, [fields]);

  return (
    <div>
      <div style={{ marginBottom: 12, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <Select
          style={{ width: 220 }}
          value={bookId}
          placeholder='Chọn sổ văn bằng'
          onChange={setBookId}
          options={books.map((b) => ({ label: `${b.name} (${b.year})`, value: b.id }))}
        />
        <Select
          style={{ width: 260 }}
          value={decisionId}
          placeholder='Chọn quyết định'
          onChange={setDecisionId}
          options={decisionOptions.map((d) => ({ label: d.soQD, value: d.id }))}
          disabled={!bookId}
        />
        <Button type='primary' onClick={() => openModal()} disabled={!bookId || !decisionId}>
          Thêm thông tin văn bằng
        </Button>
      </div>
      <Table rowKey='id' dataSource={records} columns={columns} pagination={false} scroll={{ x: 'max-content' }} />
      <Modal
        title={editing ? 'Sửa thông tin văn bằng' : 'Thêm thông tin văn bằng'}
        visible={visible}
        onOk={handleOk}
        onCancel={() => {
          setVisible(false);
          setEditing(null);
        }}
        destroyOnClose
        width={820}
      >
        <Form form={form} layout='vertical'>
          <Form.Item
            name='bookId'
            label='Sổ văn bằng'
            rules={[{ required: true, message: 'Chọn sổ văn bằng' }]}
          >
            <Select options={books.map((b) => ({ label: `${b.name} (${b.year})`, value: b.id }))} />
          </Form.Item>
          <Form.Item
            name='decisionId'
            label='Quyết định'
            rules={[{ required: true, message: 'Chọn quyết định' }]}
          >
            <Select options={decisionOptions.map((d) => ({ label: d.soQD, value: d.id }))} />
          </Form.Item>
          <Form.Item name='msv' label='Mã sinh viên' rules={[{ required: true, message: 'Nhập mã sinh viên' }]}> 
            <Input />
          </Form.Item>
          <Form.Item name='hoTen' label='Họ tên' rules={[{ required: true, message: 'Nhập họ tên' }]}> 
            <Input />
          </Form.Item>
          <Form.Item name='ngaySinh' label='Ngày sinh' rules={[{ required: true, message: 'Chọn ngày sinh' }]}> 
            <MyDatePicker />
          </Form.Item>
          {fields.map((field) => (
            <Form.Item key={field.id} name={field.key} label={field.label}>
              {renderFieldInput(field.type, field.key)}
            </Form.Item>
          ))}
        </Form>
      </Modal>
    </div>
  );
};

export default ThongTinVanBang;
