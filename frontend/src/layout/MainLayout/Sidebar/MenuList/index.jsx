import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from 'contexts/AuthContext.jsx';

import NavGroup from './NavGroup';
import menuItemss, { icons } from 'menu-items';
import { PMS_BL_URL } from 'Constant';
// ==============================|| MENU LIST WITH API ||============================== //

const MenuList = () => {
  const { user } = useAuth();
  const [menuItems, setMenuItems] = useState(menuItemss.items); // Start with local menu
  const [loading, setLoading] = useState(false);

  const API_URL = `${PMS_BL_URL}/api/menus`;

  const normalizeMenu = (items) =>
    items.map((item) => ({
      ...item,
      id: item.menu_id ?? item.id,
      icon: typeof item.icon === 'string' ? icons[item.icon] || null : item.icon,
      children: Array.isArray(item.children) ? normalizeMenu(item.children) : []
    }));

  useEffect(() => {
    const fetchMenuItems = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const role = user?.role || 'ATTENDANT';
        const response = await axios.get(`${API_URL}?role=${role}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (response.data && response.data.items) {
          setMenuItems(normalizeMenu(response.data.items));
        }
      } catch (err) {
        console.log('Using local menu items (API not available)');
        // Keep using local menu items on error
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchMenuItems();
    }
  }, [user]);

  const navItems = menuItems.map((item) => {
    switch (item.type) {
      case 'group':
        return <NavGroup key={item.id} item={item} />;
      default:
        return null;
    }
  });

  return <>{navItems}</>;
};

export default MenuList;
