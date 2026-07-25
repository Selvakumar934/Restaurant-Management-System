import { Pagination as AntPagination } from 'antd';

const Pagination = ({ current, total, pageSize, onChange, showSizeChanger = true }) => (
  <div className="flex justify-end mt-4">
    <AntPagination current={current} total={total} pageSize={pageSize || 10} onChange={onChange} showSizeChanger={showSizeChanger}
      showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`} pageSizeOptions={['10', '20', '50', '100']} />
  </div>
);
export default Pagination;
