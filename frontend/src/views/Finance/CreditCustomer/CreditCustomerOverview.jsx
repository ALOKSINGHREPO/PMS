import React from "react";

import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Stack,
  Divider,
  Chip,
} from "@mui/material";

const CreditCustomerOverview = ({ customer }) => {

  // =========================================================
  // SAFE GET
  // =========================================================

  const get = (...values) =>
    values.find(
      (value) =>
        value !== undefined &&
        value !== null &&
        value !== ""
    );

  // =========================================================
  // FORMAT AMOUNT
  // =========================================================

  const formatAmount = (value) => {

    const number = Number(value ?? 0);

    return Number.isFinite(number)
      ? number.toLocaleString("en-IN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : "0.00";
  };

  // =========================================================
  // CUSTOMER DETAILS
  // =========================================================

  const name = get(
    customer?.customerName,
    customer?.name,
    customer?.customer?.customerName,
    customer?.customer?.name,
    "-"
  );

  const code = get(
    customer?.customerCode,
    customer?.code,
    customer?.customer?.customerCode,
    "-"
  );

  const phone = get(
    customer?.mobile,
    customer?.phone,
    customer?.customer?.mobile,
    customer?.customer?.phone,
    "-"
  );

  const email = get(
    customer?.email,
    customer?.customer?.email,
    "-"
  );

  const address = get(
    customer?.address,
    customer?.customer?.address,
    "-"
  );

  // =========================================================
  // CREDIT INFORMATION
  // =========================================================

  const creditLimit = Number(
    get(
      customer?.creditLimit,
      customer?.customer?.creditLimit,
      0
    )
  );

  /*
   * IMPORTANT:
   *
   * Backend CreditCustomerEntity uses:
   *
   * currentBalance
   *
   * So this must be checked first.
   */
  const outstanding = Number(
    get(
      customer?.currentBalance,
      customer?.outstandingAmount,
      customer?.outstanding,
      customer?.balance,
      customer?.customer?.currentBalance,
      customer?.customer?.outstandingAmount,
      0
    )
  );

  /*
   * Credit limit = 0 means unlimited credit
   */
  const isUnlimitedCredit =
    creditLimit === 0;

  const availableCredit =
    isUnlimitedCredit
      ? null
      : Math.max(
          creditLimit - outstanding,
          0
        );

  // =========================================================
  // ACCOUNT INFORMATION
  // =========================================================

  const creditDays = get(
    customer?.creditDays,
    customer?.paymentDueDays,
    0
  );

  const status = get(
    customer?.status,
    "ACTIVE"
  );

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <Box>

      <Grid container spacing={3}>

        {/* ===================================================
            CREDIT SUMMARY
            =================================================== */}

        <Grid item xs={12} md={4}>

          <Card>

            <CardContent>

              <Typography
                variant="subtitle1"
                fontWeight={700}
                mb={2}
              >
                Credit Summary
              </Typography>

              <Stack spacing={2}>

                {/* CREDIT LIMIT */}

                <Box>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Credit Limit
                  </Typography>

                  <Typography
                    variant="h6"
                    fontWeight={700}
                  >
                    {isUnlimitedCredit
                      ? "Unlimited"
                      : `₹${formatAmount(
                          creditLimit
                        )}`}
                  </Typography>

                </Box>

                <Divider />

                {/* OUTSTANDING */}

                <Box>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Outstanding
                  </Typography>

                  <Typography
                    variant="h6"
                    fontWeight={700}
                    color={
                      outstanding > 0
                        ? "error.main"
                        : "success.main"
                    }
                  >
                    ₹
                    {formatAmount(
                      outstanding
                    )}
                  </Typography>

                </Box>

                <Divider />

                {/* AVAILABLE CREDIT */}

                <Box>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Available Credit
                  </Typography>

                  <Typography
                    variant="h6"
                    fontWeight={700}
                    color="success.main"
                  >
                    {isUnlimitedCredit
                      ? "Unlimited"
                      : `₹${formatAmount(
                          availableCredit
                        )}`}
                  </Typography>

                </Box>

              </Stack>

            </CardContent>

          </Card>

        </Grid>


        {/* ===================================================
            CUSTOMER INFORMATION
            =================================================== */}

        <Grid item xs={12} md={8}>

          <Card>

            <CardContent>

              <Typography
                variant="subtitle1"
                fontWeight={700}
                mb={2}
              >
                Customer Information
              </Typography>

              <Grid container spacing={3}>

                <Grid item xs={12} sm={6}>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Customer Name
                  </Typography>

                  <Typography fontWeight={600}>
                    {name}
                  </Typography>

                </Grid>


                <Grid item xs={12} sm={6}>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Customer Code
                  </Typography>

                  <Typography fontWeight={600}>
                    {code}
                  </Typography>

                </Grid>


                <Grid item xs={12} sm={6}>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Phone
                  </Typography>

                  <Typography fontWeight={600}>
                    {phone}
                  </Typography>

                </Grid>


                <Grid item xs={12} sm={6}>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Email
                  </Typography>

                  <Typography fontWeight={600}>
                    {email}
                  </Typography>

                </Grid>


                <Grid item xs={12}>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Address
                  </Typography>

                  <Typography fontWeight={600}>
                    {address}
                  </Typography>

                </Grid>

              </Grid>

            </CardContent>

          </Card>

        </Grid>


        {/* ===================================================
            ACCOUNT INFORMATION
            =================================================== */}

        <Grid item xs={12}>

          <Card>

            <CardContent>

              <Typography
                variant="subtitle1"
                fontWeight={700}
                mb={2}
              >
                Account Information
              </Typography>

              <Grid container spacing={3}>

                <Grid item xs={12} sm={4}>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Payment Terms
                  </Typography>

                  <Typography fontWeight={600}>
                    {get(
                      customer?.paymentTerms,
                      customer?.creditTerms,
                      "-"
                    )}
                  </Typography>

                </Grid>


                <Grid item xs={12} sm={4}>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Credit Days
                  </Typography>

                  <Typography fontWeight={600}>
                    {creditDays}
                  </Typography>

                </Grid>


                <Grid item xs={12} sm={4}>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Status
                  </Typography>

                  <Chip
                    label={status}
                    size="small"
                    color={
                      String(status).toUpperCase() ===
                      "ACTIVE"
                        ? "success"
                        : "default"
                    }
                  />

                </Grid>

              </Grid>

            </CardContent>

          </Card>

        </Grid>

      </Grid>

    </Box>
  );
};

export default CreditCustomerOverview;