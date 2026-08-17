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

const StaffDetails = () => {
  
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
    fetchStaff();
  }, []);


  // fetch staff
  const fetchStaff = async () => {
    try {
      const token = localStorage.getItem('token');
      const params = {};
      const selectedBranch = JSON.parse(localStorage.getItem('selectedBranch'));
      if (selectedBranch?.id) {
        params.branchId = selectedBranch.id;
      }
      const res = await axios.get(PMS_BL_URL+"/api/staff", {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        params,
      });
      const data = res.data;
      const rawRows = Array.isArray(data) ? data : (data?.content || []);
      setRows(rawRows.map((row, i) => ({ ...row, id: row.id ?? row.staffId ?? i })));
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
    headerName: 'name',
    description: 'This column has a value getter and is not sortable.',
    sortable: false,
    width: 260,
    valueGetter: (value, row) => `${row.name || ''} ${row.name || ''}`,
  },
  { field: 'phone', headerName: 'Phone Number' ,width: 160},
  { field: 'email', headerName: 'Email ID' , width: 160},
  { field: 'address', headerName: 'Address', width: 260},
  { field: 'gender', headerName: 'Gender'},
  { field: 'dateOfBirth', headerName: 'Date Of Birth',width: 150},
  { field: 'dateOfJoining', headerName: 'Date Of Joining',width: 150},
//  { field: 'salary', headerName: 'Salary'},
  { field: 'shift', headerName: 'Shift'},
  // {
  //   field: "aadhaarNumber",
  //   headerName: "Aadhaar Number",
  //   width: 200,
  //   renderCell: (params) => {
  //     const aadhaar = params.value;
  //     if (!aadhaar) return "";
  //     // Show only last 4 digits
  //     const last4 = aadhaar.slice(-4);
  //     return `XXXX-XXXX-${last4}`;
  //   }
  // },
  {
     field: "actions",
      headerName: "Actions",
      width: 200,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Box display="flex" gap={1}>
           <Tooltip title="View Staff" arrow>
            <IconButton
                color="primary"
                onClick={() => navigate(`/staff/view/${params.row.id}`)}
              >
                <FaEye />
            </IconButton>
          </Tooltip>
          <Tooltip title="Update Staff" arrow>
            <IconButton
              color="success"
              onClick={() => handleOpen(params.row.id, "update")}
              >
              <FaEdit />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete Staff" arrow>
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
      navigate(`/staff/update/${selectedId}`);
    } else if (actionType === "delete") {
      try {
        await axios.put(`${PMS_BL_URL}/api/staff/${selectedId}/soft-delete`);
        await fetchStaff();
        showToast("Staff deleted successfully", "success");
      } catch (error) {
        console.error("Error deleting staff", error);
        showToast("Error deleting staff", "error");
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
          Staff 
        </MuiTypography>
        <Button variant="contained" onClick={() => navigate("/staff/create")}>Create New Staff</Button>
      </Breadcrumb>
      <Card>
        <CardContent>
          <DataGrid
            rows={rows}
            columns={staffViewColumns}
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
          Are you sure you want to {actionType} this staff (ID: {selectedId})?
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

export default StaffDetails;
