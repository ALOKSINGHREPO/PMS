import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
  TouchableOpacity
} from 'react-native';
import {
  Card,
  Button,
  Chip,
  Badge,
  ActivityIndicator
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { API_URL } from '../config/constants';

const Dashboard = ({ navigation, user }) => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/mobile/dashboard?tenantId=${user.tenantId}&branchId=${user.branchId}`, {
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (response.ok) {
        setDashboardData(data);
      } else {
        Alert.alert('Error', data.error || 'Failed to load dashboard');
      }
    } catch (error) {
      Alert.alert('Error', 'Network error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  const handleQuickSale = () => {
    navigation.navigate('QuickSale');
  };

  const handlePumpControl = () => {
    navigation.navigate('PumpControl');
  };

  const handleStockCheck = () => {
    navigation.navigate('StockInfo');
  };

  const renderTodaySummary = () => {
    if (!dashboardData?.todaySummary) return null;

    const { todaySummary } = dashboardData;
    
    return (
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>Today's Summary</Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Icon name="currency-inr" size={24} color="#4CAF50" />
              <Text style={styles.summaryValue}>₹{todaySummary.totalRevenue || 0}</Text>
              <Text style={styles.summaryLabel}>Total Revenue</Text>
            </View>
            <View style={styles.summaryItem}>
              <Icon name="gas-station" size={24} color="#2196F3" />
              <Text style={styles.summaryValue}>{todaySummary.fuelTransactions || 0}</Text>
              <Text style={styles.summaryLabel}>Fuel Sales</Text>
            </View>
            <View style={styles.summaryItem}>
              <Icon name="shopping" size={24} color="#FF9800" />
              <Text style={styles.summaryValue}>{todaySummary.productTransactions || 0}</Text>
              <Text style={styles.summaryLabel}>Product Sales</Text>
            </View>
          </View>
        </Card.Content>
      </Card>
    );
  };

  const renderQuickActions = () => {
    return (
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>Quick Actions</Text>
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.actionButton} onPress={handleQuickSale}>
              <Icon name="point-of-sale" size={32} color="#4CAF50" />
              <Text style={styles.actionText}>Quick Sale</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={handlePumpControl}>
              <Icon name="gas-station" size={32} color="#2196F3" />
              <Text style={styles.actionText}>Pump Control</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={handleStockCheck}>
              <Icon name="tank" size={32} color="#FF9800" />
              <Text style={styles.actionText}>Stock Info</Text>
            </TouchableOpacity>
          </View>
        </Card.Content>
      </Card>
    );
  };

  const renderPumpStatuses = () => {
    if (!dashboardData?.pumpStatuses) return null;

    const pumpStatuses = dashboardData.pumpStatuses;
    
    return (
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>Pump Statuses</Text>
          {Object.entries(pumpStatuses).map(([pumpId, status]) => (
            <View key={pumpId} style={styles.pumpStatus}>
              <View style={styles.pumpHeader}>
                <Text style={styles.pumpName}>Pump {pumpId}</Text>
                <Chip 
                  style={[
                    styles.statusChip,
                    { backgroundColor: getStatusColor(status.status) }
                  ]}
                >
                  {status.status}
                </Chip>
              </View>
              {status.status === 'FUELING' && (
                <View style={styles.fuelingInfo}>
                  <Text>Amount: {status.amountDelivered || 0}L</Text>
                  <Text>Requested: {status.amountRequested || 0}L</Text>
                </View>
              )}
            </View>
          ))}
        </Card.Content>
      </Card>
    );
  };

  const renderStockAlerts = () => {
    if (!dashboardData?.stockAlerts || dashboardData.stockAlerts.length === 0) return null;

    return (
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>Stock Alerts</Text>
          {dashboardData.stockAlerts.map((alert, index) => (
            <View key={index} style={styles.alertItem}>
              <Icon name="alert" size={20} color="#F44336" />
              <Text style={styles.alertText}>{alert.message}</Text>
            </View>
          ))}
        </Card.Content>
      </Card>
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'FUELING': return '#4CAF50';
      case 'IDLE': return '#2196F3';
      case 'ERROR': return '#F44336';
      case 'STOPPED': return '#FF9800';
      default: return '#9E9E9E';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>PMS Mobile</Text>
        <Text style={styles.headerSubtitle}>Welcome, {user.fullName}</Text>
      </View>

      {renderTodaySummary()}
      {renderQuickActions()}
      {renderPumpStatuses()}
      {renderStockAlerts()}

      <View style={styles.footer}>
        <Text style={styles.footerText}>Last updated: {new Date().toLocaleTimeString()}</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 20,
    backgroundColor: '#2196F3',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'white',
    opacity: 0.8,
  },
  card: {
    margin: 10,
    elevation: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 5,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionButton: {
    alignItems: 'center',
    padding: 15,
  },
  actionText: {
    fontSize: 12,
    marginTop: 5,
    textAlign: 'center',
  },
  pumpStatus: {
    marginBottom: 10,
    padding: 10,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  pumpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pumpName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  statusChip: {
    paddingHorizontal: 10,
  },
  fuelingInfo: {
    marginTop: 5,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  alertItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  alertText: {
    marginLeft: 10,
    fontSize: 14,
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#666',
  },
});

export default Dashboard;
