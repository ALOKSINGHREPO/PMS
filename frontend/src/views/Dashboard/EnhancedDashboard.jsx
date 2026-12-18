
import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";

import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  LinearProgress,
  Alert,
  CircularProgress,
  Button,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  Fade,
  Paper,
  alpha,
  Stack,
} from "@mui/material";

import { PMS_BL_URL } from "Constant";
import { useAuth } from "../../contexts/AuthContext.jsx";

import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import LocalGasStationIcon from "@mui/icons-material/LocalGasStation";
import PeopleIcon from "@mui/icons-material/People";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import RefreshIcon from "@mui/icons-material/Refresh";
import PersonIcon from "@mui/icons-material/Person";
import BusinessIcon from "@mui/icons-material/Business";
import InventoryIcon from "@mui/icons-material/Inventory";
import WarningIcon from "@mui/icons-material/Warning";
import PaymentsIcon from "@mui/icons-material/Payments";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import WaterDropIcon from "@mui/icons-material/WaterDrop";
import CreditCardIcon from "@mui/icons-material/CreditCard";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import SpeedIcon from "@mui/icons-material/Speed";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";

import ReactApexChart from "react-apexcharts";

/* =========================================================
   SAFE HELPERS
========================================================= */

/**
 * Converts API values into safe displayable text.
 *
 * Important:
 * Sometimes backend DTO/entity values can arrive as objects.
 * Rendering an object directly inside Typography causes:
 *
 * Invalid prop children supplied to ForwardRef(Typography2)
 */
const safeText = (value, fallback = "N/A") => {
  if (
    value === null ||
    value === undefined
  ) {
    return fallback;
  }

  if (
    typeof value === "string" ||
    typeof value === "number"
  ) {
    return String(value);
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (value instanceof Date) {
    return value.toLocaleString();
  }

  if (typeof value === "object") {
    const possibleValues = [
      value.name,
      value.label,
      value.username,
      value.fullName,
      value.displayName,
      value.branchName,
      value.productName,
      value.fuelType,
      value.code,
      value.id,
    ];

    const found = possibleValues.find(
      (item) =>
        item !== null &&
        item !== undefined &&
        typeof item !== "object"
    );

    if (found !== undefined) {
      return String(found);
    }

    try {
      return JSON.stringify(value);
    } catch {
      return fallback;
    }
  }

  return fallback;
};

/**
 * Safely converts anything to a number.
 */
const safeNumber = (value) => {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return 0;
  }

  if (
    typeof value === "object"
  ) {
    const possibleValue =
      value.value ??
      value.amount ??
      value.balance ??
      value.quantity ??
      value.total;

    if (
      possibleValue !== undefined
    ) {
      return safeNumber(
        possibleValue
      );
    }

    return 0;
  }

  const number = Number(value);

  return Number.isFinite(number)
    ? number
    : 0;
};

const formatCurrency = (value) => {
  const amount =
    safeNumber(value);

  return `₹${amount.toLocaleString(
    "en-IN",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  )}`;
};

const formatNumber = (
  value,
  decimals = 2
) => {
  const amount =
    safeNumber(value);

  return amount.toLocaleString(
    "en-IN",
    {
      minimumFractionDigits:
        decimals,
      maximumFractionDigits:
        decimals,
    }
  );
};

const getToday = () => {
  const date = new Date();

  const year =
    date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getActiveStatus = (
  entity
) => {
  if (!entity) {
    return false;
  }

  return (
    entity.isActive === true ||
    entity.active === true ||
    safeText(
      entity.status,
      ""
    ).toUpperCase() === "ACTIVE"
  );
};

/* =========================================================
   KPI CARD GRADIENTS
========================================================= */

const KPI_CARD_GRADIENTS = {
  blue:
    "linear-gradient(135deg, #2563EB 0%, #3B82F6 100%)",

  green:
    "linear-gradient(135deg, #059669 0%, #10B981 100%)",

  purple:
    "linear-gradient(135deg, #7C3AED 0%, #8B5CF6 100%)",

  orange:
    "linear-gradient(135deg, #D97706 0%, #F59E0B 100%)",

  cyan:
    "linear-gradient(135deg, #0891B2 0%, #06B6D4 100%)",
};

/* =========================================================
   KPI CARD
========================================================= */

const ModernKPICard = ({
  title,
  value,
  subtitle,
  icon,
  gradient = "blue",
  trend,
}) => {
  const numericTrend =
    safeNumber(trend);

  const hasTrend =
    trend !== undefined &&
    trend !== null &&
    trend !== "";

  const isPositive =
    numericTrend >= 0;

  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        position: "relative",
        overflow: "hidden",
        borderRadius: 3,
        background:
          KPI_CARD_GRADIENTS[
            gradient
          ] ||
          KPI_CARD_GRADIENTS.blue,
        color: "#fff",
        transition:
          "transform .25s ease, box-shadow .25s ease",
        "&:hover": {
          transform:
            "translateY(-5px)",
          boxShadow:
            "0 16px 35px rgba(15,23,42,.18)",
        },
        "&::before": {
          content: '""',
          position: "absolute",
          width: 150,
          height: 150,
          borderRadius: "50%",
          background:
            "rgba(255,255,255,.08)",
          right: -55,
          top: -55,
        },
        "&::after": {
          content: '""',
          position: "absolute",
          width: 100,
          height: 100,
          borderRadius: "50%",
          background:
            "rgba(255,255,255,.06)",
          left: -40,
          bottom: -50,
        },
      }}
    >
      <CardContent
        sx={{
          position: "relative",
          zIndex: 1,
          p: 2.5,
          "&:last-child": {
            pb: 2.5,
          },
        }}
      >
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="flex-start"
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="caption"
              sx={{
                opacity: 0.85,
                fontWeight: 600,
                letterSpacing: 0.7,
                textTransform:
                  "uppercase",
              }}
            >
              {safeText(title, "")}
            </Typography>

            <Typography
              variant="h4"
              fontWeight={800}
              sx={{
                mt: 1,
                letterSpacing: -0.5,
              }}
            >
              {safeText(value, "0")}
            </Typography>

            <Typography
              variant="body2"
              sx={{
                mt: 0.8,
                opacity: 0.85,
              }}
            >
              {safeText(
                subtitle,
                ""
              )}
            </Typography>

            {hasTrend && (
              <Box
                display="flex"
                alignItems="center"
                mt={1.2}
                gap={0.5}
              >
                {isPositive ? (
                  <ArrowUpwardIcon
                    sx={{
                      fontSize: 15,
                    }}
                  />
                ) : (
                  <ArrowDownwardIcon
                    sx={{
                      fontSize: 15,
                    }}
                  />
                )}

                <Typography
                  variant="caption"
                  fontWeight={700}
                >
                  {Math.abs(
                    numericTrend
                  ).toFixed(1)}
                  %
                </Typography>

                <Typography
                  variant="caption"
                  sx={{
                    opacity: 0.75,
                  }}
                >
                  vs yesterday
                </Typography>
              </Box>
            )}
          </Box>

          <Avatar
            sx={{
              width: 48,
              height: 48,
              bgcolor:
                "rgba(255,255,255,.18)",
              color: "#fff",
              backdropFilter:
                "blur(5px)",
              flexShrink: 0,
            }}
          >
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );
};

/* =========================================================
   SECTION HEADER
========================================================= */

const SectionHeader = ({
  icon,
  title,
  subtitle,
  action,
}) => {
  return (
    <Box
      display="flex"
      justifyContent="space-between"
      alignItems="center"
      mb={2.5}
      gap={2}
    >
      <Box
        display="flex"
        alignItems="center"
        gap={1.5}
        minWidth={0}
      >
        <Avatar
          sx={{
            width: 38,
            height: 38,
            bgcolor: (theme) =>
              alpha(
                theme.palette
                  .primary.main,
                0.1
              ),
            color:
              "primary.main",
            flexShrink: 0,
          }}
        >
          {icon}
        </Avatar>

        <Box minWidth={0}>
          <Typography
            variant="h6"
            fontWeight={700}
          >
            {safeText(title, "")}
          </Typography>

          {subtitle && (
            <Typography
              variant="caption"
              color="text.secondary"
            >
              {safeText(
                subtitle,
                ""
              )}
            </Typography>
          )}
        </Box>
      </Box>

      {action}
    </Box>
  );
};

/* =========================================================
   TANK CARD
========================================================= */

const TankLevelCard = ({
  tank,
}) => {
  const capacity =
    safeNumber(
      tank?.capacity ??
        tank?.tankCapacity ??
        tank?.capacityLitres ??
        0
    );

  const currentLevel =
    safeNumber(
      tank?.currentLevel ??
        tank?.currentStock ??
        tank?.stock ??
        tank?.currentQuantity ??
        tank?.currentVolume ??
        tank?.openingStock ??
        0
    );

  const percentage =
    capacity > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (currentLevel /
              capacity) *
              100
          )
        )
      : 0;

  const isLow =
    percentage <= 20;

  const isMedium =
    percentage > 20 &&
    percentage < 50;

  const progressColor =
    isLow
      ? "error"
      : isMedium
      ? "warning"
      : "success";

  const tankName =
    safeText(
      tank?.tankName ??
        tank?.name ??
        tank?.tankNumber ??
        tank?.id,
      "Fuel Tank"
    );

  const fuelType =
    safeText(
      tank?.fuelType ??
        tank?.productName ??
        tank?.fuel ??
        tank?.product,
      "Fuel Tank"
    );

  return (
    <Box
      sx={{
        p: 1.8,
        mb: 1.5,
        borderRadius: 2.5,
        background:
          "linear-gradient(135deg,#F8FAFC,#FFFFFF)",
        border:
          "1px solid #E2E8F0",
      }}
    >
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={1}
        gap={1}
      >
        <Box
          display="flex"
          alignItems="center"
          gap={1}
          minWidth={0}
        >
          <Avatar
            sx={{
              width: 32,
              height: 32,
              bgcolor: (theme) =>
                alpha(
                  theme.palette
                    .primary.main,
                  0.1
                ),
              color:
                "primary.main",
              flexShrink: 0,
            }}
          >
            <WaterDropIcon
              sx={{
                fontSize: 18,
              }}
            />
          </Avatar>

          <Box minWidth={0}>
            <Typography
              variant="body2"
              fontWeight={700}
              noWrap
            >
              {tankName}
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
              noWrap
            >
              {fuelType}
            </Typography>
          </Box>
        </Box>

        <Chip
          size="small"
          label={`${percentage.toFixed(
            0
          )}%`}
          color={progressColor}
          sx={{
            fontWeight: 700,
            height: 25,
            flexShrink: 0,
          }}
        />
      </Box>

      <LinearProgress
        variant="determinate"
        value={percentage}
        color={progressColor}
        sx={{
          height: 9,
          borderRadius: 5,
          backgroundColor:
            "#E2E8F0",
        }}
      />

      <Box
        display="flex"
        justifyContent="space-between"
        mt={0.8}
      >
        <Typography
          variant="caption"
          color="text.secondary"
        >
          Current
        </Typography>

        <Typography
          variant="caption"
          fontWeight={600}
        >
          {formatNumber(
            currentLevel
          )}{" "}
          L /{" "}
          {formatNumber(
            capacity
          )}{" "}
          L
        </Typography>
      </Box>
    </Box>
  );
};

/* =========================================================
   MINI METRIC
========================================================= */

const MiniMetric = ({
  title,
  value,
  icon,
  color = "primary",
}) => {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        borderRadius: 2.5,
        border:
          "1px solid #E2E8F0",
        height: "100%",
      }}
    >
      <Box
        display="flex"
        alignItems="center"
        gap={1.2}
      >
        <Avatar
          sx={{
            width: 38,
            height: 38,
            bgcolor: (theme) =>
              alpha(
                theme.palette[
                  color
                ]?.main ||
                  theme.palette
                    .primary.main,
                0.1
              ),
            color:
              `${color}.main`,
          }}
        >
          {icon}
        </Avatar>

        <Box minWidth={0}>
          <Typography
            variant="caption"
            color="text.secondary"
          >
            {safeText(
              title,
              ""
            )}
          </Typography>

          <Typography
            variant="h6"
            fontWeight={800}
          >
            {safeText(
              value,
              "0"
            )}
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
};

/* =========================================================
   RECONCILIATION CARD
========================================================= */

const ReconciliationCard = ({
  title,
  icon,
  expectedLabel,
  expected,
  actualLabel,
  actual,
  variance,
  unit = "",
}) => {
  const numericVariance =
    safeNumber(variance);

  const balanced =
    Math.abs(
      numericVariance
    ) < 0.01;

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 3,
        border:
          "1px solid #E2E8F0",
        height: "100%",
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          px: 2.5,
          py: 1.5,
          background:
            balanced
              ? "linear-gradient(90deg,#ECFDF5,#F0FDFA)"
              : "linear-gradient(90deg,#FFF7ED,#FEF2F2)",
          borderBottom:
            "1px solid #E2E8F0",
        }}
      >
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          gap={1}
        >
          <Box
            display="flex"
            alignItems="center"
            gap={1}
          >
            {icon}

            <Typography
              fontWeight={700}
            >
              {safeText(
                title,
                ""
              )}
            </Typography>
          </Box>

          <Chip
            size="small"
            label={
              balanced
                ? "Balanced"
                : "Variance"
            }
            color={
              balanced
                ? "success"
                : "error"
            }
            icon={
              balanced ? (
                <CheckCircleIcon />
              ) : (
                <WarningIcon />
              )
            }
          />
        </Box>
      </Box>

      <CardContent sx={{ p: 2.5 }}>
        <Box
          display="flex"
          justifyContent="space-between"
          mb={1.5}
          gap={2}
        >
          <Typography
            color="text.secondary"
            variant="body2"
          >
            {safeText(
              expectedLabel,
              ""
            )}
          </Typography>

          <Typography
            fontWeight={700}
            textAlign="right"
          >
            {safeText(
              expected,
              "0"
            )}
            {safeText(unit, "")}
          </Typography>
        </Box>

        <Box
          display="flex"
          justifyContent="space-between"
          mb={2}
          gap={2}
        >
          <Typography
            color="text.secondary"
            variant="body2"
          >
            {safeText(
              actualLabel,
              ""
            )}
          </Typography>

          <Typography
            fontWeight={700}
            textAlign="right"
          >
            {safeText(
              actual,
              "0"
            )}
            {safeText(unit, "")}
          </Typography>
        </Box>

        <Divider sx={{ mb: 1.5 }} />

        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          gap={2}
        >
          <Typography
            variant="body2"
            fontWeight={600}
          >
            Variance
          </Typography>

          <Typography
            variant="h6"
            fontWeight={800}
            color={
              balanced
                ? "success.main"
                : "error.main"
            }
          >
            {numericVariance > 0
              ? "+"
              : ""}
            {formatNumber(
              numericVariance
            )}
            {safeText(unit, "")}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

/* =========================================================
   PIE CHART
========================================================= */

const PieChartCard = ({
  title,
  data,
}) => {
  const entries = Object.entries(
    data || {}
  )
    .map(([key, value]) => [
      safeText(key, "Unknown"),
      safeNumber(value),
    ])
    .filter(
      ([, value]) =>
        value > 0
    );

  const labels = entries.map(
    ([key]) => key
  );

  const series = entries.map(
    ([, value]) => value
  );

  const options = {
    chart: {
      type: "donut",
      fontFamily: "inherit",
    },

    labels,

    colors: [
      "#2563EB",
      "#10B981",
      "#F59E0B",
      "#EF4444",
      "#8B5CF6",
      "#EC4899",
    ],

    legend: {
      position: "bottom",
      fontSize: "12px",
    },

    stroke: {
      width: 3,
      colors: ["#fff"],
    },

    plotOptions: {
      pie: {
        donut: {
          size: "68%",

          labels: {
            show: true,

            total: {
              show: true,
              label: "Total",

              formatter: () =>
                formatCurrency(
                  series.reduce(
                    (a, b) =>
                      a + b,
                    0
                  )
                ),
            },
          },
        },
      },
    },

    dataLabels: {
      enabled: false,
    },

    tooltip: {
      y: {
        formatter: (value) =>
          formatCurrency(value),
      },
    },

    responsive: [
      {
        breakpoint: 600,
        options: {
          legend: {
            position: "bottom",
          },
        },
      },
    ],
  };

  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        borderRadius: 3,
        border:
          "1px solid #E2E8F0",
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <SectionHeader
          icon={
            <TrendingUpIcon
              sx={{
                fontSize: 20,
              }}
            />
          }
          title={title}
          subtitle="Today's distribution"
        />

        {series.length > 0 ? (
          <ReactApexChart
            options={options}
            series={series}
            type="donut"
            height={320}
          />
        ) : (
          <Box
            height={300}
            display="flex"
            alignItems="center"
            justifyContent="center"
            flexDirection="column"
          >
            <Avatar
              sx={{
                width: 60,
                height: 60,
                bgcolor:
                  "action.hover",
                mb: 1.5,
              }}
            >
              <TrendingUpIcon />
            </Avatar>

            <Typography
              color="text.secondary"
              variant="body2"
            >
              No sales data available
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

/* =========================================================
   BAR CHART
========================================================= */

const BarChartCard = ({
  title,
  data,
}) => {
  const entries = Object.entries(
    data || {}
  ).map(([key, value]) => [
    safeText(key, "Unknown"),
    safeNumber(value),
  ]);

  const categories = entries.map(
    ([key]) => key
  );

  const values = entries.map(
    ([, value]) => value
  );

  const options = {
    chart: {
      type: "bar",
      toolbar: {
        show: false,
      },
      fontFamily: "inherit",
    },

    plotOptions: {
      bar: {
        borderRadius: 8,
        columnWidth: "48%",
        distributed: true,
        dataLabels: {
          position: "top",
        },
      },
    },

    dataLabels: {
      enabled: true,

      formatter: (value) =>
        formatCurrency(value),

      offsetY: -20,

      style: {
        fontSize: "11px",
        fontWeight: 600,
        colors: ["#475569"],
      },
    },

    xaxis: {
      categories,

      labels: {
        style: {
          fontSize: "12px",
        },
      },
    },

    yaxis: {
      labels: {
        formatter: (value) =>
          formatCurrency(value),
      },
    },

    grid: {
      borderColor: "#E2E8F0",
      strokeDashArray: 4,
    },

    colors: [
      "#2563EB",
      "#10B981",
      "#F59E0B",
      "#8B5CF6",
    ],

    tooltip: {
      y: {
        formatter: (value) =>
          formatCurrency(value),
      },
    },
  };

  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        borderRadius: 3,
        border:
          "1px solid #E2E8F0",
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <SectionHeader
          icon={
            <PaymentsIcon
              sx={{
                fontSize: 20,
              }}
            />
          }
          title={title}
          subtitle="Today's payment collection"
        />

        {values.some(
          (value) => value > 0
        ) ? (
          <ReactApexChart
            options={options}
            series={[
              {
                name: "Amount",
                data: values,
              },
            ]}
            type="bar"
            height={320}
          />
        ) : (
          <Box
            height={300}
            display="flex"
            alignItems="center"
            justifyContent="center"
            flexDirection="column"
          >
            <Avatar
              sx={{
                width: 60,
                height: 60,
                bgcolor:
                  "action.hover",
                mb: 1.5,
              }}
            >
              <PaymentsIcon />
            </Avatar>

            <Typography
              color="text.secondary"
              variant="body2"
            >
              No payment data available
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

/* =========================================================
   MAIN DASHBOARD
========================================================= */

const EnhancedDashboard = () => {
  const {
    user,
    selectedBranch,
    branches,
  } = useAuth();

  const [kpis, setKpis] =
    useState({
      reportDate: null,

      todayTotalSales: 0,
      todayFuelSales: 0,
      todayProductSales: 0,

      todayCashSales: 0,
      todayCardSales: 0,
      todayUpiSales: 0,
      todayCreditSales: 0,

      totalFuelDispensed: 0,

      transactionCount: 0,

      activeTanks: 0,
      lowStockTanks: 0,

      totalCreditCustomers: 0,
      totalOutstanding: 0,

      pendingPayments: 0,

      activeStaff: 0,
      onDutyStaff: 0,

      todayExpenses: 0,
      pendingExpenseApprovals: 0,

      cashInHand: 0,

      registerStatus:
        "CLOSED",

      currentShift: null,

      reconciliation: null,

      tankReconciliation: null,

      salesBreakdown: {},

      paymentMethodDistribution:
        {},

      expenseCategories: {},
    });

  const [
    lowStockProducts,
    setLowStockProducts,
  ] = useState([]);

  const [tanks, setTanks] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState(null);

  const [
    refreshing,
    setRefreshing,
  ] = useState(false);

  const [
    currentTime,
    setCurrentTime,
  ] = useState(new Date());

  /* =========================================================
     ROLE
  ========================================================= */

  const normalizedRole =
    safeText(
      user?.role,
      ""
    ).toUpperCase();

  const isAdminOrManager =
    normalizedRole ===
      "ADMIN" ||
    normalizedRole ===
      "MANAGER" ||
    normalizedRole ===
      "TENANT_OWNER";

  /* =========================================================
     TENANT / BRANCH
  ========================================================= */

  const tenantId =
    user?.tenantId;

  const branchId =
    selectedBranch?.id ??
    user?.branchId;

  const getBranchName =
    useCallback(() => {
      if (
        selectedBranch?.branchName
      ) {
        return safeText(
          selectedBranch.branchName,
          "N/A"
        );
      }

      const matchedBranch =
        branches?.find(
          (branch) =>
            String(branch?.id) ===
            String(
              user?.branchId
            )
        );

      return safeText(
        matchedBranch?.branchName ??
          matchedBranch?.name ??
          user?.branchName ??
          user?.branchId,
        "N/A"
      );
    }, [
      selectedBranch,
      branches,
      user,
    ]);

  /* =========================================================
     CLOCK
  ========================================================= */

  useEffect(() => {
    const timer =
      setInterval(() => {
        setCurrentTime(
          new Date()
        );
      }, 1000);

    return () =>
      clearInterval(timer);
  }, []);

  /* =========================================================
     LOW STOCK PRODUCTS
  ========================================================= */

  const fetchLowStockProducts =
    useCallback(async () => {
      if (
        !tenantId ||
        !branchId
      ) {
        setLowStockProducts(
          []
        );
        return;
      }

      try {
        const token =
          localStorage.getItem(
            "token"
          );

        const response =
          await fetch(
            `${PMS_BL_URL}/api/stock-management/summary/${tenantId}/${branchId}`,
            {
              method: "GET",
              headers: {
                Authorization:
                  `Bearer ${token}`,
                "Content-Type":
                  "application/json",
              },
            }
          );

        if (!response.ok) {
          throw new Error(
            `Failed to fetch stock summary (${response.status})`
          );
        }

        const stockData =
          await response.json();

        const stockArray =
          Array.isArray(
            stockData
          )
            ? stockData
            : [];

        const lowStock =
          stockArray
            .filter((item) => {
              const stock =
                safeNumber(
                  item?.balance ??
                    item?.currentStock ??
                    item?.stock ??
                    item?.quantity
                );

              const reorder =
                safeNumber(
                  item?.reorderLevel ??
                    item?.minimumStock ??
                    item?.minStock
                );

              return (
                reorder > 0 &&
                stock <= reorder
              );
            })
            .map((item) => ({
              productId:
                item?.productId ??
                item?.id ??
                Math.random(),

              productName:
                safeText(
                  item?.productName ??
                    item?.name ??
                    item?.product,
                  "Unknown Product"
                ),

              productCode:
                safeText(
                  item?.productCode ??
                    item?.code,
                  ""
                ),

              currentStock:
                safeNumber(
                  item?.balance ??
                    item?.currentStock ??
                    item?.stock ??
                    item?.quantity
                ),

              reorderLevel:
                safeNumber(
                  item?.reorderLevel ??
                    item?.minimumStock ??
                    item?.minStock
                ),
            }));

        setLowStockProducts(
          lowStock
        );
      } catch (err) {
        console.error(
          "Stock error:",
          err
        );

        setLowStockProducts(
          []
        );
      }
    }, [
      tenantId,
      branchId,
    ]);

  /* =========================================================
     TANKS
  ========================================================= */

  const fetchTanks =
    useCallback(async () => {
      if (
        !tenantId ||
        !branchId
      ) {
        setTanks([]);
        return;
      }

      try {
        const token =
          localStorage.getItem(
            "token"
          );

        /**
         * IMPORTANT:
         * Correct endpoint:
         *
         * /api/tank/tenant/{tenantId}/branch/{branchId}
         */
        const url =
          `${PMS_BL_URL}/api/tank/tenant/${tenantId}/branch/${branchId}`;

        console.log(
          "Fetching tanks:",
          url
        );

        const response =
          await fetch(url, {
            method: "GET",
            headers: {
              Authorization:
                `Bearer ${token}`,
              "Content-Type":
                "application/json",
            },
          });

        if (!response.ok) {
          throw new Error(
            `Failed to fetch tanks (${response.status})`
          );
        }

        const data =
          await response.json();

        const tankData =
          Array.isArray(data)
            ? data
            : [];

        setTanks(tankData);

        const activeTanks =
          tankData.filter(
            (tank) =>
              getActiveStatus(
                tank
              )
          ).length;

        const lowStockTanks =
          tankData.filter(
            (tank) => {
              const current =
                safeNumber(
                  tank?.currentLevel ??
                    tank?.currentStock ??
                    tank?.stock ??
                    tank?.currentQuantity ??
                    tank?.currentVolume
                );

              const minimum =
                safeNumber(
                  tank?.minimumLevel ??
                    tank?.minLevel ??
                    tank?.minimumStock ??
                    tank?.reorderLevel
                );

              const capacity =
                safeNumber(
                  tank?.capacity ??
                    tank?.tankCapacity ??
                    tank?.capacityLitres
                );

              if (
                minimum > 0
              ) {
                return (
                  current <=
                  minimum
                );
              }

              if (
                capacity > 0
              ) {
                return (
                  current <=
                  capacity * 0.1
                );
              }

              return false;
            }
          ).length;

        setKpis((prev) => ({
          ...prev,
          activeTanks,
          lowStockTanks,
        }));
      } catch (err) {
        console.error(
          "Tank error:",
          err
        );

        setTanks([]);

        setKpis((prev) => ({
          ...prev,
          activeTanks: 0,
          lowStockTanks: 0,
        }));
      }
    }, [
      tenantId,
      branchId,
    ]);

  /* =========================================================
     DASHBOARD KPI API
  ========================================================= */

  const fetchDashboardKPIs =
    useCallback(
      async (
        isRefresh = false
      ) => {
        if (!user) {
          return;
        }

        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError(null);

        try {
          const token =
            localStorage.getItem(
              "token"
            );

          const role =
            safeText(
              user?.role,
              "ATTENDANT"
            );

          if (!tenantId) {
            throw new Error(
              "Tenant information is not available."
            );
          }

          if (!branchId) {
            throw new Error(
              "Please select a branch."
            );
          }

          const params =
            new URLSearchParams({
              tenantId: String(
                tenantId
              ),
              branchId: String(
                branchId
              ),
              date: getToday(),
              role,
            });

          const url =
            `${PMS_BL_URL}/api/reports/dashboard-kpis?${params.toString()}`;

          console.log(
            "Dashboard KPI URL:",
            url
          );

          const response =
            await fetch(url, {
              method: "GET",
              headers: {
                Authorization:
                  `Bearer ${token}`,
                "Content-Type":
                  "application/json",
              },
            });

          if (!response.ok) {
            const errorText =
              await response.text();

            throw new Error(
              errorText ||
                `Dashboard request failed (${response.status})`
            );
          }

          const data =
            await response.json();

          console.log(
            "Dashboard KPI Response:",
            data
          );

          if (
            !data ||
            typeof data !==
              "object"
          ) {
            throw new Error(
              "Dashboard API returned an invalid response."
            );
          }

          setKpis((prev) => ({
            ...prev,
            ...data,

            /**
             * Keep nested chart objects safe.
             */
            salesBreakdown:
              data.salesBreakdown &&
              typeof data.salesBreakdown ===
                "object"
                ? data.salesBreakdown
                : prev.salesBreakdown,

            paymentMethodDistribution:
              data.paymentMethodDistribution &&
              typeof data.paymentMethodDistribution ===
                "object"
                ? data.paymentMethodDistribution
                : prev.paymentMethodDistribution,

            expenseCategories:
              data.expenseCategories &&
              typeof data.expenseCategories ===
                "object"
                ? data.expenseCategories
                : prev.expenseCategories,
          }));
        } catch (err) {
          console.error(
            "Dashboard error:",
            err
          );

          setError(
            safeText(
              err?.message,
              "Failed to load dashboard"
            )
          );
        } finally {
          setLoading(false);
          setRefreshing(false);
        }
      },
      [
        user,
        tenantId,
        branchId,
      ]
    );

  /* =========================================================
     LOAD
  ========================================================= */

  useEffect(() => {
    if (!user) {
      return;
    }

    fetchDashboardKPIs();
    fetchLowStockProducts();
    fetchTanks();
  }, [
    user,
    branchId,
    fetchDashboardKPIs,
    fetchLowStockProducts,
    fetchTanks,
  ]);

  /* =========================================================
     REFRESH
  ========================================================= */

  const handleRefresh =
    async () => {
      await Promise.all([
        fetchDashboardKPIs(true),
        fetchLowStockProducts(),
        fetchTanks(),
      ]);
    };

  /* =========================================================
     RECONCILIATION
  ========================================================= */

  const reconciliation =
    kpis?.reconciliation &&
    typeof kpis.reconciliation ===
      "object"
      ? kpis.reconciliation
      : {};

  const expectedCash =
    safeNumber(
      reconciliation.expectedCash ??
        kpis.expectedCash
    );

  const actualCash =
    safeNumber(
      reconciliation.actualCash ??
        kpis.actualCash ??
        kpis.cashInHand
    );

  const cashVariance =
    safeNumber(
      reconciliation.cashVariance ??
        reconciliation.variance ??
        kpis.cashVariance ??
        actualCash -
          expectedCash
    );

  const tankReconciliation =
    kpis?.tankReconciliation &&
    typeof kpis.tankReconciliation ===
      "object"
      ? kpis.tankReconciliation
      : {};

  const bookClosingStock =
    safeNumber(
      tankReconciliation.bookClosingStock ??
        tankReconciliation.bookClosing ??
        kpis.bookClosingStock
    );

  const physicalClosingStock =
    safeNumber(
      tankReconciliation.physicalClosingStock ??
        tankReconciliation.physicalClosing ??
        kpis.physicalClosingStock
    );

  const tankVariance =
    safeNumber(
      tankReconciliation.variance ??
        kpis.tankVariance ??
        physicalClosingStock -
          bookClosingStock
    );

  /* =========================================================
     SHIFT
  ========================================================= */

  const shift =
    kpis?.currentShift &&
    typeof kpis.currentShift ===
      "object"
      ? kpis.currentShift
      : kpis?.shift &&
        typeof kpis.shift ===
          "object"
      ? kpis.shift
      : null;

  const shiftStatus =
    safeText(
      shift?.status ??
        kpis.registerStatus,
      "CLOSED"
    ).toUpperCase();

  const shiftName =
    safeText(
      shift?.shiftName ??
        shift?.name ??
        shift?.shiftNumber,
      "No Active Shift"
    );

  const attendantName =
    safeText(
      shift?.attendantName ??
        shift?.userName ??
        shift?.attendant?.username ??
        shift?.attendant?.name ??
        shift?.user?.username ??
        shift?.user?.name,
      "No attendant assigned"
    );

  const shiftStart =
    safeText(
      shift?.startTime ??
        shift?.openedAt ??
        shift?.shiftStart,
      "N/A"
    );

  const shiftEnd =
    safeText(
      shift?.endTime ??
        shift?.closedAt ??
        shift?.shiftEnd,
      "N/A"
    );

  /* =========================================================
     DISPLAY VALUES
  ========================================================= */

  const registerStatus =
    safeText(
      kpis?.registerStatus,
      "CLOSED"
    ).toUpperCase();

  const activeTanks =
    safeNumber(
      kpis?.activeTanks
    );

  const lowStockTanks =
    safeNumber(
      kpis?.lowStockTanks
    );

  const activeStaff =
    safeNumber(
      kpis?.activeStaff
    );

  const onDutyStaff =
    safeNumber(
      kpis?.onDutyStaff
    );

  const totalCreditCustomers =
    safeNumber(
      kpis?.totalCreditCustomers
    );

  const pendingExpenseApprovals =
    safeNumber(
      kpis?.pendingExpenseApprovals
    );

  const pendingPayments =
    safeNumber(
      kpis?.pendingPayments
    );

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background:
          "linear-gradient(180deg,#F8FAFC 0%,#EEF2F7 100%)",
        p: {
          xs: 1.5,
          md: 2.5,
        },
      }}
    >
      {/* =====================================================
          HEADER
      ===================================================== */}

      <Card
        elevation={0}
        sx={{
          mb: 3,
          borderRadius: 4,
          overflow: "hidden",
          background:
            "linear-gradient(135deg,#0F172A 0%,#1E3A8A 55%,#2563EB 100%)",
          color: "#fff",
          position: "relative",

          "&::after": {
            content: '""',
            position: "absolute",
            width: 320,
            height: 320,
            borderRadius: "50%",
            background:
              "rgba(255,255,255,.06)",
            right: -120,
            top: -150,
          },
        }}
      >
        <CardContent
          sx={{
            p: {
              xs: 2.5,
              md: 3,
            },
            "&:last-child": {
              pb: {
                xs: 2.5,
                md: 3,
              },
            },
            position: "relative",
            zIndex: 1,
          }}
        >
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            gap={2}
            flexWrap="wrap"
          >
            <Box>
              <Typography
                variant="h4"
                fontWeight={800}
                sx={{
                  letterSpacing:
                    -0.8,
                }}
              >
                Dashboard
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  mt: 0.5,
                  opacity: 0.8,
                }}
              >
                {currentTime.toLocaleDateString(
                  "en-US",
                  {
                    weekday:
                      "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  }
                )}

                {" • "}

                {currentTime.toLocaleTimeString(
                  "en-US",
                  {
                    hour: "2-digit",
                    minute:
                      "2-digit",
                  }
                )}
              </Typography>
            </Box>

            <Button
              variant="contained"
              startIcon={
                refreshing ? (
                  <CircularProgress
                    size={18}
                    color="inherit"
                  />
                ) : (
                  <RefreshIcon />
                )
              }
              onClick={
                handleRefresh
              }
              disabled={
                refreshing ||
                loading
              }
              sx={{
                borderRadius: 2.5,
                textTransform:
                  "none",
                px: 2.5,
                bgcolor:
                  "rgba(255,255,255,.16)",
                backdropFilter:
                  "blur(10px)",
                border:
                  "1px solid rgba(255,255,255,.2)",

                "&:hover": {
                  bgcolor:
                    "rgba(255,255,255,.25)",
                },
              }}
            >
              Refresh
            </Button>
          </Box>

          {/* USER INFO */}

          <Box
            sx={{
              mt: 2.5,
              p: 1.5,
              borderRadius: 2.5,
              background:
                "rgba(255,255,255,.10)",
              border:
                "1px solid rgba(255,255,255,.12)",
              backdropFilter:
                "blur(10px)",
            }}
          >
            <Box
              display="flex"
              alignItems="center"
              gap={1.5}
            >
              <Avatar
                sx={{
                  width: 42,
                  height: 42,
                  bgcolor:
                    "rgba(255,255,255,.18)",
                }}
              >
                <PersonIcon />
              </Avatar>

              <Box>
                <Typography
                  variant="body1"
                  fontWeight={700}
                >
                  Welcome back,{" "}
                  {safeText(
                    user?.username ??
                      user?.name ??
                      user?.fullName,
                    "User"
                  )}
                </Typography>

                <Stack
                  direction="row"
                  spacing={1}
                  mt={0.5}
                  flexWrap="wrap"
                  useFlexGap
                >
                  <Chip
                    icon={
                      <BusinessIcon />
                    }
                    label={`Branch: ${getBranchName()}`}
                    size="small"
                    sx={{
                      color: "#fff",
                      bgcolor:
                        "rgba(255,255,255,.12)",
                      "& .MuiChip-icon":
                        {
                          color: "#fff",
                        },
                    }}
                  />

                  <Chip
                    label={`Role: ${safeText(
                      user?.role,
                      "N/A"
                    )}`}
                    size="small"
                    sx={{
                      color: "#fff",
                      bgcolor:
                        "rgba(255,255,255,.12)",
                    }}
                  />
                </Stack>
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* =====================================================
          ERROR
      ===================================================== */}

      {error && (
        <Alert
          severity="error"
          sx={{
            mb: 3,
            borderRadius: 2,
          }}
        >
          {safeText(
            error,
            "Dashboard error"
          )}
        </Alert>
      )}

      {/* =====================================================
          LOADING
      ===================================================== */}

      {loading ? (
        <Box
          minHeight="50vh"
          display="flex"
          justifyContent="center"
          alignItems="center"
        >
          <Box textAlign="center">
            <CircularProgress
              size={55}
            />

            <Typography
              mt={2}
              color="text.secondary"
            >
              Loading dashboard...
            </Typography>
          </Box>
        </Box>
      ) : (
        <Fade in={!loading}>
          <Box>

            {/* =================================================
                KPI ROW
            ================================================= */}

            <Grid
              container
              spacing={2.5}
            >
              <Grid
                item
                xs={12}
                sm={6}
                lg={3}
              >
                <ModernKPICard
                  title="Today's Sales"
                  value={formatCurrency(
                    kpis.todayTotalSales
                  )}
                  subtitle="Total revenue generated"
                  icon={
                    <CurrencyRupeeIcon />
                  }
                  gradient="blue"
                  trend={
                    kpis.salesTrend
                  }
                />
              </Grid>

              <Grid
                item
                xs={12}
                sm={6}
                lg={3}
              >
                <ModernKPICard
                  title="Fuel Sales"
                  value={formatCurrency(
                    kpis.todayFuelSales
                  )}
                  subtitle={`${formatNumber(
                    kpis.totalFuelDispensed
                  )} L dispensed today`}
                  icon={
                    <LocalGasStationIcon />
                  }
                  gradient="green"
                />
              </Grid>

              <Grid
                item
                xs={12}
                sm={6}
                lg={3}
              >
                <ModernKPICard
                  title="Product Sales"
                  value={formatCurrency(
                    kpis.todayProductSales
                  )}
                  subtitle="Lubricants & other products"
                  icon={
                    <InventoryIcon />
                  }
                  gradient="purple"
                />
              </Grid>

              <Grid
                item
                xs={12}
                sm={6}
                lg={3}
              >
                <ModernKPICard
                  title="Transactions"
                  value={formatNumber(
                    kpis.transactionCount,
                    0
                  )}
                  subtitle="Sales transactions today"
                  icon={
                    <ReceiptLongIcon />
                  }
                  gradient="orange"
                />
              </Grid>
            </Grid>

            {/* =================================================
                QUICK OPERATIONS
            ================================================= */}

            <Grid
              container
              spacing={2.5}
              sx={{ mt: 0 }}
            >
              <Grid
                item
                xs={12}
                md={4}
              >
                <MiniMetric
                  title="Active Tanks"
                  value={
                    activeTanks
                  }
                  icon={
                    <LocalGasStationIcon />
                  }
                  color="success"
                />
              </Grid>

              <Grid
                item
                xs={12}
                md={4}
              >
                <MiniMetric
                  title="Low Stock Tanks"
                  value={
                    lowStockTanks
                  }
                  icon={
                    <WarningIcon />
                  }
                  color="error"
                />
              </Grid>

              <Grid
                item
                xs={12}
                md={4}
              >
                <MiniMetric
                  title="Staff On Duty"
                  value={`${onDutyStaff} / ${activeStaff}`}
                  icon={
                    <PeopleIcon />
                  }
                  color="info"
                />
              </Grid>
            </Grid>

            {/* =================================================
                MAIN OPERATIONS
            ================================================= */}

            <Grid
              container
              spacing={2.5}
              sx={{ mt: 0 }}
            >
              {/* TANK STATUS */}

              <Grid
                item
                xs={12}
                lg={7}
              >
                <Card
                  elevation={0}
                  sx={{
                    height: "100%",
                    borderRadius: 3,
                    border:
                      "1px solid #E2E8F0",
                  }}
                >
                  <CardContent
                    sx={{ p: 2.5 }}
                  >
                    <SectionHeader
                      icon={
                        <LocalGasStationIcon />
                      }
                      title="Fuel Tank Status"
                      subtitle={`${activeTanks} active tanks • ${lowStockTanks} require attention`}
                      action={
                        <Chip
                          label={
                            lowStockTanks >
                            0
                              ? "Attention Required"
                              : "All Good"
                          }
                          size="small"
                          color={
                            lowStockTanks >
                            0
                              ? "warning"
                              : "success"
                          }
                        />
                      }
                    />

                    {tanks.length >
                    0 ? (
                      <Grid
                        container
                        spacing={1.5}
                      >
                        {tanks.map(
                          (
                            tank,
                            index
                          ) => (
                            <Grid
                              item
                              xs={12}
                              md={6}
                              key={
                                tank?.id ??
                                tank?.tankId ??
                                `tank-${index}`
                              }
                            >
                              <TankLevelCard
                                tank={
                                  tank
                                }
                              />
                            </Grid>
                          )
                        )}
                      </Grid>
                    ) : (
                      <Box
                        py={7}
                        textAlign="center"
                      >
                        <Avatar
                          sx={{
                            width: 64,
                            height: 64,
                            mx: "auto",
                            mb: 2,
                            bgcolor:
                              "action.hover",
                          }}
                        >
                          <LocalGasStationIcon />
                        </Avatar>

                        <Typography
                          color="text.secondary"
                        >
                          No tank data
                          available
                        </Typography>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>

              {/* SHIFT */}

              <Grid
                item
                xs={12}
                lg={5}
              >
                <Card
                  elevation={0}
                  sx={{
                    height: "100%",
                    borderRadius: 3,
                    border:
                      "1px solid #E2E8F0",
                  }}
                >
                  <CardContent
                    sx={{ p: 2.5 }}
                  >
                    <SectionHeader
                      icon={
                        <AccessTimeIcon />
                      }
                      title="Shift & Register"
                      subtitle="Current operational status"
                      action={
                        <Chip
                          icon={
                            shiftStatus ===
                            "OPEN" ? (
                              <CheckCircleIcon />
                            ) : (
                              <ErrorIcon />
                            )
                          }
                          label={
                            shiftStatus
                          }
                          size="small"
                          color={
                            shiftStatus ===
                            "OPEN"
                              ? "success"
                              : "default"
                          }
                        />
                      }
                    />

                    <Paper
                      elevation={0}
                      sx={{
                        p: 2,
                        borderRadius: 2.5,
                        background:
                          shiftStatus ===
                          "OPEN"
                            ? "linear-gradient(135deg,#ECFDF5,#F0FDFA)"
                            : "linear-gradient(135deg,#F8FAFC,#F1F5F9)",
                        border:
                          "1px solid #E2E8F0",
                      }}
                    >
                      <Box
                        display="flex"
                        alignItems="center"
                        gap={1.5}
                        mb={2.5}
                      >
                        <Avatar
                          sx={{
                            width: 48,
                            height: 48,
                            bgcolor:
                              shiftStatus ===
                              "OPEN"
                                ? "success.main"
                                : "grey.400",
                          }}
                        >
                          <SpeedIcon />
                        </Avatar>

                        <Box>
                          <Typography
                            variant="h6"
                            fontWeight={800}
                          >
                            {shiftName}
                          </Typography>

                          <Typography
                            variant="body2"
                            color="text.secondary"
                          >
                            {attendantName}
                          </Typography>
                        </Box>
                      </Box>

                      <Divider
                        sx={{
                          mb: 2,
                        }}
                      />

                      <Box
                        display="flex"
                        justifyContent="space-between"
                        mb={1.5}
                        gap={2}
                      >
                        <Typography
                          variant="body2"
                          color="text.secondary"
                        >
                          Shift Start
                        </Typography>

                        <Typography
                          fontWeight={600}
                        >
                          {shiftStart}
                        </Typography>
                      </Box>

                      <Box
                        display="flex"
                        justifyContent="space-between"
                        gap={2}
                      >
                        <Typography
                          variant="body2"
                          color="text.secondary"
                        >
                          Shift End
                        </Typography>

                        <Typography
                          fontWeight={600}
                        >
                          {shiftEnd}
                        </Typography>
                      </Box>
                    </Paper>

                    <Grid
                      container
                      spacing={1.5}
                      sx={{ mt: 1 }}
                    >
                      <Grid
                        item
                        xs={6}
                      >
                        <Paper
                          elevation={0}
                          sx={{
                            p: 1.8,
                            borderRadius: 2,
                            bgcolor:
                              "rgba(37,99,235,.05)",
                          }}
                        >
                          <Typography
                            variant="caption"
                            color="text.secondary"
                          >
                            Register
                          </Typography>

                          <Typography
                            fontWeight={800}
                            color={
                              registerStatus ===
                              "OPEN"
                                ? "success.main"
                                : "text.primary"
                            }
                          >
                            {registerStatus}
                          </Typography>
                        </Paper>
                      </Grid>

                      <Grid
                        item
                        xs={6}
                      >
                        <Paper
                          elevation={0}
                          sx={{
                            p: 1.8,
                            borderRadius: 2,
                            bgcolor:
                              "rgba(16,185,129,.05)",
                          }}
                        >
                          <Typography
                            variant="caption"
                            color="text.secondary"
                          >
                            Cash In Hand
                          </Typography>

                          <Typography
                            fontWeight={800}
                            color="success.main"
                          >
                            {formatCurrency(
                              kpis.cashInHand
                            )}
                          </Typography>
                        </Paper>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* =================================================
                RECONCILIATION
            ================================================= */}

            {isAdminOrManager && (
              <Grid
                container
                spacing={2.5}
                sx={{ mt: 0 }}
              >
                <Grid
                  item
                  xs={12}
                >
                  <Typography
                    variant="h6"
                    fontWeight={800}
                    sx={{ mb: -0.5 }}
                  >
                    Reconciliation Overview
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2 }}
                  >
                    Monitor cash and fuel
                    stock differences
                  </Typography>
                </Grid>

                <Grid
                  item
                  xs={12}
                  md={6}
                >
                  <ReconciliationCard
                    title="Cash Reconciliation"
                    icon={
                      <AccountBalanceWalletIcon color="warning" />
                    }
                    expectedLabel="Expected Cash"
                    expected={formatCurrency(
                      expectedCash
                    )}
                    actualLabel="Actual Cash"
                    actual={formatCurrency(
                      actualCash
                    )}
                    variance={
                      cashVariance
                    }
                  />
                </Grid>

                <Grid
                  item
                  xs={12}
                  md={6}
                >
                  <ReconciliationCard
                    title="Tank Reconciliation"
                    icon={
                      <WaterDropIcon color="primary" />
                    }
                    expectedLabel="Book Closing Stock"
                    expected={formatNumber(
                      bookClosingStock
                    )}
                    actualLabel="Physical Closing Stock"
                    actual={formatNumber(
                      physicalClosingStock
                    )}
                    variance={
                      tankVariance
                    }
                    unit=" L"
                  />
                </Grid>
              </Grid>
            )}

            {/* =================================================
                PAYMENT + CREDIT
            ================================================= */}

            {isAdminOrManager && (
              <Grid
                container
                spacing={2.5}
                sx={{ mt: 0 }}
              >
                <Grid
                  item
                  xs={12}
                  md={8}
                >
                  <Card
                    elevation={0}
                    sx={{
                      height: "100%",
                      borderRadius: 3,
                      border:
                        "1px solid #E2E8F0",
                    }}
                  >
                    <CardContent
                      sx={{ p: 2.5 }}
                    >
                      <SectionHeader
                        icon={
                          <PaymentsIcon />
                        }
                        title="Today's Collection"
                        subtitle="Payment method summary"
                      />

                      <Grid
                        container
                        spacing={1.5}
                      >
                        <Grid
                          item
                          xs={6}
                          sm={3}
                        >
                          <MiniMetric
                            title="Cash"
                            value={formatCurrency(
                              kpis.todayCashSales
                            )}
                            icon={
                              <CurrencyRupeeIcon />
                            }
                            color="success"
                          />
                        </Grid>

                        <Grid
                          item
                          xs={6}
                          sm={3}
                        >
                          <MiniMetric
                            title="UPI"
                            value={formatCurrency(
                              kpis.todayUpiSales
                            )}
                            icon={
                              <PaymentsIcon />
                            }
                            color="info"
                          />
                        </Grid>

                        <Grid
                          item
                          xs={6}
                          sm={3}
                        >
                          <MiniMetric
                            title="Card"
                            value={formatCurrency(
                              kpis.todayCardSales
                            )}
                            icon={
                              <CreditCardIcon />
                            }
                            color="primary"
                          />
                        </Grid>

                        <Grid
                          item
                          xs={6}
                          sm={3}
                        >
                          <MiniMetric
                            title="Credit"
                            value={formatCurrency(
                              kpis.todayCreditSales
                            )}
                            icon={
                              <AccountBalanceWalletIcon />
                            }
                            color="warning"
                          />
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid
                  item
                  xs={12}
                  md={4}
                >
                  <Card
                    elevation={0}
                    sx={{
                      height: "100%",
                      borderRadius: 3,
                      border:
                        "1px solid #E2E8F0",
                    }}
                  >
                    <CardContent
                      sx={{ p: 2.5 }}
                    >
                      <SectionHeader
                        icon={
                          <PeopleIcon />
                        }
                        title="Credit Customers"
                        subtitle="Outstanding balance"
                      />

                      <Box
                        textAlign="center"
                        py={1}
                      >
                        <Typography
                          variant="h3"
                          fontWeight={800}
                          color="primary.main"
                        >
                          {totalCreditCustomers}
                        </Typography>

                        <Typography
                          color="text.secondary"
                        >
                          Active Credit
                          Customers
                        </Typography>

                        <Paper
                          elevation={0}
                          sx={{
                            mt: 2,
                            p: 1.5,
                            borderRadius: 2,
                            bgcolor:
                              "rgba(245,158,11,.08)",
                          }}
                        >
                          <Typography
                            variant="caption"
                            color="text.secondary"
                          >
                            Total Outstanding
                          </Typography>

                          <Typography
                            variant="h6"
                            fontWeight={800}
                            color="warning.main"
                          >
                            {formatCurrency(
                              kpis.totalOutstanding
                            )}
                          </Typography>
                        </Paper>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            )}

            {/* =================================================
                LOW STOCK + STAFF + APPROVALS
            ================================================= */}

            <Grid
              container
              spacing={2.5}
              sx={{ mt: 0 }}
            >
              {/* LOW STOCK */}

              <Grid
                item
                xs={12}
                lg={
                  isAdminOrManager
                    ? 6
                    : 12
                }
              >
                <Card
                  elevation={0}
                  sx={{
                    height: "100%",
                    borderRadius: 3,
                    border:
                      "1px solid #E2E8F0",
                  }}
                >
                  <CardContent
                    sx={{ p: 2.5 }}
                  >
                    <SectionHeader
                      icon={
                        <InventoryIcon />
                      }
                      title="Inventory Alerts"
                      subtitle="Products requiring attention"
                      action={
                        <Chip
                          label={`${lowStockProducts.length} alerts`}
                          size="small"
                          color={
                            lowStockProducts.length >
                            0
                              ? "error"
                              : "success"
                          }
                        />
                      }
                    />

                    {lowStockProducts.length >
                    0 ? (
                      <List
                        disablePadding
                        sx={{
                          maxHeight: 280,
                          overflow:
                            "auto",
                        }}
                      >
                        {lowStockProducts
                          .slice(
                            0,
                            6
                          )
                          .map(
                            (
                              product,
                              index
                            ) => (
                              <ListItem
                                key={
                                  product?.productId ??
                                  `product-${index}`
                                }
                                disableGutters
                                sx={{
                                  mb: 1,
                                  p: 1.5,
                                  borderRadius: 2,
                                  bgcolor:
                                    "rgba(239,68,68,.045)",
                                  border:
                                    "1px solid rgba(239,68,68,.08)",
                                }}
                              >
                                <ListItemAvatar>
                                  <Avatar
                                    sx={{
                                      bgcolor:
                                        "error.main",
                                    }}
                                  >
                                    <WarningIcon />
                                  </Avatar>
                                </ListItemAvatar>

                                <ListItemText
                                  primary={
                                    <Typography
                                      fontWeight={
                                        700
                                      }
                                      variant="body2"
                                    >
                                      {safeText(
                                        product?.productName,
                                        "Unknown Product"
                                      )}
                                    </Typography>
                                  }
                                  secondary={
                                    <Box
                                      component="span"
                                      sx={{
                                        display:
                                          "block",
                                        mt: 0.4,
                                      }}
                                    >
                                      <Typography
                                        component="span"
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        Current:{" "}
                                        {formatNumber(
                                          product?.currentStock
                                        )}
                                      </Typography>

                                      {"  •  "}

                                      <Typography
                                        component="span"
                                        variant="caption"
                                        color="error.main"
                                        fontWeight={
                                          700
                                        }
                                      >
                                        Reorder:{" "}
                                        {formatNumber(
                                          product?.reorderLevel
                                        )}
                                      </Typography>
                                    </Box>
                                  }
                                />

                                <Chip
                                  size="small"
                                  label="LOW"
                                  color="error"
                                  sx={{
                                    fontWeight:
                                      800,
                                  }}
                                />
                              </ListItem>
                            )
                          )}
                      </List>
                    ) : (
                      <Box
                        textAlign="center"
                        py={5}
                      >
                        <Avatar
                          sx={{
                            width: 65,
                            height: 65,
                            mx: "auto",
                            mb: 1.5,
                            bgcolor:
                              "success.main",
                          }}
                        >
                          <CheckCircleIcon
                            sx={{
                              fontSize: 36,
                            }}
                          />
                        </Avatar>

                        <Typography
                          fontWeight={700}
                        >
                          Inventory is healthy
                        </Typography>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                        >
                          No products are
                          below reorder level
                        </Typography>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>

              {/* STAFF */}

              {isAdminOrManager && (
                <Grid
                  item
                  xs={12}
                  sm={6}
                  lg={3}
                >
                  <Card
                    elevation={0}
                    sx={{
                      height: "100%",
                      borderRadius: 3,
                      border:
                        "1px solid #E2E8F0",
                    }}
                  >
                    <CardContent
                      sx={{ p: 2.5 }}
                    >
                      <SectionHeader
                        icon={
                          <PeopleIcon />
                        }
                        title="Staff"
                        subtitle="Today's workforce"
                      />

                      <Box
                        textAlign="center"
                        py={1}
                      >
                        <Avatar
                          sx={{
                            width: 72,
                            height: 72,
                            mx: "auto",
                            bgcolor:
                              "rgba(37,99,235,.1)",
                            color:
                              "primary.main",
                          }}
                        >
                          <PeopleIcon
                            sx={{
                              fontSize: 38,
                            }}
                          />
                        </Avatar>

                        <Typography
                          variant="h3"
                          fontWeight={800}
                          mt={1.5}
                        >
                          {activeStaff}
                        </Typography>

                        <Typography
                          color="text.secondary"
                        >
                          Active Staff
                        </Typography>

                        <Chip
                          label={`${onDutyStaff} On Duty`}
                          color="success"
                          size="small"
                          sx={{
                            mt: 1.5,
                          }}
                        />
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              )}

              {/* APPROVALS */}

              {isAdminOrManager && (
                <Grid
                  item
                  xs={12}
                  sm={6}
                  lg={3}
                >
                  <Card
                    elevation={0}
                    sx={{
                      height: "100%",
                      borderRadius: 3,
                      border:
                        "1px solid #E2E8F0",
                    }}
                  >
                    <CardContent
                      sx={{ p: 2.5 }}
                    >
                      <SectionHeader
                        icon={
                          <WarningIcon />
                        }
                        title="Pending"
                        subtitle="Items requiring action"
                      />

                      <Stack
                        spacing={1.5}
                      >
                        <Paper
                          elevation={0}
                          sx={{
                            p: 1.7,
                            borderRadius: 2,
                            bgcolor:
                              "rgba(245,158,11,.08)",
                          }}
                        >
                          <Box
                            display="flex"
                            justifyContent="space-between"
                            alignItems="center"
                          >
                            <Typography
                              variant="body2"
                              color="text.secondary"
                            >
                              Expense
                              Approvals
                            </Typography>

                            <Typography
                              variant="h5"
                              fontWeight={800}
                              color="warning.main"
                            >
                              {
                                pendingExpenseApprovals
                              }
                            </Typography>
                          </Box>
                        </Paper>

                        <Paper
                          elevation={0}
                          sx={{
                            p: 1.7,
                            borderRadius: 2,
                            bgcolor:
                              "rgba(37,99,235,.06)",
                          }}
                        >
                          <Box
                            display="flex"
                            justifyContent="space-between"
                            alignItems="center"
                          >
                            <Typography
                              variant="body2"
                              color="text.secondary"
                            >
                              Pending
                              Payments
                            </Typography>

                            <Typography
                              variant="h5"
                              fontWeight={800}
                              color="primary.main"
                            >
                              {
                                pendingPayments
                              }
                            </Typography>
                          </Box>
                        </Paper>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              )}
            </Grid>

            {/* =================================================
                CHARTS
            ================================================= */}

            <Grid
              container
              spacing={2.5}
              sx={{ mt: 0 }}
            >
              <Grid
                item
                xs={12}
                lg={
                  isAdminOrManager
                    ? 4
                    : 12
                }
              >
                <PieChartCard
                  title="Sales Breakdown"
                  data={
                    kpis.salesBreakdown ||
                    {}
                  }
                />
              </Grid>

              {isAdminOrManager && (
                <Grid
                  item
                  xs={12}
                  lg={4}
                >
                  <BarChartCard
                    title="Payment Methods"
                    data={
                      kpis.paymentMethodDistribution ||
                      {}
                    }
                  />
                </Grid>
              )}

              {isAdminOrManager && (
                <Grid
                  item
                  xs={12}
                  lg={4}
                >
                  <PieChartCard
                    title="Expense Categories"
                    data={
                      kpis.expenseCategories ||
                      {}
                    }
                  />
                </Grid>
              )}
            </Grid>

            {/* =================================================
                FOOTER
            ================================================= */}

            <Box
              display="flex"
              justifyContent="center"
              mt={3}
              mb={1}
            >
              <Typography
                variant="caption"
                color="text.secondary"
              >
                PMS Dashboard • Last
                updated{" "}
                {currentTime.toLocaleTimeString(
                  "en-US",
                  {
                    hour: "2-digit",
                    minute:
                      "2-digit",
                  }
                )}
              </Typography>
            </Box>

          </Box>
        </Fade>
      )}
    </Box>
  );
};

export default EnhancedDashboard;

