import React, { useState, useEffect } from 'react';
import { departmentAPI } from '../utils/api';
import Card from '../components/Card';
import Table from '../components/Table';
import Loading from '../components/Loading';

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const response = await departmentAPI.getAll();
      setDepartments(response.data.results || response.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { header: 'Code', accessor: 'code' },
    { header: 'Name', accessor: 'name' },
    { header: 'Head', accessor: 'head_name' },
    { header: 'Employees', accessor: 'employee_count' },
  ];

  if (loading) return <Loading fullScreen />;

  return (
    <Card title="Departments">
      <Table columns={columns} data={departments} />
    </Card>
  );
};

export default Departments;
