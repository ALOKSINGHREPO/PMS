import React, { useState, useEffect } from "react";
import {
  Container,
  Card,
  CardHeader,
  CardContent,
  Typography,
  Grid,
  Divider,
} from "@mui/material";
import axios from "axios";

export default function StockLedgerView({ ledgerId }) {
  const [ledger, setLedger] = useState(null);

  useEffect(() => {
    if (ledgerId) {
      axios
        .get(`/api/stock-ledger/${ledgerId}`)
        .then((res) => setLedger(res.data))
        .catch((err) => console.error("Error fetching ledger entry", err));
    }
  }, [ledgerId]);

  if (!ledgerId) {
    return (
      <Typography variant="body1" sx={{ mt: 2 }}>
        Select a ledger entry to view details
      </Typography>
    );
  }

  if (!ledger) {
    return (
      <Typography variant="body1" sx={{ mt: 2 }}>
        Loading ledger details...
      </Typography>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ mt: 3 }}>
      <Card>
        <CardHeader title={`Ledger Entry #${ledger.ledgerId}`} />
        <Divider />
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Typography variant="subtitle2">Tenant ID</Typography>
              <Typography>{ledger.tenantId}</Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="subtitle2">Branch ID</Typography>
              <Typography>{ledger.branchId}</Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="subtitle2">Product ID</Typography>
              <Typography>{ledger.productId}</Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="subtitle2">Transaction Type</Typography>
              <Typography>{ledger.transactionType}</Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="subtitle2">Quantity</Typography>
              <Typography>{ledger.quantity}</Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="subtitle2">Unit Price</Typography>
              <Typography>{ledger.unitPrice || "-"}</Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="subtitle2">Reference No</Typography>
              <Typography>{ledger.referenceNo || "-"}</Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="subtitle2">Remarks</Typography>
              <Typography>{ledger.remarks || "-"}</Typography>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle2">Transaction Time</Typography>
              <Typography>
                {new Date(ledger.transactionTime).toLocaleString()}
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Container>
  );
}
