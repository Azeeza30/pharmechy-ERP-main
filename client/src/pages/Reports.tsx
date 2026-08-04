import { useState } from 'react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Table } from '../components/ui/Table';
import { Input } from '../components/ui/Input';
import { Icons } from '../components/ui/Icons';
import { useToast } from '../contexts/ToastContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
const COLORS = ['#006a6a', '#3f5f5f', '#ffb4ab', '#ba1a1a', '#4a6363'];

export default function Reports() {
  const [activeTab, setActiveTab] = useState('daily');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const { showToast } = useToast();

  const tabs = [
    { id: 'daily', label: 'Daily Sales' },
    { id: 'monthly', label: 'Monthly Sales' },
    { id: 'stock', label: 'Stock Report' },
    { id: 'expired', label: 'Expired Medicines' },
    { id: 'supplier', label: 'Supplier Purchases' },
  ];

  // Mock Data
  const dailySalesData = [
    { date: '2023-10-01', count: 45, amount: 1250 },
    { date: '2023-10-02', count: 52, amount: 1420 },
    { date: '2023-10-03', count: 38, amount: 980 },
    { date: '2023-10-04', count: 61, amount: 1850 },
    { date: '2023-10-05', count: 49, amount: 1340 },
  ];

  const stockData = [
    { name: 'Paracetamol', quantity: 500 },
    { name: 'Amoxicillin', quantity: 150 },
    { name: 'Ibuprofen', quantity: 300 },
    { name: 'Lisinopril', quantity: 80 },
    { name: 'Metformin', quantity: 120 },
  ];

  const expiredData = [
    { name: 'Antibiotics', value: 45 },
    { name: 'Painkillers', value: 25 },
    { name: 'Vitamins', value: 20 },
    { name: 'Others', value: 10 },
  ];
  
  const expiredTableData = [
    { name: 'Amoxicillin', batch: 'B-1029', expiry: '2023-09-15', qty: 45, category: 'Antibiotics' },
    { name: 'Vitamin C', batch: 'V-554', expiry: '2023-09-20', qty: 20, category: 'Vitamins' },
  ];

  const filteredDailySalesData = dailySalesData.filter((row) => {
    if (!startDate && !endDate) return true;
    const rowDate = new Date(row.date);
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;
    return (!start || rowDate >= start) && (!end || rowDate <= end);
  });

  const exportCSV = () => {
    try {
      const csvContent = "data:text/csv;charset=utf-8,Date,Count,Total Amount\n" 
        + filteredDailySalesData.map(e => `${e.date},${e.count},${e.amount}`).join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `report_${activeTab}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('CSV exported successfully', 'success');
    } catch (e) {
      showToast('Failed to export CSV', 'error');
    }
  };

  const exportPDF = () => {
    try {
      const doc = new jsPDF();
      doc.text(`MediCore ERP - ${tabs.find(t => t.id === activeTab)?.label}`, 14, 15);
      
      autoTable(doc, {
        head: [['Date', 'Order Count', 'Total Amount']],
        body: filteredDailySalesData.map(row => [row.date, row.count.toString(), formatCurrency(row.amount)]),
        startY: 25,
      });
      
      doc.save(`report_${activeTab}.pdf`);
      showToast('PDF exported successfully', 'success');
    } catch (e) {
      showToast('Failed to export PDF', 'error');
    }
  };

  const renderChart = () => {
    switch(activeTab) {
      case 'daily':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={filteredDailySalesData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e2e1" />
              <XAxis dataKey="date" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `$${val}`} />
              <Tooltip cursor={{fill: '#f0f2f1'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
              <Legend />
              <Bar dataKey="amount" name="Revenue" fill="#006a6a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );
      case 'monthly':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={filteredDailySalesData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e2e1" />
              <XAxis dataKey="date" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
              <Legend />
              <Line type="monotone" dataKey="amount" stroke="#006a6a" strokeWidth={3} dot={{r: 4, fill: '#006a6a'}} activeDot={{r: 6}} />
            </LineChart>
          </ResponsiveContainer>
        );
      case 'stock':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stockData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e0e2e1" />
              <XAxis type="number" axisLine={false} tickLine={false} />
              <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={100} />
              <Tooltip cursor={{fill: '#f0f2f1'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
              <Bar dataKey="quantity" fill="#3f5f5f" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );
      case 'expired':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={expiredData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                {expiredData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        );
      default:
        return <div className="h-[300px] flex items-center justify-center text-on-surface-variant">Chart not available for this view</div>;
    }
  };

  const renderTable = () => {
    if (activeTab === 'expired') {
      return (
        <Table 
          data={expiredTableData}
          columns={[
            { header: 'Medicine', accessor: 'name' },
            { header: 'Batch', accessor: 'batch' },
            { header: 'Category', accessor: 'category' },
            { header: 'Expiry Date', accessor: 'expiry' },
            { header: 'Quantity', accessor: 'qty' },
          ]}
          keyExtractor={(item) => item.batch}
        />
      );
    }
    
    // Default table (Daily Sales)
    return (
      <Table 
        data={filteredDailySalesData}
        columns={[
          { header: 'Date', accessor: (row) => formatDate(row.date) },
          { header: 'Orders Count', accessor: 'count' },
          { header: 'Total Revenue', accessor: (row) => <span className="font-medium">{formatCurrency(row.amount)}</span> },
        ]}
        keyExtractor={(item) => item.date}
      />
    );
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-headline-lg font-bold text-on-surface">Reports & Analytics</h1>
          <p className="text-body-md text-on-surface-variant mt-1">Insights and data exports for your pharmacy</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" leftIcon={<Icons.Download size={18} />} onClick={exportCSV}>
            Export CSV
          </Button>
          <Button leftIcon={<Icons.Download size={18} />} onClick={exportPDF}>
            Export PDF
          </Button>
        </div>
      </div>

      <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`whitespace-nowrap px-4 py-2.5 rounded-full text-title-sm font-medium transition-colors ${
              activeTab === tab.id 
                ? 'bg-primary text-on-primary shadow-sm' 
                : 'bg-surface text-on-surface hover:bg-surface-variant border border-outline-variant'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <Card padding="lg" className="space-y-6">
        {activeTab === 'daily' && (
          <div className="flex gap-4 items-end mb-6 bg-surface-container-low p-4 rounded-xl border border-outline-variant">
            <div className="flex-1 max-w-[200px]">
              <Input label="Start Date" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
            </div>
            <div className="flex-1 max-w-[200px]">
              <Input label="End Date" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
            </div>
            <Button variant="secondary" className="mb-1" onClick={() => showToast('Report filters have been applied to the active view.', 'success')}>Apply Filter</Button>
          </div>
        )}
        
        <div className="w-full bg-surface-container-lowest rounded-xl p-4 border border-outline-variant">
          {renderChart()}
        </div>
      </Card>

      <Card padding="none" className="overflow-hidden">
        <div className="p-4 border-b border-outline-variant bg-surface-container-low">
          <h3 className="text-title-md font-semibold text-on-surface">Detailed Data</h3>
        </div>
        {renderTable()}
      </Card>
    </div>
  );
}
