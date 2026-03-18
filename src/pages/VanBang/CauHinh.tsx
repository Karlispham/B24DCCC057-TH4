import { Button, Form, Input, Modal, Select, Space, Table } from 'antd';
import { useMemo, useState } from 'react';
import { useModel } from 'umi';

const fieldTypes = [
  { value: 'string', label: 'Chuỗi' },
  { value: 'number', label: 'Số' },
  { value: 'date', label: 'Ngày' },
];

const CauHinh = () => {
  const { fields, addField, deleteField } = useModel('vanbang' as any) as import('@/models/vanbang').VanBangModel;
  const [visible, setVisible] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form] = Form.useForm();

  const dataSource = useMemo(() => [...fields], [fields]);

  const openModal = (record?: any) => {
    setEditing(record);
    form.setFieldsValue(record ? { label: record.label, type: record.type } : { label: '', type: 'string' });
    setVisible(true);
  };

  const handleOk = async () => {
    const values = await form.validateFields();
    addField(values.label, values.type);
    setVisible(false);
    setEditing(null);
  };

  const columns = [
    { title: 'Tên trường', dataIndex: 'label', key: 'label' },
    { title: 'Loại dữ liệu', dataIndex: 'type', key: 'type', width: 140 },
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
                title: 'Xóa trường',
                content: 'Xóa trường sẽ xoá dữ liệu tương ứng trên các văn bằng.',
                onOk: () => deleteField(record.id),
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
      <Button type='primary' style={{ marginBottom: 12 }} onClick={() => openModal()}>
        Thêm trường
      </Button>
      <Table rowKey='id' dataSource={dataSource} columns={columns} pagination={false} />
      <Modal
        title={editing ? 'Sửa trường' : 'Thêm trường'}
        visible={visible}
        onOk={handleOk}
        onCancel={() => {
          setVisible(false);
          setEditing(null);
        }}
        destroyOnClose
      >
        <Form form={form} layout='vertical'>
          <Form.Item name='label' label='Tên trường' rules={[{ required: true, message: 'Nhập tên trường' }]}> 
            <Input />
          </Form.Item>
          <Form.Item name='type' label='Loại dữ liệu' rules={[{ required: true, message: 'Chọn loại dữ liệu' }]}> 
            <Select options={fieldTypes} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default CauHinh;
