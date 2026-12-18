import React, {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import { PMS_BL_URL } from "Constant";

import { useAuth } from "../../../contexts/AuthContext.jsx";
import { useToast } from "../../../contexts/ToastContext.jsx";

import Breadcrumb from "component/Breadcrumb";

import CreditCustomerOverview
  from "./CreditCustomerOverview";

import CreditCustomerTransactions
  from "./CreditCustomerTransactions";

import CreditCustomerCommitments
  from "./CreditCustomerCommitments";

import CreditCustomerStatement
  from "./CreditCustomerStatement";


// =========================================================
// TAB PANEL
// =========================================================

function TabPanel({
  children,
  value,
  index,
}) {
  return (
    <Box
      role="tabpanel"
      hidden={value !== index}
      id={`credit-customer-tabpanel-${index}`}
      aria-labelledby={`credit-customer-tab-${index}`}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </Box>
  );
}


// =========================================================
// TAB ACCESSIBILITY
// =========================================================

function a11yProps(index) {
  return {
    id: `credit-customer-tab-${index}`,
    "aria-controls":
      `credit-customer-tabpanel-${index}`,
  };
}


// =========================================================
// MAIN COMPONENT
// =========================================================

export default function CreditCustomerDetails() {

  const { id } = useParams();

  const navigate = useNavigate();

  const {
    user,
    selectedBranch,
  } = useAuth();

  const { showToast } = useToast();


  // =======================================================
  // STATE
  // =======================================================

  const [customer, setCustomer] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [tabValue, setTabValue] = useState(0);


  // =======================================================
  // CONTEXT VALUES
  // =======================================================

  const contextTenantId =
    user?.tenantId ?? null;

  const contextBranchId =
    selectedBranch?.id ?? null;


  // =======================================================
  // FETCH CUSTOMER
  // =======================================================

  const fetchCustomer = useCallback(
    async (showLoader = true) => {

      if (!id) {
        setError("Customer ID is missing.");
        setLoading(false);
        return;
      }

      try {

        if (showLoader) {
          setLoading(true);
        }

        setError("");


        const token =
          localStorage.getItem("token");


        // =================================================
        // QUERY PARAMETERS
        // =================================================

        const params =
          new URLSearchParams();


        if (
          contextTenantId !== null &&
          contextTenantId !== undefined
        ) {
          params.append(
            "tenantId",
            String(contextTenantId)
          );
        }


        if (
          contextBranchId !== null &&
          contextBranchId !== undefined
        ) {
          params.append(
            "branchId",
            String(contextBranchId)
          );
        }


        const query =
          params.toString();


        const url =
          `${PMS_BL_URL}/api/credit-customers/${id}` +
          (query
            ? `?${query}`
            : "");


        console.log(
          "Fetching credit customer:",
          url
        );


        // =================================================
        // API REQUEST
        // =================================================

        const response =
          await fetch(
            url,
            {
              method: "GET",
              headers: {
                Accept:
                  "application/json",

                ...(token
                  ? {
                      Authorization:
                        `Bearer ${token}`,
                    }
                  : {}),
              },
            }
          );


        // =================================================
        // ERROR RESPONSE
        // =================================================

        if (!response.ok) {

          let message =
            "Failed to load credit customer details.";


          try {

            const errorData =
              await response.json();

            message =
              errorData?.message ||
              errorData?.error ||
              message;

          } catch {
            // Ignore invalid JSON
          }


          if (response.status === 404) {

            message =
              "Credit customer not found.";
          }


          setError(message);

          return;
        }


        // =================================================
        // RESPONSE
        // =================================================

        const data =
          await response.json();


        console.log(
          "Credit Customer Details:",
          data
        );


        // =================================================
        // VALIDATE RESPONSE
        // =================================================

        if (!data) {

          setError(
            "Customer details are empty."
          );

          return;
        }


        if (!data.id) {

          setError(
            "Customer ID is missing from response."
          );

          return;
        }


        setCustomer(data);

      } catch (err) {

        console.error(
          "Error fetching credit customer:",
          err
        );


        setError(
          err?.message ||
          "Failed to load credit customer details."
        );


        if (showLoader) {

          showToast(
            "Failed to load credit customer details",
            "error"
          );
        }

      } finally {

        if (showLoader) {
          setLoading(false);
        }

      }

    },
    [
      id,
      contextTenantId,
      contextBranchId,
      showToast,
    ]
  );


  // =======================================================
  // INITIAL LOAD
  // =======================================================

  useEffect(() => {

    fetchCustomer(true);

  }, [
    fetchCustomer,
  ]);


  // =======================================================
  // RESOLVED CUSTOMER IDs
  //
  // Customer response is authoritative.
  // =======================================================

  const tenantId =
    customer?.tenantId ??
    contextTenantId ??
    null;


  const branchId =
    customer?.branchId ??
    contextBranchId ??
    null;


  const customerId =
    customer?.id ??
    id ??
    null;


  // =======================================================
  // DEBUG
  // =======================================================

  useEffect(() => {

    if (customer) {

      console.log(
        "Resolved Credit Customer IDs:",
        {
          tenantId,
          branchId,
          customerId,
        }
      );

    }

  }, [
    customer,
    tenantId,
    branchId,
    customerId,
  ]);


  // =======================================================
  // CUSTOMER UPDATED
  // =======================================================

  const handleCustomerUpdated =
    useCallback(async () => {

      console.log(
        "Refreshing customer after transaction..."
      );


      await fetchCustomer(false);

    }, [
      fetchCustomer,
    ]);


  // =======================================================
  // TAB CHANGE
  // =======================================================

  const handleTabChange = (
    event,
    newValue
  ) => {

    setTabValue(newValue);
  };


  // =======================================================
  // BACK
  // =======================================================

  const handleBack = () => {

    navigate(
      "/financial/credit-customers"
    );

  };


  // =======================================================
  // LOADING
  // =======================================================

  if (loading) {

    return (
      <>
        <Breadcrumb>

          <Typography
            component="a"
            href="/"
            variant="subtitle2"
            color="inherit"
            className="link-breadcrumb"
          >
            Home
          </Typography>

          <Typography
            component="a"
            href="/financial/credit-customers"
            variant="subtitle2"
            color="inherit"
            className="link-breadcrumb"
          >
            Credit Customers
          </Typography>

          <Typography
            variant="subtitle2"
            color="primary"
            className="link-breadcrumb"
          >
            Customer Details
          </Typography>

        </Breadcrumb>


        <Card>

          <CardContent>

            <Box
              sx={{
                minHeight: 350,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >

              <CircularProgress />

            </Box>

          </CardContent>

        </Card>

      </>
    );
  }


  // =======================================================
  // ERROR
  // =======================================================

  if (error || !customer) {

    return (
      <>
        <Breadcrumb>

          <Typography
            component="a"
            href="/"
            variant="subtitle2"
            color="inherit"
            className="link-breadcrumb"
          >
            Home
          </Typography>

          <Typography
            component="a"
            href="/financial/credit-customers"
            variant="subtitle2"
            color="inherit"
            className="link-breadcrumb"
          >
            Credit Customers
          </Typography>

          <Typography
            variant="subtitle2"
            color="primary"
            className="link-breadcrumb"
          >
            Customer Details
          </Typography>

        </Breadcrumb>


        <Card>

          <CardContent>

            <Alert
              severity="error"
              sx={{ mb: 3 }}
            >
              {error ||
                "Customer details not available."}
            </Alert>


            <Button
              variant="outlined"
              startIcon={
                <ArrowBackIcon />
              }
              onClick={handleBack}
            >
              Back to Customers
            </Button>

          </CardContent>

        </Card>

      </>
    );
  }


  // =======================================================
  // CUSTOMER VALUES
  // =======================================================

  const customerName =
    customer.customerName ||
    customer.name ||
    "-";


  const customerCode =
    customer.customerCode ||
    customer.code ||
    "-";


  // =======================================================
  // OUTSTANDING
  // =======================================================

  const outstanding =
    Number(
      customer.currentBalance ??
      customer.outstandingAmount ??
      customer.outstanding ??
      customer.balance ??
      0
    );


  // =======================================================
  // CREDIT LIMIT
  // =======================================================

  const creditLimit =
    Number(
      customer.creditLimit ?? 0
    );


  // =======================================================
  // AVAILABLE CREDIT
  // =======================================================

  const availableCredit =
    creditLimit > 0
      ? Math.max(
          creditLimit - outstanding,
          0
        )
      : null;


  // =======================================================
  // MAIN UI
  // =======================================================

  return (
    <>
      {/* =================================================
          BREADCRUMB
          ================================================= */}

      <Breadcrumb>

        <Typography
          component="a"
          href="/"
          variant="subtitle2"
          color="inherit"
          className="link-breadcrumb"
        >
          Home
        </Typography>


        <Typography
          component="a"
          href="/financial/credit-customers"
          variant="subtitle2"
          color="inherit"
          className="link-breadcrumb"
        >
          Credit Customers
        </Typography>


        <Typography
          variant="subtitle2"
          color="primary"
          className="link-breadcrumb"
        >
          {customerName}
        </Typography>

      </Breadcrumb>


      {/* =================================================
          CUSTOMER HEADER
          ================================================= */}

      <Card sx={{ mb: 2 }}>

        <CardContent>

          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: {
                xs: "flex-start",
                sm: "center",
              },
              flexDirection: {
                xs: "column",
                sm: "row",
              },
              gap: 2,
            }}
          >

            {/* CUSTOMER INFORMATION */}

            <Box>

              <Typography
                variant="h4"
                fontWeight={700}
              >
                {customerName}
              </Typography>


              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                Customer Code:{" "}
                {customerCode}
              </Typography>


              {/* OPTIONAL BALANCE INFORMATION */}

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                Outstanding:{" "}
                ₹
                {outstanding.toLocaleString(
                  "en-IN",
                  {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }
                )}
              </Typography>

            </Box>


            {/* STATUS + BACK */}

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
              }}
            >

              <Chip
                label={
                  outstanding > 0
                    ? "Credit Due"
                    : "Clear"
                }
                color={
                  outstanding > 0
                    ? "warning"
                    : "success"
                }
                size="small"
              />


              <Button
                variant="outlined"
                startIcon={
                  <ArrowBackIcon />
                }
                onClick={handleBack}
              >
                Back
              </Button>

            </Box>

          </Box>

        </CardContent>

      </Card>


      {/* =================================================
          MAIN TABS
          ================================================= */}

      <Card>

        {/* =================================================
            TAB HEADER
            ================================================= */}

        <Box
          sx={{
            borderBottom: 1,
            borderColor: "divider",
          }}
        >

          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
          >

            <Tab
              label="Overview"
              {...a11yProps(0)}
            />

            <Tab
              label="Transactions"
              {...a11yProps(1)}
            />

            <Tab
              label="Commitments"
              {...a11yProps(2)}
            />

            <Tab
              label="Statement"
              {...a11yProps(3)}
            />

          </Tabs>

        </Box>


        {/* =================================================
            OVERVIEW
            ================================================= */}

        <TabPanel
          value={tabValue}
          index={0}
        >

          <CreditCustomerOverview
            customer={customer}
          />

        </TabPanel>


        {/* =================================================
            TRANSACTIONS
            ================================================= */}

        <TabPanel
          value={tabValue}
          index={1}
        >

          <CreditCustomerTransactions
            customer={customer}
            onCustomerUpdated={
              handleCustomerUpdated
            }
          />

        </TabPanel>


        {/* =================================================
            COMMITMENTS
            ================================================= */}

        <TabPanel
          value={tabValue}
          index={2}
        >

          <CreditCustomerCommitments
            customer={customer}
          />

        </TabPanel>


        {/* =================================================
            STATEMENT
            ================================================= */}

        <TabPanel
          value={tabValue}
          index={3}
        >

          {tenantId != null &&
          branchId != null &&
          customerId != null ? (

            <CreditCustomerStatement
              tenantId={tenantId}
              branchId={branchId}
              customerId={customerId}
            />

          ) : (

            <Alert severity="warning">

              Customer information is not
              available for the statement.

            </Alert>

          )}

        </TabPanel>

      </Card>

    </>
  );
}