import { Button, Form, Input, InputNumber, Modal, Space, Table } from 'antd';
import { useMemo, useState } from 'react';
import { useModel } from 'umi';

const SoVanBang = () => {
  const { books, addBook, updateBook, deleteBook } = useModel('vanbang' as any) as import('@/models/vanbang').VanBangModel;
  const [visible, setVisible] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form] = Form.useForm();

  const dataSource = useMemo(() => [...books], [books]);

  const openModal = (record?: any) => {
    setEditing(record);
    form.setFieldsValue(record ? { year: record.year, name: record.name } : { year: undefined, name: '' });
    setVisible(true);
  };

  const handleOk = async () => {
    const values = await form.validateFields();
    if (editing) {
      updateBook(editing.id, { year: values.year, name: values.name });
    } else {
      addBook(values.year, values.name);
    }
    setVisible(false);
    setEditing(null);
  };

  const columns = [
    { title: 'Năm', dataIndex: 'year', key: 'year', width: 120 },
    { title: 'Tên sổ', dataIndex: 'name', key: 'name' },
    {
      title: 'Số tiếp theo',
      dataIndex: 'nextNumber',
      key: 'nextNumber',
      width: 140,
      render: (value: number) => value || 1,
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 200,
      render: (record: any) => (
        <Space>
          <Button size='small' onClick={() => openModal(record)}>
            Sửa
          </Button>
          <Button
            size='small'
            danger
            onClick={() => {
              Modal.confirm({
                title: 'Xóa sổ văn bằng',
                content: 'Xóa sổ sẽ xóa quyết định và thông tin văn bằng liên quan.',
                onOk: () => deleteBook(record.id),
              });
            }}
          >
            Xóa
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Button type='primary' style={{ marginBottom: 12 }} onClick={() => openModal()}>
        Thêm sổ mới
      </Button>
      <Table rowKey='id' dataSource={dataSource} columns={columns} pagination={false} />
      <Modal
        title={editing ? 'Sửa sổ văn bằng' : 'Thêm sổ văn bằng'}
        visible={visible}
        onOk={handleOk}
        onCancel={() => {
          setVisible(false);
          setEditing(null);
        }}
        destroyOnClose
      >
        <Form form={form} layout='vertical'>
          <Form.Item name='year' label='Năm' rules={[{ required: true, message: 'Nhập năm' }]}> 
            <InputNumber style={{ width: '100%' }} min={2000} max={2100} />
          </Form.Item>
          <Form.Item name='name' label='Tên sổ' rules={[{ required: true, message: 'Nhập tên sổ' }]}> 
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default SoVanBang;
