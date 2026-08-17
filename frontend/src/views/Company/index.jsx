import React , { useState , useEffect}  from 'react';
import { Link , useNavigate  } from 'react-router-dom';
import Button from '@mui/material/Button';
import axios from "axios";
// material-ui
import { Card, CardHeader, IconButton , Tooltip ,CardContent, Divider, Grid , Box, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import MuiTypography from '@mui/material/Typography';
// project import
import Breadcrumb from 'component/Breadcrumb';
import { DataGrid } from '@mui/x-data-grid';
import Paper from '@mui/material/Paper';
// project import
import { gridSpacing } from 'config.js';
import { FaEdit, FaTrash, FaEye } from "react-icons/fa";
import { PMS_BL_URL } from 'Constant';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useSystemProperties } from '../../hooks/useSystemProperties.js';

const CompanyDetails = () => {
  
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { properties } = useSystemProperties();
  const paginationModel = { page: 0, pageSize: properties.itemsPerPage || 10 };
  const [open, setOpen] = useState(false);
  const [actionType, setActionType] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [rows, setRows] = useState([]);

   // Fetch staff data
  useEffect(() => {
    fetchCompany();
  }, []);


  // fetch active staff
  const fetchCompany = async () => {
    try {
      console.log("Fetching tenants from:", PMS_BL_URL+"/api/tenant/getAllTenant");
      const res = await axios.get(PMS_BL_URL+"/api/tenant/getAllTenant");
      const data = res.data;
      console.log("API Response:", data);
      const rawRows = Array.isArray(data) ? data : (data?.content || []);
      console.log("Raw rows:", rawRows);
      const mappedRows = rawRows.map((row, i) => ({ ...row, id: row.id ?? row.tenantId ?? i }));
      console.log("Mapped rows:", mappedRows);
      setRows(mappedRows);
    } catch (error) {
      console.error("Error fetching staff", error);
      setRows([]);
    }
  };


  
  const handleOpen = (id, type) => {
    setSelectedId(id);
    setActionType(type);
    setOpen(true);
  };


  const handleClose = () => setOpen(false);


  // ==============================|| TYPOGRAPHY ||============================== //
  const staffViewColumns = [
  {
    field: 'name',
    headerName: 'Company name',
    sortable: false,
    width: 260,
  },
  { field: 'displayName', headerName: 'Display Name ' ,width: 160 },
  { field: 'businessType', headerName: 'Business Type' ,width: 160},
  { field: 'addressLine1', headerName: 'Address',width: 260},
  { field: 'contactPerson', headerName: 'Contact Person',width: 160},
  { field: 'contactEmail', headerName: 'ContactEmail',width: 160},
  { field: 'contactPhone', headerName: 'Contact Phone',width: 160},
  {
     field: "actions",
      headerName: "Actions",
      width: 200,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Box display="flex" gap={1}>
           <Tooltip title="View Company" arrow>
            <IconButton
                color="primary"
                onClick={() => navigate(`/company/view/${params.row.id}`)}
              >
                <FaEye />
            </IconButton>
          </Tooltip>
          <Tooltip title="Update Company" arrow>
            <IconButton
              color="success"
              onClick={() => handleOpen(params.row.id, "update")}
              >
              <FaEdit />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete Company" arrow>
            <IconButton
              color="error"
              onClick={() => handleOpen(params.row.id, "delete")}
              >
              <FaTrash />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    }
];

  const handleConfirm = async (id) => {
    if (actionType === "update") {
      navigate(`/company/update/${selectedId}`);
    } else if (actionType === "delete") {
      console.log("Deleting company id:", selectedId);
      try {
        await axios.put(`${PMS_BL_URL}/api/tenant/${selectedId}/soft-delete`);
        await fetchCompany();
        showToast('Company deleted successfully', 'success');
      } catch (error) {
        console.error("Error deleting company", error);
        showToast('Error deleting company', 'error');
      }
    }
    setOpen(false);
  };



  return (
    <>
      <Breadcrumb > 
        <MuiTypography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Home
        </MuiTypography>
        <MuiTypography variant="subtitle2" color="primary" className="link-breadcrumb">
          company 
        </MuiTypography>
        <Button variant="contained" onClick={() => navigate("/company/create")}>Add Company</Button>
      </Breadcrumb>
      <Card>
        <CardContent>
          <DataGrid
            rows={rows}
            columns={staffViewColumns}
            getRowId={(row) => row.id}
            initialState={{ pagination: { paginationModel } }}
            pageSizeOptions={[5, 10, 25]}
            autoHeight
            density="compact"
            className="data-grid-compact"
          />
        </CardContent>
      </Card>

       {/* Confirmation Dialog */}
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Confirm {actionType === "update" ? "Update" : "Delete"}</DialogTitle>
        <DialogContent>
          Are you sure you want to {actionType} this company (ID: {selectedId})?
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleConfirm} color={actionType === "delete" ? "error" : "primary"}>
            Yes, {actionType}
          </Button>
        </DialogActions>
      </Dialog>

    </>
  );
};

export default CompanyDetails;
