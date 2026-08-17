import React, { useState, useEffect } from "react";
import { Link } from 'react-router-dom';
import {
  Card,
  CardHeader,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  Button,
  Grid,
} from "@mui/material";
import { PMS_BL_URL } from 'Constant';
import MuiTypography from '@mui/material/Typography';
import Breadcrumb from 'component/Breadcrumb';

const AuditLogViewer = () => {
  const [logs, setLogs] = useState([]);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = () => {
    fetch(`${PMS_BL_URL}/api/audit-log`)
      .then(res => res.json())
      .then(data => setLogs(data))
      .catch(err => console.error("Error fetching logs:", err));
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({ ...filters, [name]: value });
  };

  const handleFilter = () => {
    if (filters.startDate && filters.endDate) {
      fetch(`${PMS_BL_URL}/api/audit-log/range?startDate=${filters.startDate}&endDate=${filters.endDate}`)
        .then(res => res.json())
        .then(data => setLogs(data))
        .catch(err => console.error("Error fetching logs:", err));
    }
  };

  return (
    <>
      <Breadcrumb>
        <MuiTypography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Home
        </MuiTypography>
        <MuiTypography variant="subtitle2" color="primary" className="link-breadcrumb">
          Audit Log
        </MuiTypography>
      </Breadcrumb>

      <Card>
        <CardHeader title="System Audit Log" />
        <CardContent>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Start Date"
                name="startDate"
                type="datetime-local"
                value={filters.startDate}
                onChange={handleFilterChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="End Date"
                name="endDate"
                type="datetime-local"
                value={filters.endDate}
                onChange={handleFilterChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Button variant="contained" onClick={handleFilter} fullWidth sx={{ height: '56px' }}>
                Filter
              </Button>
            </Grid>
          </Grid>

          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Action</TableCell>
                  <TableCell>Table</TableCell>
                  <TableCell>Record ID</TableCell>
                  <TableCell>User ID</TableCell>
                  <TableCell>IP Address</TableCell>
                  <TableCell>Created At</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>{log.id}</TableCell>
                    <TableCell>{log.action}</TableCell>
                    <TableCell>{log.tableName}</TableCell>
                    <TableCell>{log.recordId}</TableCell>
                    <TableCell>{log.userId}</TableCell>
                    <TableCell>{log.ipAddress}</TableCell>
                    <TableCell>{new Date(log.createdAt).toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </>
  );
};

export default AuditLogViewer;
