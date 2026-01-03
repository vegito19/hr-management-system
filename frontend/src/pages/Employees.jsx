import React, { useState, useEffect } from 'react';
import { employeeAPI } from '../utils/api';
import Card from '../components/Card';
import Table from '../components/Table';
import Loading from '../components/Loading';
import Badge from '../components/Badge';

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await employeeAPI.getAll();
      setEmployees(response.data.results || response.data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { header: 'Employee ID', accessor: 'employee_id' },
    { header: 'Name', accessor: 'full_name' },
    { header: 'Email', accessor: 'email' },
    { header: 'Department', accessor: 'department_name' },
    { header: 'Position', accessor: 'position' },
    { 
      header: 'Status', 
      render: (row) => (
        <Badge variant={row.status === 'ACTIVE' ? 'success' : 'danger'}>
          {row.status}
        </Badge>
      )
    },
  ];

  if (loading) return <Loading fullScreen />;

  return (
    <div>
      <Card title="Employees">
        <Table columns={columns} data={employees} />
      </Card>
    </div>
  );
};

export default Employees;
