import { useState, useEffect, useRef } from 'react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Icons } from '../components/ui/Icons';
import { useToast } from '../contexts/ToastContext';
import { formatCurrency } from '../utils/formatters';
import { CATEGORIES, TAX_RATE } from '../utils/constants';
import { Medicine, SaleItem } from '../types';
import { medicineService } from '../services/medicineService';
import { salesService } from '../services/salesService';

const fallbackProducts: Medicine[] = [
  { id: '1', name: 'Paracetamol 500mg', sku: 'PAR-500', category: 'Analgesics', price: 4.5, cost: 2.8, stockLevel: 120, capacity: 150, expiryDate: '2026-12-20', status: 'Active', manufacturer: 'MediCore Labs' },
  { id: '2', name: 'Amoxicillin 250mg', sku: 'AMX-250', category: 'Antibiotics', price: 8.2, cost: 5.4, stockLevel: 18, capacity: 120, expiryDate: '2026-09-15', status: 'Low Stock', manufacturer: 'HealthPlus' },
  { id: '3', name: 'Insulin Glargine', sku: 'INS-100', category: 'Diabetes', price: 42.0, cost: 29.5, stockLevel: 7, capacity: 60, expiryDate: '2026-08-10', status: 'Low Stock', manufacturer: 'PharmaNova' },
  { id: '4', name: 'Vitamin D3', sku: 'VIT-D3', category: 'Supplements', price: 12.0, cost: 7.5, stockLevel: 45, capacity: 80, expiryDate: '2027-02-18', status: 'Active', manufacturer: 'Nutriva' },
];

export default function Sales() {
  const [products, setProducts] = useState<Medicine[]>([]);
  const [cart, setCart] = useState<(SaleItem & { medicine: Medicine })[]>([]);
  const [activeCategory, setActiveCategory] = useState('All Items');
  const [search, setSearch] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const { showToast } = useToast();
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const handleScanBarcode = () => {
    searchInputRef.current?.focus();
    showToast('Ready to scan barcode. Type or scan to search products.', 'info');
  };

  useEffect(() => {
    medicineService.getAll().then((res) => setProducts(res.data ?? [])).catch((error) => {
      console.error(error);
      setProducts(fallbackProducts);
    });
  }, []);

  const filteredProducts = products.filter(p => 
    (activeCategory === 'All Items' || p.category === activeCategory) &&
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const addToCart = (product: Medicine) => {
    setCart(prev => {
      const existing = prev.find(item => item.medicineId === product.id);
      if (existing) {
        return prev.map(item => item.medicineId === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { medicineId: product.id, quantity: 1, price: product.price, medicine: product }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.medicineId === id) {
        const newQ = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQ };
      }
      return item;
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.medicineId !== id));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;

  const handleCompleteSale = async () => {
    if (cart.length === 0) return;
    setIsProcessing(true);
    try {
      await salesService.create({
        items: cart.map(c => ({ medicineId: c.medicineId, quantity: c.quantity, price: c.price })),
        paymentMethod: 'Cash',
      });
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        setCart([]);
      }, 2000);
    } catch (error) {
      showToast('Sale failed', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="h-[calc(100vh-64px)] flex bg-surface">
      {/* Products Section */}
      <div className="w-[70%] flex flex-col border-r border-outline-variant bg-background overflow-hidden relative">
        <div className="p-4 bg-surface border-b border-outline-variant z-10 shadow-sm">
          <div className="flex gap-4 items-center">
            <div className="flex-1">
              <Input 
                ref={searchInputRef}
                placeholder="Search products, SKU..." 
                leftIcon={<Icons.Search size={20} />} 
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="bg-surface-container-low"
              />
            </div>
            <Button variant="outline" leftIcon={<Icons.Search size={20} />} onClick={handleScanBarcode}>Scan Barcode</Button>
          </div>
          
          <div className="flex gap-2 mt-4 overflow-x-auto pb-2 scrollbar-hide">
            {['All Items', ...CATEGORIES].map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-label-md font-medium transition-all duration-200 ${
                  activeCategory === cat 
                    ? 'bg-primary text-on-primary shadow-md shadow-primary/20' 
                    : 'bg-surface-container border border-outline-variant text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 relative">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map((product, idx) => (
              <div 
                key={product.id} 
                onClick={() => addToCart(product)}
                className="glass-card bg-surface p-4 rounded-2xl border border-outline-variant hover:border-primary hover:shadow-lg transition-all cursor-pointer group animate-fade-in-up flex flex-col justify-between h-40"
                style={{ animationDelay: `${(idx % 10) * 0.05}s` }}
              >
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant={product.stockLevel < 20 ? 'warning' : 'default'} className="text-[10px] uppercase">{product.category}</Badge>
                    <span className="text-title-md font-bold text-primary">{formatCurrency(product.price)}</span>
                  </div>
                  <h3 className="font-semibold text-on-surface leading-tight group-hover:text-primary transition-colors">{product.name}</h3>
                </div>
                <div className="flex justify-between items-end mt-2">
                  <span className="text-xs text-on-surface-variant">Stock: {product.stockLevel}</span>
                  <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-colors">
                    <Icons.Add size={18} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cart Section */}
      <div className="w-[30%] bg-surface flex flex-col relative z-20 shadow-[-4px_0_15px_rgba(0,0,0,0.05)]">
        {showSuccess && (
          <div className="absolute inset-0 z-50 bg-surface/90 backdrop-blur-sm flex flex-col items-center justify-center animate-fade-in-up">
            <div className="w-24 h-24 bg-[#b8f5d0] rounded-full flex items-center justify-center mb-6 animate-checkmark shadow-lg shadow-[#b8f5d0]/50">
              <Icons.Check size={48} className="text-[#0a4724]" />
            </div>
            <h2 className="text-headline-md font-bold text-on-surface">Sale Complete!</h2>
            <p className="text-on-surface-variant">Receipt printing...</p>
          </div>
        )}

        <div className="p-4 border-b border-outline-variant bg-surface-container-lowest">
          <h2 className="text-title-md font-bold flex items-center gap-2">
            <Icons.ShoppingCart size={20} className="text-primary" /> Current Order
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-on-surface-variant opacity-50">
              <Icons.ShoppingCart size={48} className="mb-4" />
              <p className="text-body-lg">Cart is empty</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.medicineId} className="flex flex-col bg-surface-container-low p-3 rounded-xl border border-outline-variant group">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-body-sm leading-tight pr-4">{item.medicine.name}</h4>
                  <button onClick={() => removeFromCart(item.medicineId)} className="text-outline hover:text-error transition-colors">
                    <Icons.Close size={16} />
                  </button>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-body-sm font-medium text-primary">{formatCurrency(item.price)}</span>
                  <div className="flex items-center gap-3 bg-surface rounded-lg border border-outline-variant p-1">
                    <button onClick={() => updateQuantity(item.medicineId, -1)} className="p-1 hover:bg-surface-variant rounded">
                      <Icons.ChevronLeft size={14} />
                    </button>
                    <span className="text-body-sm font-bold w-4 text-center">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.medicineId, 1)} className="p-1 hover:bg-surface-variant rounded">
                      <Icons.ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-6 bg-surface-container-lowest border-t border-outline-variant shadow-[0_-4px_15px_rgba(0,0,0,0.02)]">
          <div className="space-y-3 mb-6">
            <div className="flex justify-between text-body-sm text-on-surface-variant">
              <span>Subtotal</span>
              <span className="font-medium text-on-surface">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-body-sm text-on-surface-variant">
              <span>Tax (8%)</span>
              <span className="font-medium text-on-surface">{formatCurrency(tax)}</span>
            </div>
            <div className="pt-3 border-t border-outline-variant border-dashed flex justify-between items-center">
              <span className="text-title-md font-bold text-on-surface">Total</span>
              <span className="text-headline-md font-bold text-primary">{formatCurrency(total)}</span>
            </div>
          </div>
          
          <Button 
            fullWidth 
            size="lg" 
            onClick={handleCompleteSale} 
            disabled={cart.length === 0}
            isLoading={isProcessing}
            className="shadow-xl shadow-primary/20 text-body-lg"
          >
            Complete Sale
          </Button>
        </div>
      </div>
    </div>
  );
}
