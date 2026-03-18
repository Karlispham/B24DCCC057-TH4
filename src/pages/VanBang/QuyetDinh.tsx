import { Button, Form, Input, Modal, Select, Space, Table } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { useModel } from 'umi';
import MyDatePicker from '@/components/MyDatePicker';

const QuyetDinh = () => {
  const { books, decisions, addDecision, updateDecision, deleteDecision } = useModel('vanbang' as any) as import('@/models/vanbang').VanBangModel;
  const [bookId, setBookId] = useState<string>();
  const [visible, setVisible] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    if (!bookId && books.length) setBookId(books[0].id);
  }, [books, bookId]);

  const decisionList = useMemo(() => decisions.filter((d) => d.bookId === bookId), [decisions, bookId]);

  const openModal = (record?: any) => {
    setEditing(record);
    form.setFieldsValue(
      record
        ? {
            soQD: record.soQD,
            ngayBanHanh: record.ngayBanHanh,
            trichYeu: record.trichYeu,
          }
        : {
            soQD: '',
            ngayBanHanh: null,
            trichYeu: '',
          },
    );
    setVisible(true);
  };

  const handleOk = async () => {
    const values = await form.validateFields();
    if (!bookId) return;
    if (editing) {
      updateDecision(editing.id, {
        soQD: values.soQD,
        ngayBanHanh: values.ngayBanHanh,
        trichYeu: values.trichYeu,
      });
    } else {
      addDecision(bookId, values.soQD, values.ngayBanHanh, values.trichYeu);
    }
    setVisible(false);
    setEditing(null);
  };

  const columns = [
    { title: 'Số QĐ', dataIndex: 'soQD', key: 'soQD', width: 150 },
    { title: 'Ngày ban hành', dataIndex: 'ngayBanHanh', key: 'ngayBanHanh', width: 160 },
    { title: 'Trích yếu', dataIndex: 'trichYeu', key: 'trichYeu' },
    { title: 'Lượt tra cứu', dataIndex: 'searchCount', key: 'searchCount', width: 120 },
    {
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
                title: 'Xóa quyết định',
                content: 'Xóa quyết định sẽ xóa thông tin văn bằng liên quan.',
                onOk: () => deleteDecision(record.id),
              })
            }
          >
            Xóa
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 12, display: 'flex', gap: 12, alignItems: 'center' }}>
        <Select
          style={{ width: 260 }}
          value={bookId}
          placeholder='Chọn sổ văn bằng'
          onChange={setBookId}
          options={books.map((b) => ({ label: `${b.name} (${b.year})`, value: b.id }))}
        />
        <Button type='primary' onClick={() => openModal()} disabled={!bookId}>
          Thêm quyết định
        </Button>
      </div>
      <Table rowKey='id' dataSource={decisionList} columns={columns} pagination={false} />
      <Modal
        title={editing ? 'Sửa quyết định' : 'Thêm quyết định'}
        visible={visible}
        onOk={handleOk}
        onCancel={() => {
          setVisible(false);
          setEditing(null);
        }}
        destroyOnClose
      >
        <Form form={form} layout='vertical'>
          <Form.Item name='soQD' label='Số QĐ' rules={[{ required: true, message: 'Nhập số quyết định' }]}> 
            <Input />
          </Form.Item>
          <Form.Item name='ngayBanHanh' label='Ngày ban hành' rules={[{ required: true, message: 'Chọn ngày ban hành' }]}> 
            <MyDatePicker />
          </Form.Item>
          <Form.Item name='trichYeu' label='Trích yếu' rules={[{ required: true, message: 'Nhập trích yếu' }]}> 
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default QuyetDinh;
