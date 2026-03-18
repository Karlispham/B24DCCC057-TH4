import { Card, Tabs } from 'antd';
import SoVanBang from './SoVanBang';
import QuyetDinh from './QuyetDinh';
import CauHinh from './CauHinh';
import ThongTinVanBang from './ThongTinVanBang';
import TraCuu from './TraCuu';

const { TabPane } = Tabs;

const VanBangPage = () => {
  return (
    <Card>
      <Tabs defaultActiveKey='so-van-bang' type='card'>
        <TabPane tab='Sổ văn bằng' key='so-van-bang'>
          <SoVanBang />
        </TabPane>
        <TabPane tab='Quyết định tốt nghiệp' key='quyet-dinh'>
          <QuyetDinh />
        </TabPane>
        <TabPane tab='Cấu hình biểu mẫu' key='cau-hinh'>
          <CauHinh />
        </TabPane>
        <TabPane tab='Thông tin văn bằng' key='thong-tin-van-bang'>
          <ThongTinVanBang />
        </TabPane>
        <TabPane tab='Tra cứu' key='tra-cuu'>
          <TraCuu />
        </TabPane>
      </Tabs>
    </Card>
  );
};

export default VanBangPage;
