import React, { useState, useEffect } from 'react';
import { leaveAPI } from '../utils/api';
import Card from '../components/Card';
import Table from '../components/Table';
import Badge from '../components/Badge';
import Loading from '../components/Loading';

const Leaves = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const response = await leaveAPI.getMyLeaves();
      setLeaves(response.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { header: 'Leave Type', accessor: 'leave_type_name' },
    { header: 'Start Date', accessor: 'start_date' },
    { header: 'End Date', accessor: 'end_date' },
    { header: 'Days', accessor: 'total_days' },
    { 
      header: 'Status', 
      render: (row) => (
        <Badge variant={
          row.status === 'APPROVED' ? 'success' :
          row.status === 'REJECTED' ? 'danger' : 'warning'
        }>
          {row.status}
        </Badge>
      )
    },
  ];

  if (loading) return <Loading fullScreen />;

  return (
    <Card title="My Leave Requests">
      <Table columns={columns} data={leaves} />
    </Card>
  );
};

export default Leaves;
