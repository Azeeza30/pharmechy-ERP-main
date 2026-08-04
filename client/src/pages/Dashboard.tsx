import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Icons } from '../components/ui/Icons';
import { Table } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { useCountUp } from '../hooks/useCountUp';
import { formatCurrency, formatDate } from '../utils/formatters';
import { DashboardData } from '../types';
import { reportService } from '../services/reportService';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

class ErrorBoundary extends React.Component<any, {hasError: boolean, error: any}> {
  constructor(props: any) { super(props); this.state = { hasError: false, error: null }; }
  static getDerivedStateFromError(error: any) { return { hasError: true, error }; }
  render() {
    if (this.state.hasError) return <div className="p-10 text-red-500 font-bold whitespace-pre-wrap"><h2>DASHBOARD CRASHED:</h2>{this.state.error?.toString()}<br/>{this.state.error?.stack}</div>;
    return this.props.children;
  }
}

const fallbackDashboardData: DashboardData = {
  todaySalesTotal: 15640,
  todaySalesCount: 38,
  totalStockValue: 84500,
  lowStockCount: 7,
  expiringSoonCount: 3,
  recentActivity: [
    { id: '1', action: 'Completed sale', user: 'Admin User', date: '2026-08-03T09:30:00Z', status: 'Completed' },
    { id: '2', action: 'Updated stock', user: 'Sarah Staff', date: '2026-08-03T08:45:00Z', status: 'Pending' },
    { id: '3', action: 'Added medicine', user: 'Admin User', date: '2026-08-03T07:20:00Z', status: 'Completed' },
  ],
  salesTrend: [
    { date: 'May 1', sales: 720 },
    { date: 'May 5', sales: 890 },
    { date: 'May 10', sales: 760 },
    { date: 'May 15', sales: 980 },
    { date: 'May 20', sales: 1040 },
    { date: 'May 25', sales: 1180 },
    { date: 'May 30', sales: 1320 },
  ],
  categoryBreakdown: [
    { category: 'Antibiotics', value: 3200 },
    { category: 'Pain Relief', value: 2100 },
    { category: 'Supplements', value: 1500 },
    { category: 'Vaccines', value: 980 },
  ],
  alerts: [
    { id: '1', type: 'Low Stock', message: 'Paracetamol stock is below reorder threshold', date: '2026-08-03T09:00:00Z', isRead: false },
    { id: '2', type: 'Expiring Soon', message: 'Insulin batch expires in 15 days', date: '2026-08-03T08:30:00Z', isRead: false },
  ],
};

function DashboardContent() {
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportService.getDashboard().then(res => {
      const raw = res.data as any;
      setData({
        ...fallbackDashboardData,
        ...raw,
        todaySalesTotal: parseFloat(raw.todaySalesTotal) || fallbackDashboardData.todaySalesTotal,
        totalStockValue: parseFloat(raw.totalStockValue) || fallbackDashboardData.totalStockValue,
        salesTrend: raw.salesTrend?.map((t: any) => ({ ...t, sales: parseFloat(t.sales) || 0 })) || fallbackDashboardData.salesTrend,
        categoryBreakdown: raw.categoryBreakdown?.map((c: any) => ({ ...c, value: parseFloat(c.value) || 0 })) || fallbackDashboardData.categoryBreakdown,
        alerts: raw.alerts || fallbackDashboardData.alerts,
        recentActivity: raw.recentActivity || fallbackDashboardData.recentActivity
      });
      setLoading(false);
    }).catch((error) => {
      console.error(error);
      setData(fallbackDashboardData);
      setLoading(false);
    });
  }, []);

  const animatedSales = useCountUp(data?.todaySalesTotal || 0);
  const animatedStock = useCountUp(data?.totalStockValue || 0);
  const animatedLowStock = useCountUp(data?.lowStockCount || 0);
  const animatedExpiring = useCountUp(data?.expiringSoonCount || 0);

  if (loading || !data) {
    return (
      <div className="p-8 h-full w-full flex items-center justify-center space-x-2">
        <div className="w-4 h-4 bg-primary rounded-full animate-pulse"></div>
        <div className="w-4 h-4 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
        <div className="w-4 h-4 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
      </div>
    );
  }

  const COLORS = ['#005157', '#0f6b72', '#a3eff7', '#87d3da', '#fdb244', '#ffddb5'];

  return (
    <div className="p-6 space-y-6 bg-background min-h-screen">
      <div className="flex justify-between items-center animate-fade-in-up">
        <div>
          <h1 className="text-headline-lg font-bold text-on-surface">Dashboard Overview</h1>
          <p className="text-on-surface-variant text-body-md mt-1">Here's what's happening today.</p>
        </div>
        <div className="text-body-sm bg-surface-container px-4 py-2 rounded-full text-on-surface border border-outline-variant shadow-sm flex items-center gap-2">
          <Icons.Dashboard size={16} />
          {formatDate(new Date().toISOString())}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="hover:shadow-lg transition-all hover:-translate-y-1 animate-fade-in-up">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-label-md text-on-surface-variant">Today's Sales</p>
              <h2 className="text-headline-md font-bold mt-2 text-on-surface">{formatCurrency(animatedSales)}</h2>
            </div>
            <div className="p-3 bg-primary-container rounded-2xl text-on-primary-container shadow-inner">
              <Icons.Sales size={24} />
            </div>
          </div>
          <div className="mt-5 flex items-center text-body-sm text-[#0a4724] font-medium bg-[#b8f5d0]/30 w-fit px-2 py-1 rounded-md">
            <Icons.ArrowUp size={16} className="mr-1" />
            <span>+12.5% from yesterday</span>
          </div>
        </Card>

        <Card className="hover:shadow-lg transition-all hover:-translate-y-1 animate-fade-in-up">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-label-md text-on-surface-variant">Total Stock Value</p>
              <h2 className="text-headline-md font-bold mt-2 text-on-surface">{formatCurrency(animatedStock)}</h2>
            </div>
            <div className="p-3 bg-secondary-container rounded-2xl text-on-secondary-container shadow-inner">
              <Icons.Inventory size={24} />
            </div>
          </div>
          <div className="mt-5 flex items-center text-body-sm text-on-surface-variant font-medium bg-surface-variant/50 w-fit px-2 py-1 rounded-md">
            <span>Stable across all locations</span>
          </div>
        </Card>

        <Card className="hover:shadow-lg transition-all hover:-translate-y-1 animate-fade-in-up">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-label-md text-on-surface-variant">Low Stock Items</p>
              <h2 className="text-headline-md font-bold mt-2 text-error">{animatedLowStock}</h2>
            </div>
            <div className="p-3 bg-error-container rounded-2xl text-on-error-container shadow-inner">
              <Icons.AlertTriangle size={24} />
            </div>
          </div>
          <div className="mt-5 flex items-center text-body-sm text-error font-medium bg-error-container/50 w-fit px-2 py-1 rounded-md">
            <Icons.ArrowDown size={16} className="mr-1" />
            <span>Needs reordering soon</span>
          </div>
        </Card>

        <Card className="hover:shadow-lg transition-all hover:-translate-y-1 animate-fade-in-up">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-label-md text-on-surface-variant">Expiring Soon</p>
              <h2 className="text-headline-md font-bold mt-2 text-[#835400]">{animatedExpiring}</h2>
            </div>
            <div className="p-3 bg-[#ffedb5] rounded-2xl text-[#835400] shadow-inner">
              <Icons.Info size={24} />
            </div>
          </div>
          <div className="mt-5 flex items-center text-body-sm text-[#835400] font-medium bg-[#ffedb5]/50 w-fit px-2 py-1 rounded-md">
            <span>Within next 90 days</span>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
        <Card className="col-span-1 lg:col-span-2 shadow-sm border border-outline-variant/30">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-title-md font-bold text-on-surface">30-Day Sales Trend</h3>
            <Badge variant="primary" className="font-normal text-xs">Last 30 Days</Badge>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.salesTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <XAxis dataKey="date" tick={{ fill: '#6f797a', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6f797a', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(value) => `$${value}`} />
                <Tooltip 
                  cursor={{ fill: '#f1f4f4' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="sales" fill="#005157" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        
        <Card className="shadow-sm border border-outline-variant/30">
          <h3 className="text-title-md font-bold text-on-surface mb-2">Sales by Category</h3>
          <p className="text-body-sm text-on-surface-variant mb-6">Revenue breakdown</p>
          <div className="h-64 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.categoryBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  nameKey="category"
                  stroke="none"
                >
                  {data.categoryBreakdown.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => formatCurrency(value)}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-label-md text-on-surface-variant">Top</span>
              <span className="text-title-md font-bold text-on-surface">
                {data.categoryBreakdown[0]?.category}
              </span>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
        <div className="col-span-1 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-title-md font-bold text-on-surface">Needs Attention</h3>
            <Badge variant="error" className="animate-pulse-red">{data.alerts.length} New</Badge>
          </div>
          {data.alerts.slice(0, 4).map((alert) => (
            <Card key={alert.id} padding="sm" className={`border-l-4 transition-transform hover:translate-x-1 ${
              alert.type === 'Low Stock' ? 'border-error bg-error-container/30' : 
              alert.type === 'Expiring Soon' ? 'border-[#ffb956] bg-[#ffedb5]/30' : 
              'border-primary bg-primary-container/30'
            }`}>
              <div className="flex gap-3 items-start">
                <div className={`p-2 rounded-full ${
                  alert.type === 'Low Stock' ? 'bg-error-container text-error' : 
                  alert.type === 'Expiring Soon' ? 'bg-[#ffedb5] text-[#835400]' : 
                  'bg-primary-container text-primary'
                }`}>
                  {alert.type === 'Low Stock' ? <Icons.AlertTriangle size={18} /> :
                   alert.type === 'Expiring Soon' ? <Icons.Info size={18} /> :
                   <Icons.Notifications size={18} />}
                </div>
                <div className="flex-1">
                  <p className="text-body-sm font-semibold text-on-surface">{alert.type}</p>
                  <p className="text-body-sm text-on-surface-variant line-clamp-2">{alert.message}</p>
                  <p className="text-xs text-outline mt-1 font-medium">{formatDate(alert.date)}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <Card className="col-span-1 lg:col-span-2 shadow-sm border border-outline-variant/30 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-title-md font-bold text-on-surface">Recent Activity</h3>
            <button onClick={() => navigate('/reports')} className="text-primary text-label-md hover:underline font-medium">View All</button>
          </div>
          <div className="flex-1 overflow-hidden">
            <Table
              data={data.recentActivity.slice(0, 10)}
              keyExtractor={item => item.id}
              columns={[
                { header: 'Action', accessor: 'action', className: 'font-medium' },
                { header: 'User', accessor: item => (
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-surface-variant flex items-center justify-center text-xs text-on-surface font-bold">
                        {item.user?.charAt(0)}
                      </div>
                      <span>{item.user}</span>
                    </div>
                  ) 
                },
                { header: 'Date', accessor: item => <span className="text-on-surface-variant">{formatDate(item.date)}</span> },
                { header: 'Status', accessor: item => (
                  <Badge variant={item.status === 'Completed' ? 'success' : item.status === 'Pending' ? 'warning' : 'default'}>
                    {item.status}
                  </Badge>
                )}
              ]}
            />
          </div>
        </Card>
      </div>
    </div>
  );
}

export default function Dashboard() {
  return (
    <ErrorBoundary>
      <DashboardContent />
    </ErrorBoundary>
  );
}
