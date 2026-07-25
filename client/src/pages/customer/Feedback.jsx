import { useState, useEffect } from 'react';
import { Card, Typography, Form, Rate, Input, Button, Select, message, List } from 'antd';
import feedbackAPI from '../../services/feedbackAPI';

const { Title, Text } = Typography;
const { TextArea } = Input;

const FeedbackPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [feedbacks, setFeedbacks] = useState([]);

  useEffect(() => { loadFeedbacks(); }, []);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      await feedbackAPI.create(values);
      message.success('Thank you for your feedback!');
      form.resetFields(); loadFeedbacks();
    } catch (error) { message.error('Failed to submit feedback'); }
    finally { setLoading(false); }
  };

  const loadFeedbacks = async () => {
    try { const response = await feedbackAPI.getAll({ limit: 5 }); setFeedbacks(response.data.data?.feedbacks || []); }
    catch (error) { console.error('Failed to load feedbacks'); }
  };

  return (
    <div>
      <Title level={3} className="mb-6">Your Feedback</Title>
      <Card title="Submit Feedback" className="mb-6">
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="rating" label="Rating" rules={[{ required: true }]}><Rate /></Form.Item>
          <Form.Item name="category" label="Category" rules={[{ required: true }]}>
            <Select options={[{ label: 'Overall', value: 'overall' }, { label: 'Food', value: 'food' }, { label: 'Service', value: 'service' }, { label: 'Ambiance', value: 'ambiance' }]} />
          </Form.Item>
          <Form.Item name="title" label="Title"><Input placeholder="Give a title" maxLength={100} /></Form.Item>
          <Form.Item name="comment" label="Comment" rules={[{ required: true }]}>
            <TextArea rows={4} placeholder="Share your experience..." maxLength={1000} showCount />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={loading}>Submit Feedback</Button>
        </Form>
      </Card>
      <Card title="My Previous Feedback">
        <List dataSource={feedbacks} renderItem={(item) => (
          <List.Item>
            <div className="w-full">
              <div className="flex justify-between items-start mb-2">
                <Rate disabled value={item.rating} className="text-sm" />
              </div>
              {item.title && <Text strong>{item.title}</Text>}
              <p className="text-gray-600 mt-1">{item.comment}</p>
              {item.response && <div className="mt-2 p-3 bg-blue-50 rounded-lg"><Text type="secondary">Response:</Text><p className="mt-1">{item.response.message}</p></div>}
            </div>
          </List.Item>
        )} />
      </Card>
    </div>
  );
};

export default FeedbackPage;
