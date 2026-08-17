import React, { useState, useEffect } from "react";
import { Link , useNavigate  } from 'react-router-dom';
import { Container, Typography, Button, Stack } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import axios from "axios";
import { PMS_BL_URL } from 'Constant';
import { Card, CardHeader, IconButton , Tooltip ,CardContent, Divider, Grid , Box, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import MuiTypography from '@mui/material/Typography';
// project import
import Breadcrumb from 'component/Breadcrumb';


export default function StockLedgerTable({ onView, onUpdate }) {
  
    const navigate = useNavigate();
    const [rows, setRows] = useState([]);

    useEffect(() => {
        axios
        .get(PMS_BL_URL+"/api/stock-management/1/1")
        .then((res) => setRows(res.data))
        .catch((err) => console.error("Error fetching ledger list", err));
    }, []);

  const columns = [
    { field: "ledgerId", headerName: "Ledger ID", width: 120 },
    { field: "tenantId", headerName: "Tenant ID", width: 120 },
    { field: "branchId", headerName: "Branch ID", width: 120 },
    { field: "productId", headerName: "Product ID", width: 120 },
    {
      field: "transactionType",
      headerName: "Type",
      width: 150,
    },
    { field: "quantity", headerName: "Quantity", width: 120 },
    { field: "unitPrice", headerName: "Unit Price", width: 120 },
    { field: "referenceNo", headerName: "Reference No", width: 150 },
    { field: "remarks", headerName: "Remarks", width: 200 },
    {
      field: "transactionTime",
      headerName: "Transaction Time",
      width: 200,
      valueFormatter: (params) =>
        params?.value ? new Date(params.value).toLocaleString() : "",
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 200,
      renderCell: (params) => (
        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            size="small"
            onClick={() => onView(params.row.ledgerId)}
          >
            View
          </Button>
          <Button
            variant="contained"
            size="small"
            onClick={() => onUpdate(params.row.ledgerId)}
          >
            Update
          </Button>
        </Stack>
      ),
    },
  ];

  return (
     <>
        <Breadcrumb > 
            <MuiTypography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
            Home
            </MuiTypography>
            <MuiTypography variant="subtitle2" color="primary" className="link-breadcrumb">
            Staff 
            </MuiTypography>
            <Button variant="contained" onClick={() => navigate("/stock/product/create")}>Add New Ledger</Button>
      </Breadcrumb>
      <Card>
        <CardContent>
            <DataGrid
            rows={rows}
            columns={columns}
            pageSize={10}
            rowsPerPageOptions={[5, 10, 20]}
            getRowId={(row) => row.ledgerId}
            />
      </CardContent>
      </Card>
    </>
  );
}
