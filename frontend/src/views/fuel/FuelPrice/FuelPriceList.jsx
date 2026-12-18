import React, { useState, useEffect } from "react";
import { Link } from 'react-router-dom';
import {
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Box,
  Typography,
} from "@mui/material";
import { PMS_BL_URL } from 'Constant';
import MuiTypography from '@mui/material/Typography';
import Breadcrumb from 'component/Breadcrumb';

const FuelPriceList = () => {
  const [prices, setPrices] = useState([]);

  useEffect(() => {
    fetchPrices();
  }, []);

  const fetchPrices = () => {
    fetch(`${PMS_BL_URL}/api/fuel-prices`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch prices');
        return res.json();
      })
      .then(data => setPrices(Array.isArray(data) ? data : []))
      .catch(err => {
        console.error("Error fetching prices:", err);
        setPrices([]);
      });
  };

  return (
    <>
      <Breadcrumb>
        <MuiTypography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
          Home
        </MuiTypography>
        <MuiTypography variant="subtitle2" color="primary" className="link-breadcrumb">
          Fuel Prices
        </MuiTypography>
      </Breadcrumb>

      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h4">Fuel Price Management</Typography>
            <Button variant="contained" color="primary" component={Link} to="/fuel/prices/create">
              Add Price
            </Button>
          </Box>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Fuel Type</TableCell>
                  <TableCell>Price (₹/L)</TableCell>
                  <TableCell>Effective Date</TableCell>
                  <TableCell>Updated By</TableCell>
                  <TableCell>Created At</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {prices.map((price) => (
                  <TableRow key={price.id}>
                    <TableCell>{price.fuelTypeName}</TableCell>
                    <TableCell>₹{price.price}</TableCell>
                    <TableCell>{price.effectiveDate}</TableCell>
                    <TableCell>{price.createdBy}</TableCell>
                    <TableCell>{new Date(price.createdAt).toLocaleString()}</TableCell>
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

export default FuelPriceList;
