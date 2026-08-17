import { Link , useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import Breadcrumb from 'component/Breadcrumb';
import {
  TextField,
  Button,
  Grid,
  Box,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  RadioGroup,
  FormControlLabel,
  Radio,
  Switch,
  Card,
  CardHeader,
  CardContent,
  Divider
} from "@mui/material";
import MuiTypography from '@mui/material/Typography';


const ViewStaff = () => {
  const { id } = useParams();
  const [staff, setStaff] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    axios.get(`http://localhost:8080/api/staff/${id}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }).then((res) => {
      setStaff(res.data);
    });
  }, [id]);

  if (!staff) return <p>Loading...</p>;

  return (
    <>
        <Breadcrumb > 
          <MuiTypography component={Link} to="/" variant="subtitle2" color="inherit" className="link-breadcrumb">
            Home
          </MuiTypography>
          <MuiTypography variant="subtitle2" color="primary" className="link-breadcrumb">
          Staff Details
          </MuiTypography>
        </Breadcrumb>
        <Card>
            <CardContent>
                <div style={{ padding: "20px" }}>
                    <h2>Staff Details</h2>
                    <p><b>ID:</b> {staff.id}</p>
                    <p><b>Name:</b> {staff.name}</p>
                    <p><b>Phone:</b> {staff.phone}</p>
                    <p><b>Email:</b> {staff.email}</p>
                    <p><b>Role:</b> {staff.role}</p>
                    <p><b>Salary:</b> {staff.salary}</p>
                    <p><b>Aadhaar:</b> {staff.aadhaar_number}</p> {/* FULL Aadhaar */}
                </div>
            </CardContent>
        </Card>
    </>
   
  );
};

export default ViewStaff;
