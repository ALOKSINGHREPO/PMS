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
  Divider,
  Grid,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";

import RefreshIcon from "@mui/icons-material/Refresh";
import DownloadIcon from "@mui/icons-material/Download";

import { PMS_BL_URL } from "Constant";


// =========================================================
// MAIN COMPONENT
// =========================================================

const CreditCustomerStatement = ({
  customer,
  tenantId,
  branchId,
  customerId,
}) => {

  // =========================================================
  // RESOLVE IDS
  // =========================================================

  /*
   * Parent normally passes these values explicitly.
   *
   * We also keep customer as a fallback so this component
   * remains safe if it is reused elsewhere.
   */

  const resolvedTenantId =
    tenantId ??
    customer?.tenantId;

  const resolvedBranchId =
    branchId ??
    customer?.branchId;

  const resolvedCustomerId =
    customerId ??
    customer?.id;


  // =========================================================
  // DATE HELPERS
  // =========================================================

  const getToday = () => {

    const date = new Date();

    return date
      .toISOString()
      .split("T")[0];
  };


  const getFirstDayOfMonth = () => {

    const date = new Date();

    date.setDate(1);

    return date
      .toISOString()
      .split("T")[0];
  };


  // =========================================================
  // DATE STATE
  // =========================================================

  /*
   * Dates currently selected in the filter UI.
   */

  const [fromDate, setFromDate] =
    useState(getFirstDayOfMonth());

  const [toDate, setToDate] =
    useState(getToday());


  /*
   * Dates actually used for the last API request.
   */

  const [appliedFromDate, setAppliedFromDate] =
    useState(getFirstDayOfMonth());

  const [appliedToDate, setAppliedToDate] =
    useState(getToday());


  // =========================================================
  // DATA STATE
  // =========================================================

  const [statement, setStatement] =
    useState(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");


  // =========================================================
  // LOAD STATEMENT
  // =========================================================

  const loadStatement = useCallback(
    async (
      requestFromDate,
      requestToDate
    ) => {

      // -----------------------------------------------------
      // VALIDATE IDS
      // -----------------------------------------------------

      if (
        resolvedTenantId == null ||
        resolvedBranchId == null ||
        resolvedCustomerId == null
      ) {

        console.warn(
          "CreditCustomerStatement: Missing required IDs",
          {
            tenantId: resolvedTenantId,
            branchId: resolvedBranchId,
            customerId: resolvedCustomerId,
          }
        );

        return;
      }


      // -----------------------------------------------------
      // VALIDATE DATES
      // -----------------------------------------------------

      if (
        !requestFromDate ||
        !requestToDate
      ) {

        setError(
          "From date and To date are required."
        );

        return;
      }


      if (
        requestFromDate >
        requestToDate
      ) {

        setError(
          "From date cannot be after To date."
        );

        return;
      }


      // -----------------------------------------------------
      // START LOADING
      // -----------------------------------------------------

      try {

        setLoading(true);
        setError("");


        // ---------------------------------------------------
        // AUTH TOKEN
        // ---------------------------------------------------

        const token =
          localStorage.getItem("token");


        // ---------------------------------------------------
        // BUILD URL
        // ---------------------------------------------------

        const params =
          new URLSearchParams();

        params.append(
          "tenantId",
          String(resolvedTenantId)
        );

        params.append(
          "branchId",
          String(resolvedBranchId)
        );

        params.append(
          "fromDate",
          requestFromDate
        );

        params.append(
          "toDate",
          requestToDate
        );


        const url =
          `${PMS_BL_URL}/api/credit-customer-statements/customer/${resolvedCustomerId}?${params.toString()}`;


        console.log(
          "Loading credit customer statement:",
          {
            url,
            tenantId: resolvedTenantId,
            branchId: resolvedBranchId,
            customerId: resolvedCustomerId,
            fromDate: requestFromDate,
            toDate: requestToDate,
          }
        );


        // ---------------------------------------------------
        // API CALL
        // ---------------------------------------------------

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


        // ---------------------------------------------------
        // HANDLE ERROR
        // ---------------------------------------------------

        if (!response.ok) {

          let message =
            `Failed to load statement (${response.status})`;


          try {

            const errorData =
              await response.json();

            message =
              errorData?.message ||
              errorData?.error ||
              message;

          } catch {

            /*
             * Backend may return plain text or
             * an empty response.
             */

            try {

              const text =
                await response.text();

              if (text) {
                message = text;
              }

            } catch {
              // Ignore
            }
          }


          throw new Error(message);
        }


        // ---------------------------------------------------
        // READ RESPONSE
        // ---------------------------------------------------

        const data =
          await response.json();


        console.log(
          "Credit customer statement response:",
          data
        );


        setStatement(data);

      } catch (err) {

        console.error(
          "Statement loading error:",
          err
        );


        setError(
          err?.message ||
          "Failed to load customer statement."
        );

      } finally {

        setLoading(false);
      }

    },
    [
      resolvedTenantId,
      resolvedBranchId,
      resolvedCustomerId,
    ]
  );


  // =========================================================
  // INITIAL LOAD
  // =========================================================

  useEffect(() => {

    if (
      resolvedTenantId == null ||
      resolvedBranchId == null ||
      resolvedCustomerId == null
    ) {

      console.warn(
        "CreditCustomerStatement: Waiting for customer IDs",
        {
          tenantId: resolvedTenantId,
          branchId: resolvedBranchId,
          customerId: resolvedCustomerId,
        }
      );

      return;
    }


    loadStatement(
      appliedFromDate,
      appliedToDate
    );

  }, [
    resolvedTenantId,
    resolvedBranchId,
    resolvedCustomerId,
    appliedFromDate,
    appliedToDate,
    loadStatement,
  ]);


  // =========================================================
  // APPLY FILTER
  // =========================================================

  const handleApplyFilter = () => {

    if (
      !fromDate ||
      !toDate
    ) {

      setError(
        "Please select both From Date and To Date."
      );

      return;
    }


    if (
      fromDate >
      toDate
    ) {

      setError(
        "From date cannot be after To date."
      );

      return;
    }


    /*
     * Only update the applied dates here.
     *
     * useEffect will make the API request.
     *
     * This prevents duplicate API requests.
     */

    setAppliedFromDate(fromDate);

    setAppliedToDate(toDate);
  };


  // =========================================================
  // REFRESH
  // =========================================================

  const handleRefresh = () => {

    loadStatement(
      appliedFromDate,
      appliedToDate
    );
  };


  // =========================================================
  // MONEY FORMATTER
  // =========================================================

  const money = (value) => {

    const number =
      Number(value ?? 0);

    return number.toLocaleString(
      "en-IN",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    );
  };


  // =========================================================
  // TRANSACTION LABEL
  // =========================================================

  const transactionLabel = (
    type
  ) => {

    switch (type) {

      case "CREDIT_SALE":
        return "Credit Sale";

      case "PAYMENT":
        return "Payment";

      default:
        return type || "-";
    }
  };


  // =========================================================
  // DEBIT
  // =========================================================

  const getDebit = (
    transaction
  ) => {

    if (
      transaction?.transactionType ===
      "CREDIT_SALE"
    ) {

      return Number(
        transaction?.amount ?? 0
      );
    }

    return 0;
  };


  // =========================================================
  // CREDIT
  // =========================================================

  const getCredit = (
    transaction
  ) => {

    if (
      transaction?.transactionType ===
      "PAYMENT"
    ) {

      return Number(
        transaction?.amount ?? 0
      );
    }

    return 0;
  };


  // =========================================================
  // EXPORT CSV
  // =========================================================

  const exportCSV = () => {

    if (
      !statement ||
      !Array.isArray(
        statement.transactions
      ) ||
      statement.transactions.length === 0
    ) {

      return;
    }


    const headers = [
      "Date",
      "Type",
      "Debit",
      "Credit",
      "Balance Before",
      "Balance After",
      "Reference",
      "Remarks",
    ];


    const rows =
      statement.transactions.map(
        (transaction) => [

          transaction?.transactionDate ||
            "",

          transactionLabel(
            transaction?.transactionType
          ),

          getDebit(transaction),

          getCredit(transaction),

          transaction?.balanceBefore ??
            0,

          transaction?.balanceAfter ??
            0,

          transaction?.referenceNo ||
            "",

          transaction?.remarks ||
            "",
        ]
      );


    const csv = [
      headers,
      ...rows,
    ]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value).replaceAll(
              '"',
              '""'
            )}"`
          )
          .join(",")
      )
      .join("\n");


    const blob =
      new Blob(
        [csv],
        {
          type:
            "text/csv;charset=utf-8;",
        }
      );


    const url =
      URL.createObjectURL(blob);


    const link =
      document.createElement("a");


    link.href = url;


    link.download =
      `statement-${resolvedCustomerId}-${appliedFromDate}-${appliedToDate}.csv`;


    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);


    URL.revokeObjectURL(url);
  };


  // =========================================================
  // LOADING
  // =========================================================

  if (
    loading &&
    !statement
  ) {

    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight={300}
      >

        <CircularProgress />

      </Box>
    );
  }


  // =========================================================
  // ERROR WITHOUT DATA
  // =========================================================

  if (
    error &&
    !statement
  ) {

    return (
      <Alert
        severity="error"
        action={
          <Button
            color="inherit"
            size="small"
            onClick={handleRefresh}
          >
            Retry
          </Button>
        }
      >
        {error}
      </Alert>
    );
  }


  // =========================================================
  // MAIN UI
  // =========================================================

  return (
    <Box>

      {/* =====================================================
          HEADER
      ====================================================== */}

      <Stack
        direction={{
          xs: "column",
          md: "row",
        }}
        justifyContent="space-between"
        alignItems={{
          xs: "stretch",
          md: "center",
        }}
        spacing={2}
        mb={3}
      >

        <Box>

          <Typography
            variant="h6"
            fontWeight={700}
          >
            Account Statement
          </Typography>


          <Typography
            variant="body2"
            color="text.secondary"
          >
            {statement?.customerName ||
              customer?.customerName ||
              ""}
          </Typography>

        </Box>


        <Stack
          direction="row"
          spacing={1}
        >

          <Button
            variant="outlined"
            startIcon={
              <RefreshIcon />
            }
            onClick={
              handleRefresh
            }
            disabled={loading}
          >
            Refresh
          </Button>


          <Button
            variant="outlined"
            startIcon={
              <DownloadIcon />
            }
            onClick={exportCSV}
            disabled={
              !statement ||
              !Array.isArray(
                statement.transactions
              ) ||
              statement.transactions.length ===
                0
            }
          >
            Export CSV
          </Button>

        </Stack>

      </Stack>


      {/* =====================================================
          ERROR
      ====================================================== */}

      {error && statement && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() =>
            setError("")
          }
        >
          {error}
        </Alert>
      )}


      {/* =====================================================
          DATE FILTER
      ====================================================== */}

      <Card sx={{ mb: 3 }}>

        <CardContent>

          <Grid
            container
            spacing={2}
            alignItems="center"
          >

            {/* FROM DATE */}

            <Grid
              item
              xs={12}
              md={4}
            >

              <TextField
                fullWidth
                size="small"
                label="From Date"
                type="date"
                value={fromDate}
                onChange={(event) =>
                  setFromDate(
                    event.target.value
                  )
                }
                InputLabelProps={{
                  shrink: true,
                }}
              />

            </Grid>


            {/* TO DATE */}

            <Grid
              item
              xs={12}
              md={4}
            >

              <TextField
                fullWidth
                size="small"
                label="To Date"
                type="date"
                value={toDate}
                onChange={(event) =>
                  setToDate(
                    event.target.value
                  )
                }
                InputLabelProps={{
                  shrink: true,
                }}
              />

            </Grid>


            {/* APPLY */}

            <Grid
              item
              xs={12}
              md={4}
            >

              <Button
                fullWidth
                variant="contained"
                onClick={
                  handleApplyFilter
                }
                disabled={loading}
              >
                {loading
                  ? "Loading..."
                  : "Apply Filter"}
              </Button>

            </Grid>

          </Grid>

        </CardContent>

      </Card>


      {/* =====================================================
          SUMMARY
      ====================================================== */}

      <Grid
        container
        spacing={2}
        mb={3}
      >

        <Grid
          item
          xs={12}
          sm={6}
          md={3}
        >

          <SummaryCard
            title="Opening Balance"
            value={
              `₹${money(
                statement?.openingBalance
              )}`
            }
          />

        </Grid>


        <Grid
          item
          xs={12}
          sm={6}
          md={3}
        >

          <SummaryCard
            title="Credit Sales"
            value={
              `₹${money(
                statement?.totalCreditSales
              )}`
            }
            chip="Debit"
          />

        </Grid>


        <Grid
          item
          xs={12}
          sm={6}
          md={3}
        >

          <SummaryCard
            title="Payments"
            value={
              `₹${money(
                statement?.totalPayments
              )}`
            }
            chip="Credit"
          />

        </Grid>


        <Grid
          item
          xs={12}
          sm={6}
          md={3}
        >

          <SummaryCard
            title="Closing Balance"
            value={
              `₹${money(
                statement?.closingBalance
              )}`
            }
            highlight
          />

        </Grid>

      </Grid>


      {/* =====================================================
          STATEMENT TABLE
      ====================================================== */}

      <Card>

        <CardContent>

          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            mb={2}
            flexWrap="wrap"
            gap={1}
          >

            <Box>

              <Typography
                variant="h6"
                fontWeight={700}
              >
                Transactions
              </Typography>


              <Typography
                variant="body2"
                color="text.secondary"
              >
                {statement?.transactionCount ??
                  statement?.transactions?.length ??
                  0}{" "}
                transactions
              </Typography>

            </Box>


            <Chip
              label={
                `${appliedFromDate} → ${appliedToDate}`
              }
              variant="outlined"
            />

          </Stack>


          <Divider sx={{ mb: 2 }} />


          <TableContainer
            component={Paper}
            variant="outlined"
          >

            <Table
              size="small"
              stickyHeader
            >

              <TableHead>

                <TableRow>

                  <TableCell>
                    <strong>
                      Date
                    </strong>
                  </TableCell>


                  <TableCell>
                    <strong>
                      Transaction
                    </strong>
                  </TableCell>


                  <TableCell align="right">
                    <strong>
                      Debit
                    </strong>
                  </TableCell>


                  <TableCell align="right">
                    <strong>
                      Credit
                    </strong>
                  </TableCell>


                  <TableCell align="right">
                    <strong>
                      Balance
                    </strong>
                  </TableCell>


                  <TableCell>
                    <strong>
                      Reference
                    </strong>
                  </TableCell>


                  <TableCell>
                    <strong>
                      Remarks
                    </strong>
                  </TableCell>

                </TableRow>

              </TableHead>


              <TableBody>

                {!Array.isArray(
                  statement?.transactions
                ) ||
                statement.transactions.length ===
                  0 ? (

                  <TableRow>

                    <TableCell
                      colSpan={7}
                      align="center"
                    >

                      <Typography
                        color="text.secondary"
                        sx={{
                          py: 5,
                        }}
                      >
                        No transactions found
                        for the selected period.
                      </Typography>

                    </TableCell>

                  </TableRow>

                ) : (

                  statement.transactions.map(
                    (transaction, index) => {

                      const isSale =
                        transaction?.transactionType ===
                        "CREDIT_SALE";


                      const debit =
                        getDebit(
                          transaction
                        );


                      const credit =
                        getCredit(
                          transaction
                        );


                      return (
                        <TableRow
                          key={
                            transaction?.id ??
                            `${transaction?.transactionDate}-${index}`
                          }
                          hover
                        >

                          {/* DATE */}

                          <TableCell>
                            {
                              transaction?.transactionDate ||
                              "-"
                            }
                          </TableCell>


                          {/* TYPE */}

                          <TableCell>

                            <Chip
                              size="small"
                              label={
                                transactionLabel(
                                  transaction?.transactionType
                                )
                              }
                            />

                          </TableCell>


                          {/* DEBIT */}

                          <TableCell
                            align="right"
                          >

                            {isSale
                              ? `₹${money(
                                  debit
                                )}`
                              : "-"
                            }

                          </TableCell>


                          {/* CREDIT */}

                          <TableCell
                            align="right"
                          >

                            {transaction?.transactionType ===
                            "PAYMENT"
                              ? `₹${money(
                                  credit
                                )}`
                              : "-"
                            }

                          </TableCell>


                          {/* BALANCE */}

                          <TableCell
                            align="right"
                          >

                            <strong>
                              ₹
                              {money(
                                transaction?.balanceAfter
                              )}
                            </strong>

                          </TableCell>


                          {/* REFERENCE */}

                          <TableCell>
                            {
                              transaction?.referenceNo ||
                              "-"
                            }
                          </TableCell>


                          {/* REMARKS */}

                          <TableCell>
                            {
                              transaction?.remarks ||
                              "-"
                            }
                          </TableCell>

                        </TableRow>
                      );
                    }
                  )

                )}

              </TableBody>

            </Table>

          </TableContainer>

        </CardContent>

      </Card>

    </Box>
  );
};


// =========================================================
// SUMMARY CARD
// =========================================================

const SummaryCard = ({
  title,
  value,
  chip,
  highlight,
}) => {

  return (
    <Card
      sx={{
        height: "100%",
        border: highlight
          ? "2px solid"
          : undefined,
      }}
    >

      <CardContent>

        <Typography
          variant="body2"
          color="text.secondary"
          mb={1}
        >
          {title}
        </Typography>


        <Typography
          variant="h6"
          fontWeight={700}
        >
          {value}
        </Typography>


        {chip && (
          <Chip
            label={chip}
            size="small"
            sx={{
              mt: 1,
            }}
          />
        )}

      </CardContent>

    </Card>
  );
};


export default CreditCustomerStatement;