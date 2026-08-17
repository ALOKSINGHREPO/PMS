import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Box,
  Button,
  Card,
  CardHeader,
  CardContent,
  Container,
  Typography,
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Snackbar,
  Alert,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { PMS_BL_URL } from 'Constant';

const MenuPermissions = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const [selectedRole, setSelectedRole] = useState('ALL');

  const roles = ['ADMIN', 'TENANT_OWNER', 'MANAGER', 'ATTENDANT'];

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${PMS_BL_URL}/api/menu-items`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      setMenuItems(res.data);
    } catch (error) {
      console.error('Error fetching menu items:', error);
      showToast('Error fetching menu items', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleToggle = (menuId, role) => {
    setMenuItems(prevItems => {
      const updateItem = (items) => {
        return items.map(item => {
          if (item.menu_id === menuId) {
            const currentRoles = item.roles ? item.roles.split(',') : [];
            const newRoles = currentRoles.includes(role)
              ? currentRoles.filter(r => r !== role)
              : [...currentRoles, role];
            return { ...item, roles: newRoles.join(',') };
          }
          if (item.children && item.children.length > 0) {
            return { ...item, children: updateItem(item.children) };
          }
          return item;
        });
      };
      return updateItem(prevItems);
    });
  };

  const handleSave = async (menuItem) => {
    try {
      const token = localStorage.getItem('token');
      const updateData = {
        name: menuItem.name,
        title: menuItem.title,
        caption: menuItem.caption,
        type: menuItem.type,
        icon: menuItem.icon,
        url: menuItem.url,
        target: menuItem.target,
        external: menuItem.external,
        disabled: menuItem.disabled,
        roles: menuItem.roles,
        sortOrder: menuItem.sortOrder
      };
      await axios.put(`${PMS_BL_URL}/api/menu-items/${menuItem.menu_id}`, updateData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      showToast(`Updated permissions for ${menuItem.title}`, 'success');
    } catch (error) {
      console.error('Error updating menu item:', error);
      showToast('Error updating menu item', 'error');
    }
  };

  const handleSaveAll = async () => {
    try {
      const token = localStorage.getItem('token');
      const saveAllItems = async (items) => {
        for (const item of items) {
          const updateData = {
            name: item.name,
            title: item.title,
            caption: item.caption,
            type: item.type,
            icon: item.icon,
            url: item.url,
            target: item.target,
            external: item.external,
            disabled: item.disabled,
            roles: item.roles,
            sortOrder: item.sortOrder
          };
          await axios.put(`${PMS_BL_URL}/api/menu-items/${item.menu_id}`, updateData, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          });
          if (item.children && item.children.length > 0) {
            await saveAllItems(item.children);
          }
        }
      };
      await saveAllItems(menuItems);
      showToast('All menu permissions updated successfully', 'success');
    } catch (error) {
      console.error('Error saving menu items:', error);
      showToast('Error saving menu items', 'error');
    }
  };

  const showToast = (message, severity) => {
    setToast({ open: true, message, severity });
  };

  const hideToast = () => {
    setToast({ ...toast, open: false });
  };

  const flattenMenuItems = (items, level = 0, parentTitle = '') => {
    let flat = [];
    items.forEach(item => {
      const prefix = level > 0 ? '└─ ' : '';
      flat.push({
        ...item,
        displayTitle: prefix + item.title,
        level,
        parentTitle
      });
      if (item.children && item.children.length > 0) {
        flat = [...flat, ...flattenMenuItems(item.children, level + 1, item.title)];
      }
    });
    return flat;
  };

  const flatMenuItems = flattenMenuItems(menuItems);

  const filteredMenuItems = selectedRole === 'ALL'
    ? flatMenuItems
    : flatMenuItems.filter(item => {
        const itemRoles = item.roles ? item.roles.split(',') : [];
        return itemRoles.includes(selectedRole);
      });

  return (
    <>
      <Container maxWidth="false">
        <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h4">Menu Permissions</Typography>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel>Filter by Role</InputLabel>
              <Select
                value={selectedRole}
                label="Filter by Role"
                onChange={(e) => setSelectedRole(e.target.value)}
              >
                <MenuItem value="ALL">All Roles</MenuItem>
                {roles.map(role => (
                  <MenuItem key={role} value={role}>{role}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button variant="contained" onClick={handleSaveAll} disabled={loading}>
              Save All
            </Button>
          </Box>
        </Box>
        <Card>
          <CardHeader title={selectedRole === 'ALL' ? 'Assign Roles to Menu Items' : `Screens accessible by ${selectedRole}`} />
          <CardContent>
            {loading ? (
              <Typography>Loading menu items...</Typography>
            ) : filteredMenuItems.length > 0 ? (
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 'bold', width: '30%' }}>Menu Item</TableCell>
                      {selectedRole === 'ALL' ? (
                        roles.map(role => (
                          <TableCell key={role} align="center" sx={{ fontWeight: 'bold', width: '15%' }}>
                            {role}
                          </TableCell>
                        ))
                      ) : (
                        <TableCell align="center" sx={{ fontWeight: 'bold', width: '15%' }}>
                          {selectedRole}
                        </TableCell>
                      )}
                      <TableCell align="center" sx={{ fontWeight: 'bold', width: '10%' }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredMenuItems.map((item) => {
                      const itemRoles = item.roles ? item.roles.split(',') : [];
                      return (
                        <TableRow key={item.menu_id} hover>
                          <TableCell>
                            <Box sx={{ pl: item.level * 2 }}>
                              <Typography variant="body1" sx={{ fontWeight: item.level === 0 ? 'bold' : 'normal' }}>
                                {item.displayTitle}
                              </Typography>
                              {item.caption && (
                                <Typography variant="caption" color="textSecondary">
                                  {item.caption}
                                </Typography>
                              )}
                            </Box>
                          </TableCell>
                          {selectedRole === 'ALL' ? (
                            roles.map(role => (
                              <TableCell key={role} align="center">
                                <Checkbox
                                  checked={itemRoles.includes(role)}
                                  onChange={() => handleRoleToggle(item.menu_id, role)}
                                  size="small"
                                />
                              </TableCell>
                            ))
                          ) : (
                            <TableCell align="center">
                              <Checkbox
                                checked={itemRoles.includes(selectedRole)}
                                onChange={() => handleRoleToggle(item.menu_id, selectedRole)}
                                size="small"
                              />
                            </TableCell>
                          )}
                          <TableCell align="center">
                            <Button
                              variant="outlined"
                              size="small"
                              onClick={() => handleSave(item)}
                            >
                              Save
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Typography>{selectedRole === 'ALL' ? 'No menu items found' : `No menu items accessible by ${selectedRole}`}</Typography>
            )}
          </CardContent>
        </Card>
      </Container>
      <Snackbar
        open={toast.open}
        autoHideDuration={6000}
        onClose={hideToast}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={hideToast} severity={toast.severity} sx={{ width: '100%' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default MenuPermissions;
