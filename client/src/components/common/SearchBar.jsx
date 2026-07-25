import { Input } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useState, useEffect } from 'react';

const SearchBar = ({ onSearch, placeholder = 'Search...', debounceMs = 500 }) => {
  const [value, setValue] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => onSearch(value), debounceMs);
    return () => clearTimeout(timer);
  }, [value, debounceMs, onSearch]);
  return <Input prefix={<SearchOutlined className="text-gray-400" />} placeholder={placeholder} value={value} onChange={(e) => setValue(e.target.value)} allowClear className="max-w-md" />;
};
export default SearchBar;
