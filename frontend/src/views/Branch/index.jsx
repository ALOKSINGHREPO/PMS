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

const BranchDetails = () => {
  
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { properties } = useSystemProperties();
  const paginationModel = { page: 0, pageSize: properties.itemsPerPage || 10 };
  const [open, setOpen] = useState(false);
  const [actionType, setActionType] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [rows, setRows] = useState([]);

   // Fetch branch data
  useEffect(() => {
    fetchBranch();
  }, []);


  // fetch branch staff
  const fetchBranch = async () => {
    try {
      const token = localStorage.getItem('token');
      const params = {};
      const selectedBranch = JSON.parse(localStorage.getItem('selectedBranch'));
      if (selectedBranch?.id) {
        params.branchId = selectedBranch.id;
      }
      const res = await axios.get(PMS_BL_URL+"/api/branch/getAllBranch", {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        params,
      });
      const data = res.data;
      const rawRows = Array.isArray(data) ? data : (data?.content || []);
      setRows(rawRows.map((row, i) => ({ ...row, id: row.id ?? row.branchId ?? i })));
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
  const branchViewColumns = [
  {
    field: 'tenantName',
    headerName: 'Company name',
    description: 'This column has a value getter and is not sortable.',
    sortable: false,
    width: 260
  },
  { field: 'branchName',   headerName: 'Branch Name', width: 260 },
  { field: 'branchCode',   headerName: 'Branch Code', width: 120 },
  { field: 'addressLine1', headerName: 'Address' , width: 260},
  { field: 'branchManager',headerName: 'Branch Manager', width: 150},
  { field: 'contactEmail', headerName: 'ContactEmail',width: 150},
  { field: 'contactPhone', headerName: 'Contact Phone',width: 150},
  {
     field: "actions",
      headerName: "Actions",
      width: 150,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Box display="flex" gap={1}>
           <Tooltip title="View Staff" arrow>
            <IconButton
                color="primary"
                onClick={() => navigate(`/branch/view/${params.row.id}`)}
              >
                <FaEye />
            </IconButton>
          </Tooltip>
          <Tooltip title="Update Branch" arrow>
            <IconButton
              color="success"
              onClick={() => handleOpen(params.row.id, "update")}
              >
              <FaEdit />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete Branch" arrow>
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
      navigate(`/branch/update/${selectedId}`);
    } else if (actionType === "delete") {
      try {
        await axios.put(`${PMS_BL_URL}/api/branch/${selectedId}/soft-delete`);
        await fetchBranch();
        showToast("Branch deleted successfully", "success");
      } catch (error) {
        console.error("Error deleting branch", error);
        showToast("Error deleting branch", "error");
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
          Branch 
        </MuiTypography>
        <Button variant="contained" onClick={() => navigate("/branch/create")}>Add Branch</Button>
      </Breadcrumb>
      <Card>
        <CardContent>
          <DataGrid
            rows={rows}
            columns={branchViewColumns}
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
          Are you sure you want to {actionType} this branch (ID: {selectedId})?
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

export default BranchDetails;
