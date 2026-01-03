import React, { useState, useEffect } from 'react';
import { payrollAPI } from '../utils/api';
import Card from '../components/Card';
import Table from '../components/Table';
import Badge from '../components/Badge';
import Loading from '../components/Loading';

const Payroll = () => {
  const [payroll, setPayroll] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPayroll();
  }, []);

  const fetchPayroll = async () => {
    try {
      const response = await payrollAPI.getMyPayroll();
      setPayroll(response.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { header: 'Month', accessor: 'month' },
    { header: 'Year', accessor: 'year' },
    { header: 'Gross Salary', render: (row) => `$${row.gross_salary}` },
    { header: 'Deductions', render: (row) => `$${row.total_deductions}` },
    { header: 'Net Salary', render: (row) => `$${row.net_salary}` },
    { 
      header: 'Status', 
      render: (row) => (
        <Badge variant={row.status === 'PAID' ? 'success' : 'warning'}>
          {row.status}
        </Badge>
      )
    },
  ];

  if (loading) return <Loading fullScreen />;

  return (
    <Card title="My Payroll">
      <Table columns={columns} data={payroll} />
    </Card>
  );
};

export default Payroll;
