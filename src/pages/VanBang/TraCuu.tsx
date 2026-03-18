import { Button, Form, Input, Select, Space, Table } from 'antd';
import { useMemo, useState } from 'react';
import { useModel } from 'umi';

const TraCuu = () => {
  const { books, decisions, searchDiplomas } = useModel('vanbang' as any) as import('@/models/vanbang').VanBangModel;
  const [form] = Form.useForm();
  const [results, setResults] = useState<any[]>([]);

  const [selectedBookId, setSelectedBookId] = useState<string>();
  const decisionOptions = useMemo(
    () => decisions.filter((d) => !selectedBookId || d.bookId === selectedBookId),
    [decisions, selectedBookId],
  );

  const handleSearch = async () => {
    const values = await form.validateFields();
    const params = {
      soHieu: values.soHieu,
      soVaoSo: values.soVaoSo,
      msv: values.msv,
      hoTen: values.hoTen,
      ngaySinh: values.ngaySinh,
      decisionId: values.decisionId,
    };
    const filled = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && `${v}`.trim() !== '');
    if (filled.length < 2) {
      form.setFields([{
        name: 'soHieu',
        errors: ['Phải nhập ít nhất 2 tham số tìm kiếm'],
      }]);
      return;
    }
    const data = searchDiplomas(params);
    setResults(data);
  };

  const columns = [
    { title: 'Số vào sổ', dataIndex: 'soVaoSo', key: 'soVaoSo', width: 120 },
    { title: 'Số hiệu', dataIndex: 'soHieu', key: 'soHieu', width: 160 },
    { title: 'MSV', dataIndex: 'msv', key: 'msv', width: 120 },
    { title: 'Họ tên', dataIndex: 'hoTen', key: 'hoTen', width: 220 },
    { title: 'Ngày sinh', dataIndex: 'ngaySinh', key: 'ngaySinh', width: 140 },
    {
      title: 'Quyết định',
      dataIndex: 'decisionId',
      key: 'decisionId',
      width: 160,
      render: (value: string) => decisions.find((d) => d.id === value)?.soQD || '-',
    },
  ];

  return (
    <div>
      <Form form={form} layout='vertical' style={{ maxWidth: 880 }}>
        <Space size='middle' wrap>
          <Form.Item name='soHieu' label='Số hiệu văn bằng'>
            <Input placeholder='Nhập số hiệu' />
          </Form.Item>
          <Form.Item name='soVaoSo' label='Số vào sổ'>
            <Input placeholder='Nhập số vào sổ' />
          </Form.Item>
          <Form.Item name='msv' label='Mã sinh viên'>
            <Input placeholder='Nhập MSV' />
          </Form.Item>
          <Form.Item name='hoTen' label='Họ tên'>
            <Input placeholder='Nhập họ tên' />
          </Form.Item>
          <Form.Item name='ngaySinh' label='Ngày sinh'>
            <Input placeholder='YYYY-MM-DD' />
          </Form.Item>
          <Form.Item name='bookId' label='Sổ văn bằng'>
            <Select
              placeholder='Chọn sổ'
              allowClear
              onChange={(value) => setSelectedBookId(value)}
              options={books.map((b) => ({ label: `${b.name} (${b.year})`, value: b.id }))}
            />
          </Form.Item>
          <Form.Item name='decisionId' label='Quyết định'>
            <Select placeholder='Chọn quyết định' allowClear options={decisionOptions.map((d) => ({ label: d.soQD, value: d.id }))} />
          </Form.Item>
          <Form.Item>
            <Button type='primary' onClick={handleSearch} style={{ marginTop: 30 }}>
              Tra cứu
            </Button>
          </Form.Item>
        </Space>
      </Form>
      <Table rowKey='id' dataSource={results} columns={columns} pagination={false} style={{ marginTop: 24 }} />
    </div>
  );
};

export default TraCuu;
