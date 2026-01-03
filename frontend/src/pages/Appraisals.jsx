import React, { useState, useEffect } from 'react';
import { appraisalAPI } from '../utils/api';
import Card from '../components/Card';
import Table from '../components/Table';
import Badge from '../components/Badge';
import Loading from '../components/Loading';

const Appraisals = () => {
  const [appraisals, setAppraisals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppraisals();
  }, []);

  const fetchAppraisals = async () => {
    try {
      const response = await appraisalAPI.getMyAppraisals();
      setAppraisals(response.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { header: 'Cycle', accessor: 'cycle_name' },
    { header: 'Self Rating', accessor: 'self_rating_display' },
    { header: 'Manager Rating', accessor: 'manager_rating_display' },
    { header: 'Final Rating', accessor: 'final_rating_display' },
    { 
      header: 'Status', 
      render: (row) => (
        <Badge variant={
          row.status === 'COMPLETED' ? 'success' :
          row.status === 'DRAFT' ? 'default' : 'warning'
        }>
          {row.status}
        </Badge>
      )
    },
  ];

  if (loading) return <Loading fullScreen />;

  return (
    <Card title="My Appraisals">
      <Table columns={columns} data={appraisals} />
    </Card>
  );
};

export default Appraisals;
