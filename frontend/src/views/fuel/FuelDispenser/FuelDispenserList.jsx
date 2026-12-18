import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
  Card,
  CardContent,
  IconButton,
  Tooltip,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Alert,
  CircularProgress,
} from "@mui/material";

import { PMS_BL_URL } from "Constant";
import { DataGrid } from "@mui/x-data-grid";

import { FaEdit, FaTrash } from "react-icons/fa";

import MuiTypography from "@mui/material/Typography";

import Breadcrumb from "component/Breadcrumb";

import axios from "axios";

import { useAuth } from "../../../contexts/AuthContext.jsx";

const FuelDispenserList = () => {

  // ============================================================
  // AUTH
  // ============================================================

  const { user, selectedBranch } = useAuth();

  // ============================================================
  // STATE
  // ============================================================

  const [rows, setRows] = useState([]);

  const [open, setOpen] = useState(false);

  const [selectedId, setSelectedId] = useState(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState(null);

  const paginationModel = {
    page: 0,
    pageSize: 10,
  };

  // ============================================================
  // LOAD DISPENSERS
  // ============================================================

  useEffect(() => {

    // Do not call API until both are available
    if (user?.tenantId && selectedBranch?.id) {
      fetchDispensers();
    } else {
      setRows([]);
    }

  }, [user?.tenantId, selectedBranch?.id]);

  // ============================================================
  // FETCH DISPENSERS
  // ============================================================

  const fetchDispensers = async () => {

    // Validate tenant
    if (!user?.tenantId) {

      setError("Tenant information is not available.");

      setRows([]);

      return;
    }

    // Validate branch
    if (!selectedBranch?.id) {

      setError("Please select a branch.");

      setRows([]);

      return;
    }

    try {

      setLoading(true);

      setError(null);

      const token =
        localStorage.getItem("token");

      // ========================================================
      // TENANT + BRANCH
      // ========================================================

      const params = {
        tenantId: user.tenantId,
        branchId: selectedBranch.id,
      };

      console.log(
        "Fetching dispensers with:",
        params
      );

      const res =
        await axios.get(
          `${PMS_BL_URL}/api/dispenser`,
          {
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
            params,
          }
        );

      const data = res.data;

      console.log(
        "Dispenser response:",
        data
      );

      const rawRows =
        Array.isArray(data)
          ? data
          : [];

      setRows(
        rawRows.map((row, index) => ({
          ...row,

          // DataGrid requires unique id
          id: row.id ?? index,
        }))
      );

    } catch (error) {

      console.error(
        "Error fetching dispensers:",
        error
      );

      setRows([]);

      if (
        error.response?.status === 403
      ) {

        setError(
          "You do not have permission to view dispensers for this branch."
        );

      } else {

        setError(
          "Failed to load dispensers."
        );
      }

    } finally {

      setLoading(false);

    }
  };

  // ============================================================
  // DELETE DIALOG
  // ============================================================

  const handleOpen = (id) => {

    setSelectedId(id);

    setOpen(true);
  };

  const handleClose = () => {

    if (!loading) {
      setOpen(false);
      setSelectedId(null);
    }
  };

  // ============================================================
  // DELETE
  // ============================================================

  const handleConfirm = async () => {

    if (!selectedId) {
      return;
    }

    try {

      setLoading(true);

      const token =
        localStorage.getItem("token");

      await axios.delete(
        `${PMS_BL_URL}/api/dispenser/${selectedId}`,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },

          // Send tenant + branch as well
          params: {
            tenantId: user?.tenantId,
            branchId: selectedBranch?.id,
          },
        }
      );

      await fetchDispensers();

      setOpen(false);

      setSelectedId(null);

    } catch (error) {

      console.error(
        "Error deleting dispenser:",
        error
      );

      setError(
        error.response?.data ||
        "Failed to delete dispenser."
      );

    } finally {

      setLoading(false);

    }
  };

  // ============================================================
  // COLUMNS
  // ============================================================

  const dispenserColumns = [

    {
      field: "dispenserCode",
      headerName: "Code",
      width: 120,
    },

    {
      field: "name",
      headerName: "Name",
      width: 150,
    },

    {
      field: "location",
      headerName: "Location",
      width: 150,
    },

    {
      field: "manufacturer",
      headerName: "Manufacturer",
      width: 120,
    },

    {
      field: "model",
      headerName: "Model",
      width: 120,
    },

    {
      field: "hardwareStatus",
      headerName: "Hardware",
      width: 100,
    },

    {
      field: "status",
      headerName: "Status",
      width: 100,
    },

    // ==========================================================
    // ACTIONS
    // ==========================================================

    {
      field: "actions",

      headerName: "Actions",

      width: 150,

      sortable: false,

      filterable: false,

      renderCell: (params) => (

        <Box
          display="flex"
          gap={1}
        >

          {/* EDIT */}

          <Tooltip
            title="Edit Dispenser"
            arrow
          >

            <IconButton
              color="success"

              component={Link}

              to={`/fuel/dispenser/edit/${params.row.id}`}
            >

              <FaEdit />

            </IconButton>

          </Tooltip>

          {/* DELETE */}

          <Tooltip
            title="Delete Dispenser"
            arrow
          >

            <IconButton
              color="error"

              onClick={() =>
                handleOpen(
                  params.row.id
                )
              }
            >

              <FaTrash />

            </IconButton>

          </Tooltip>

        </Box>
      ),
    },
  ];

  // ============================================================
  // UI
  // ============================================================

  return (
    <>

      {/* ======================================================
          BREADCRUMB
      ====================================================== */}

      <Breadcrumb>

        <MuiTypography
          component={Link}
          to="/"
          variant="subtitle2"
          color="inherit"
          className="link-breadcrumb"
        >
          Home
        </MuiTypography>

        <MuiTypography
          variant="subtitle2"
          color="primary"
          className="link-breadcrumb"
        >
          Fuel Dispensers
        </MuiTypography>

      </Breadcrumb>

      {/* ======================================================
          CARD
      ====================================================== */}

      <Card>

        <CardContent>

          {/* ==================================================
              HEADER
          ================================================== */}

          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 3,
            }}
          >

            <MuiTypography variant="h4">
              Fuel Dispensers
            </MuiTypography>

            <Button
              variant="contained"
              component={Link}
              to="/fuel/dispenser/create"
              disabled={
                !user?.tenantId ||
                !selectedBranch?.id
              }
            >
              Add Dispenser
            </Button>

          </Box>

          {/* ==================================================
              ERROR
          ================================================== */}

          {error && (

            <Alert
              severity="error"
              sx={{ mb: 2 }}
              onClose={() =>
                setError(null)
              }
            >
              {error}
            </Alert>

          )}

          {/* ==================================================
              LOADING
          ================================================== */}

          {loading ? (

            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              minHeight="200px"
            >

              <CircularProgress />

            </Box>

          ) : (

            /* ==================================================
               DATA GRID
            ================================================== */

            <DataGrid

              rows={rows}

              columns={dispenserColumns}

              getRowId={(row) =>
                row.id
              }

              initialState={{
                pagination: {
                  paginationModel,
                },
              }}

              pageSizeOptions={[
                5,
                10,
                25,
              ]}

              autoHeight

              density="compact"

              className="data-grid-compact"

              disableRowSelectionOnClick

            />

          )}

        </CardContent>

      </Card>

      {/* ========================================================
          DELETE CONFIRMATION
      ======================================================== */}

      <Dialog
        open={open}
        onClose={handleClose}
      >

        <DialogTitle>
          Confirm Delete
        </DialogTitle>

        <DialogContent>

          Are you sure you want to
          delete this dispenser?

        </DialogContent>

        <DialogActions>

          <Button
            onClick={handleClose}
            disabled={loading}
          >
            Cancel
          </Button>

          <Button
            onClick={handleConfirm}
            color="error"
            disabled={loading}
          >

            {loading ? (
              <CircularProgress
                size={20}
                color="inherit"
              />
            ) : (
              "Delete"
            )}

          </Button>

        </DialogActions>

      </Dialog>

    </>
  );
};

export default FuelDispenserList;