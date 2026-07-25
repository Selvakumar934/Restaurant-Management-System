import { Spin } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';

const Loader = ({ size = 'large', text = 'Loading...' }) => {
  const antIcon = <LoadingOutlined style={{ fontSize: size === 'large' ? 48 : size === 'small' ? 24 : 32 }} spin />;
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <Spin indicator={antIcon} />
      <p className="text-gray-500 text-sm">{text}</p>
    </div>
  );
};
export default Loader;
