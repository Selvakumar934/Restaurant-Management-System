import { useState, useEffect, useCallback } from 'react';
import { Card, Typography, Row, Col, Tag, Button, message, Modal, Descriptions, Badge, Space } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, ClockCircleOutlined, FireOutlined } from '@ant-design/icons';
import api from '../../services/api';
import Loader from '../../components/common/Loader';

const { Title, Text } = Typography;

const statusColors = { pending: 'orange', accepted: 'blue', preparing: 'processing', completed: 'success', cancelled: 'error' };
