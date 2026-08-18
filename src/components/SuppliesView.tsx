import React, { useState, useRef } from 'react';
import { SupplyItem, SupplyRequest, User } from '../types';
import { CustomSelect } from './CustomSelect';
import {
  Package,
  Plus,
  Send,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Search,
  Filter,
  ArrowDownRight,
  Shield,
  Layers,
  MapPin,
  FileText,
  Trash2,
  Edit3,
  RefreshCw,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

interface SuppliesViewProps {
  currentUser: User;
  supplies: SupplyItem[];
  supplyRequests: SupplyRequest[];
  onRefreshData: () => void;
  onShowToast: (msg: string) => void;
}

export const SuppliesView: React.FC<SuppliesViewProps> = ({
  currentUser,
  supplies,
  supplyRequests,
  onRefreshData,
  onShowToast,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'inventory' | 'requests'>('inventory');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  const categoryScrollRef = useRef<HTMLDivElement>(null);
  const requestScrollRef = useRef<HTMLDivElement>(null);

  const scrollContainer = (ref: React.RefObject<HTMLDivElement>, direction: 'left' | 'right') => {
    if (ref.current) {
      const scrollAmount = direction === 'left' ? -200 : 200;
      ref.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const handleWheelScroll = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.deltaY !== 0 && e.currentTarget) {
      e.currentTarget.scrollLeft += e.deltaY;
    }
  };

  // Modals
  const [isAddSupplyOpen, setIsAddSupplyOpen] = useState(false);
  const [isRequestSupplyOpen, setIsRequestSupplyOpen] = useState(false);
  const [editingSupply, setEditingSupply] = useState<SupplyItem | null>(null);
  const [deletingSupplyItem, setDeletingSupplyItem] = useState<SupplyItem | null>(null);
  const [preselectedSupplyForRequest, setPreselectedSupplyForRequest] = useState<SupplyItem | null>(null);

  // Form states for Add/Edit Supply
  const [supplyForm, setSupplyForm] = useState({
    name: '',
    category: 'Chemicals & Sanitizers',
    quantity: '10',
    unit: 'bottles',
    minThreshold: '5',
    location: 'Central Supply Room B-02'
  });

  // Form state for Request Supply
  const [requestForm, setRequestForm] = useState({
    supplyId: '',
    requestedQuantity: '1',
    roomOrZone: '',
    reason: '',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'urgent'
  });

  // Admin Review Note state
  const [reviewNote, setReviewNote] = useState<{ [reqId: string]: string }>({});
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const categories = [
    'All',
    'Chemicals & Sanitizers',
    'Paper Products',
    'Personal Hygiene & Soap',
    'Cleaning Tools & Equipment',
    'PPE & Safety Supplies',
    'Paper & Plastic Goods'
  ];

  // Stats
  const totalSuppliesCount = supplies.length;
  const pendingRequestsCount = supplyRequests.filter(r => r.status === 'pending').length;
  const lowStockCount = supplies.filter(s => s.quantity <= s.minThreshold).length;

  // Filtered supplies
  const filteredSupplies = supplies.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (item.location && item.location.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Filtered requests
  const filteredRequests = supplyRequests.filter(req => {
    const matchesStatus = statusFilter === 'all' || req.status === statusFilter;
    const matchesSearch = req.supplyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          req.staffName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          req.roomOrZone.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          req.reason.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Reset Add/Edit Form
  const openAddModal = (item?: SupplyItem) => {
    if (item) {
      setEditingSupply(item);
      setSupplyForm({
        name: item.name,
        category: item.category,
        quantity: item.quantity.toString(),
        unit: item.unit,
        minThreshold: item.minThreshold.toString(),
        location: item.location || ''
      });
    } else {
      setEditingSupply(null);
      setSupplyForm({
        name: '',
        category: 'Chemicals & Sanitizers',
        quantity: '10',
        unit: 'bottles',
        minThreshold: '5',
        location: 'Central Supply Room B-02'
      });
    }
    setIsAddSupplyOpen(true);
  };

  // Submit Add/Edit Supply
  const handleSaveSupply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplyForm.name.trim()) {
      alert('Please enter supply item name');
      return;
    }

    try {
      const url = editingSupply ? `/api/supplies/${editingSupply.id}` : '/api/supplies';
      const method = editingSupply ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: supplyForm.name,
          category: supplyForm.category,
          unit: supplyForm.unit,
          quantity: Number(supplyForm.quantity),
          minThreshold: Number(supplyForm.minThreshold),
          location: supplyForm.location
        })
      });

      const data = await res.json();
      if (res.ok) {
        onShowToast(editingSupply ? `Supply "${supplyForm.name}" updated!` : `New supply item "${supplyForm.name}" added to inventory!`);
        setIsAddSupplyOpen(false);
        setEditingSupply(null);
        onRefreshData();
      } else {
        alert(data.error || 'Failed to save supply');
      }
    } catch (err) {
      console.error(err);
      alert('Error saving supply item');
    }
  };

  // Delete Supply Item
  const handleDeleteSupply = (item: SupplyItem) => {
    setDeletingSupplyItem(item);
  };

  const handleConfirmDeleteSupply = async () => {
    if (!deletingSupplyItem) return;
    const { id, name } = deletingSupplyItem;

    try {
      const res = await fetch(`/api/supplies/${id}`, { method: 'DELETE' });
      if (res.ok) {
        onShowToast(`Supply item "${name}" removed from catalog.`);
        setDeletingSupplyItem(null);
        onRefreshData();
      } else {
        const data = await res.json().catch(() => ({}));
        onShowToast(data.error || 'Failed to delete supply item');
      }
    } catch (err) {
      console.error(err);
      onShowToast('Error deleting supply item');
    }
  };

  // Open Request Modal
  const openRequestModal = (item?: SupplyItem) => {
    const initialSupply = item || supplies[0];
    setPreselectedSupplyForRequest(item || null);
    setRequestForm({
      supplyId: initialSupply ? initialSupply.id : '',
      requestedQuantity: '1',
      roomOrZone: '',
      reason: '',
      priority: 'medium'
    });
    setIsRequestSupplyOpen(true);
  };

  // Submit Supply Request
  const handleSaveRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestForm.supplyId || !requestForm.requestedQuantity) {
      onShowToast('Please select a supply item and quantity');
      return;
    }

    const selectedItem = supplies.find(s => s.id === requestForm.supplyId);
    const requestedQtyNum = Number(requestForm.requestedQuantity);

    if (selectedItem && requestedQtyNum > selectedItem.quantity) {
      onShowToast(`Cannot submit request: ${requestedQtyNum} exceeds available stock (${selectedItem.quantity} ${selectedItem.unit}).`);
      return;
    }

    try {
      const res = await fetch('/api/supply-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          supplyId: requestForm.supplyId,
          requestedQuantity: Number(requestForm.requestedQuantity),
          staffId: currentUser.id,
          roomOrZone: requestForm.roomOrZone,
          reason: requestForm.reason,
          priority: requestForm.priority
        })
      });

      const data = await res.json();
      if (res.ok) {
        onShowToast('Supply request submitted! Pending admin approval.');
        setIsRequestSupplyOpen(false);
        setActiveSubTab('requests');
        onRefreshData();
      } else {
        alert(data.error || 'Failed to submit request');
      }
    } catch (err) {
      console.error(err);
      alert('Error submitting supply request');
    }
  };

  // Review Supply Request (Admin Approve / Reject)
  const handleReviewRequest = async (reqId: string, status: 'approved' | 'rejected') => {
    setReviewingId(reqId);
    try {
      const note = reviewNote[reqId] || '';
      const res = await fetch(`/api/supply-requests/${reqId}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          reviewerName: currentUser.name,
          adminNote: note
        })
      });

      const data = await res.json();
      if (res.ok) {
        if (status === 'approved') {
          onShowToast(`Supply request approved! ${data.request.requestedQuantity} ${data.request.unit} deducted from available stock.`);
        } else {
          onShowToast(`Supply request rejected.`);
        }
        onRefreshData();
      } else {
        alert(data.error || 'Failed to review request');
      }
    } catch (err) {
      console.error(err);
      alert('Error reviewing request');
    } finally {
      setReviewingId(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner Header */}
      <div className="bg-[#4C0519] text-white rounded-3xl p-5 sm:p-8 border border-amber-400/40 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#6B0D28] text-amber-300 border border-amber-400/40 text-[10px] sm:text-xs font-bold mb-2.5">
              <Package className="w-3.5 h-3.5" />
              <span>Campus Supply & Inventory Operations</span>
            </div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white tracking-tight">
              Custodial Supply Management
            </h1>
            <p className="text-xs sm:text-sm text-amber-100/90 mt-1.5 max-w-2xl font-medium leading-relaxed">
              Track chemical sanitizers, paper products, and cleaning equipment. Staff can submit supply requests, and admin approvals automatically update and deduct available stock.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full sm:w-auto">
            {currentUser.role === 'admin' ? (
              <button
                type="button"
                onClick={() => openAddModal()}
                className="w-full sm:w-auto px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-[#4C0519] rounded-2xl font-black text-xs shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Supply Item</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openRequestModal()}
                className="w-full sm:w-auto px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-[#4C0519] rounded-2xl font-black text-xs shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Request Supplies</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick KPI Stats Bar */}
        <div className="mt-5 pt-5 sm:mt-6 sm:pt-6 border-t border-amber-400/30 grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4">
          <div className="bg-[#3D0313] p-3 sm:p-3.5 rounded-2xl border border-amber-400/30 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-300 shrink-0">
                <Package className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <p className="text-[10px] text-amber-200 uppercase font-mono font-bold tracking-wider">Catalog Items</p>
                <p className="text-base sm:text-lg font-black text-white">{totalSuppliesCount} Types</p>
              </div>
            </div>
            <span className="text-[10px] sm:text-[11px] font-bold text-amber-300/80">Active</span>
          </div>

          <div className="bg-[#3D0313] p-3 sm:p-3.5 rounded-2xl border border-amber-400/30 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-300 shrink-0">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <p className="text-[10px] text-amber-200 uppercase font-mono font-bold tracking-wider">Pending Requests</p>
                <p className="text-base sm:text-lg font-black text-white">{pendingRequestsCount} Awaiting</p>
              </div>
            </div>
            {pendingRequestsCount > 0 ? (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500 text-[#4C0519]">
                Action Needed
              </span>
            ) : (
              <span className="text-[10px] sm:text-[11px] text-stone-400 font-bold">Clear</span>
            )}
          </div>

          <div className="bg-[#3D0313] p-3 sm:p-3.5 rounded-2xl border border-amber-400/30 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-rose-500/20 flex items-center justify-center text-rose-300 shrink-0">
                <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <p className="text-[10px] text-amber-200 uppercase font-mono font-bold tracking-wider">Low Stock Warning</p>
                <p className="text-base sm:text-lg font-black text-white">{lowStockCount} Items</p>
              </div>
            </div>
            {lowStockCount > 0 ? (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-600 text-white animate-pulse">
                Restock Needed
              </span>
            ) : (
              <span className="text-[10px] sm:text-[11px] text-emerald-400 font-bold">Optimal</span>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs & Filters */}
      <div className="bg-white rounded-2xl p-3 sm:p-4 border border-stone-200 shadow-sm space-y-3 sm:space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
          {/* Main Sub-Tabs */}
          <div className="grid grid-cols-2 gap-1 bg-stone-100 p-1 sm:p-1.5 rounded-xl border border-stone-200/80 w-full sm:w-auto sm:flex sm:items-center sm:space-x-1.5">
            <button
              type="button"
              onClick={() => setActiveSubTab('inventory')}
              className={`justify-center px-2.5 sm:px-4 py-2 rounded-lg text-xs font-black transition-all flex items-center space-x-1.5 cursor-pointer whitespace-nowrap ${
                activeSubTab === 'inventory'
                  ? 'bg-[#4C0519] text-amber-300 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Package className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Inventory ({totalSuppliesCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('requests')}
              className={`justify-center px-2.5 sm:px-4 py-2 rounded-lg text-xs font-black transition-all flex items-center space-x-1.5 cursor-pointer whitespace-nowrap ${
                activeSubTab === 'requests'
                  ? 'bg-[#4C0519] text-amber-300 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Requests Queue</span>
              {pendingRequestsCount > 0 && (
                <span className="ml-1 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-500 text-[#4C0519] shrink-0">
                  {pendingRequestsCount}
                </span>
              )}
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:max-w-md">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search supplies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4C0519]/20 focus:border-[#4C0519]"
            />
          </div>
        </div>

        {/* Category / Status Filter Row */}
        {activeSubTab === 'inventory' ? (
          <div className="flex items-center space-x-1 sm:space-x-2">
            <button
              type="button"
              onClick={() => scrollContainer(categoryScrollRef, 'left')}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors shrink-0 cursor-pointer"
              title="Scroll left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div
              ref={categoryScrollRef}
              onWheel={handleWheelScroll}
              className="flex items-center space-x-2 overflow-x-auto no-scrollbar scroll-smooth touch-pan-x py-1 w-full max-w-full"
            >
              <span className="text-stone-400 font-bold text-[11px] shrink-0 flex items-center space-x-1 pr-1">
                <Filter className="w-3 h-3" />
                <span>Category:</span>
              </span>
              {categories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap shrink-0 transition-colors text-xs cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#6B0D28] text-amber-300 shadow-sm'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollContainer(categoryScrollRef, 'right')}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors shrink-0 cursor-pointer"
              title="Scroll right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center space-x-1 sm:space-x-2">
            <button
              type="button"
              onClick={() => scrollContainer(requestScrollRef, 'left')}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors shrink-0 cursor-pointer"
              title="Scroll left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div
              ref={requestScrollRef}
              onWheel={handleWheelScroll}
              className="flex items-center space-x-2 overflow-x-auto no-scrollbar scroll-smooth touch-pan-x py-1 w-full max-w-full"
            >
              <span className="text-stone-400 font-bold text-[11px] shrink-0 flex items-center space-x-1 pr-1">
                <Filter className="w-3 h-3" />
                <span>Request Status:</span>
              </span>
              {(['all', 'pending', 'approved', 'rejected'] as const).map(st => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-xl font-bold uppercase text-[11px] tracking-wider whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#6B0D28] text-amber-300 shadow-sm'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {st === 'all' ? 'All Requests' : st}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollContainer(requestScrollRef, 'right')}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors shrink-0 cursor-pointer"
              title="Scroll right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Tab Content 1: Inventory Catalog */}
      {activeSubTab === 'inventory' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSupplies.map(item => {
            const isLowStock = item.quantity <= item.minThreshold;
            const stockPct = Math.min(100, Math.round((item.quantity / (item.minThreshold * 3)) * 100));

            return (
              <div
                key={item.id}
                className={`bg-white rounded-2xl border p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${
                  isLowStock ? 'border-rose-300 bg-rose-50/20' : 'border-stone-200'
                }`}
              >
                <div className="space-y-3">
                  {/* Category & Low Stock Badge */}
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-stone-100 text-stone-700 border border-stone-200">
                      {item.category}
                    </span>
                    {isLowStock && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-700 border border-rose-300 flex items-center space-x-1 animate-pulse">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Low Stock</span>
                      </span>
                    )}
                  </div>

                  {/* Supply Name & Quantity Display */}
                  <div>
                    <h3 className="text-base font-extrabold text-stone-900 leading-snug">
                      {item.name}
                    </h3>
                    <div className="mt-2 flex items-baseline space-x-2">
                      <span className={`text-2xl font-black ${isLowStock ? 'text-rose-600' : 'text-stone-900'}`}>
                        {item.quantity}
                      </span>
                      <span className="text-xs font-bold text-stone-500 uppercase font-mono">{item.unit} available</span>
                    </div>
                  </div>

                  {/* Stock Level Bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-bold text-stone-500">
                      <span>Min Threshold: {item.minThreshold} {item.unit}</span>
                      <span>{item.quantity > 0 ? 'In Stock' : 'Out of Stock'}</span>
                    </div>
                    <div className="w-full bg-stone-100 rounded-full h-2 overflow-hidden border border-stone-200">
                      <div
                        className={`h-full transition-all duration-300 rounded-full ${
                          isLowStock ? 'bg-rose-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.max(5, stockPct)}%` }}
                      />
                    </div>
                  </div>

                  {/* Storage Location */}
                  {item.location && (
                    <div className="flex items-center space-x-1.5 text-xs text-stone-500 bg-stone-50 p-2 rounded-xl border border-stone-100">
                      <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                      <span className="truncate font-medium">{item.location}</span>
                    </div>
                  )}
                </div>

                {/* Card Footer Actions */}
                <div className="mt-5 pt-3 border-t border-stone-100 flex items-center justify-between">
                  <span className="text-[10px] text-stone-400 font-mono">
                    Updated {new Date(item.updatedAt).toLocaleDateString()}
                  </span>

                  <div className="flex items-center space-x-1.5">
                    {currentUser.role === 'admin' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => openAddModal(item)}
                          className="p-1.5 rounded-lg text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition-colors cursor-pointer"
                          title="Edit or Restock Supply"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSupply(item)}
                          className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Delete Supply"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openRequestModal(item)}
                        className="px-3 py-1.5 bg-[#4C0519] hover:bg-[#6B0D28] text-amber-300 font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center space-x-1 cursor-pointer"
                      >
                        <Send className="w-3 h-3" />
                        <span>Request Item</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {filteredSupplies.length === 0 && (
            <div className="col-span-full bg-white rounded-2xl p-12 text-center border border-stone-200 space-y-3">
              <Package className="w-12 h-12 text-stone-300 mx-auto" />
              <p className="text-base font-bold text-stone-700">No supply items found</p>
              <p className="text-xs text-stone-500">Try adjusting your search terms or category filter.</p>
            </div>
          )}
        </div>
      )}

      {/* Tab Content 2: Supply Requests Log & Admin Approval Queue */}
      {activeSubTab === 'requests' && (
        <div className="space-y-4">
          {filteredRequests.map(req => {
            const isPending = req.status === 'pending';
            const isApproved = req.status === 'approved';
            const isRejected = req.status === 'rejected';

            // Find current stock item to check if request quantity exceeds stock
            const targetSupply = supplies.find(s => s.id === req.supplyId);
            const stockSufficient = targetSupply ? targetSupply.quantity >= req.requestedQuantity : true;

            return (
              <div
                key={req.id}
                className={`bg-white rounded-2xl border p-4 sm:p-5 shadow-sm transition-all space-y-3.5 sm:space-y-4 ${
                  isPending ? 'border-amber-300 bg-amber-50/10' :
                  isApproved ? 'border-emerald-200 bg-emerald-50/10' : 'border-stone-200'
                }`}
              >
                {/* Request Card Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-stone-100">
                  <div className="flex items-start space-x-3 min-w-0">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#4C0519] text-amber-300 flex items-center justify-center font-bold text-sm shrink-0 mt-0.5">
                      <Package className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <h3 className="text-sm sm:text-base font-extrabold text-stone-900 leading-snug">
                          {req.supplyName}
                        </h3>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-stone-900 text-amber-300 shrink-0 whitespace-nowrap">
                          {req.requestedQuantity} {req.unit}
                        </span>
                      </div>
                      <p className="text-[11px] sm:text-xs text-stone-500 font-medium mt-1 leading-normal">
                        Requested by <strong className="text-stone-800">{req.staffName}</strong> • {new Date(req.requestedAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Status Badges */}
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {req.priority === 'urgent' && (
                      <span className="px-2.5 py-1 rounded-lg text-[10px] font-black bg-rose-600 text-white uppercase whitespace-nowrap">
                        Urgent Priority
                      </span>
                    )}

                    {isPending && (
                      <span className="px-2.5 sm:px-3 py-1 rounded-xl text-[11px] sm:text-xs font-black bg-amber-100 text-amber-800 border border-amber-300 flex items-center space-x-1 whitespace-nowrap">
                        <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>Pending Admin Approval</span>
                      </span>
                    )}

                    {isApproved && (
                      <span className="px-2.5 sm:px-3 py-1 rounded-xl text-[11px] sm:text-xs font-black bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center space-x-1 whitespace-nowrap">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>Approved &amp; Stock Deducted</span>
                      </span>
                    )}

                    {isRejected && (
                      <span className="px-2.5 sm:px-3 py-1 rounded-xl text-[11px] sm:text-xs font-black bg-rose-100 text-rose-800 border border-rose-300 flex items-center space-x-1 whitespace-nowrap">
                        <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span>Rejected</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Request Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 text-xs text-stone-700 bg-stone-50 p-3 sm:p-3.5 rounded-xl border border-stone-200">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase text-stone-400 font-mono">Location / Zone Purpose</p>
                    <p className="font-bold text-stone-900 flex items-center space-x-1.5">
                      <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>{req.roomOrZone || 'General Campus'}</span>
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase text-stone-400 font-mono">Reason / Notes</p>
                    <p className="font-medium text-stone-800 italic">"{req.reason || 'Regular maintenance restocking'}"</p>
                  </div>
                </div>

                {/* Current Stock Snapshot for Admin */}
                {currentUser.role === 'admin' && isPending && targetSupply && (
                  <div className={`p-3 rounded-xl text-xs font-bold flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border ${
                    stockSufficient ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-rose-50 border-rose-300 text-rose-900'
                  }`}>
                    <div className="flex items-center space-x-2">
                      <Package className="w-4 h-4 shrink-0" />
                      <span>
                        Current Catalog Stock: <strong>{targetSupply.quantity} {targetSupply.unit}</strong> available
                      </span>
                    </div>
                    {!stockSufficient && (
                      <span className="text-[10px] font-extrabold text-rose-700 uppercase bg-rose-100 px-2 py-0.5 rounded border border-rose-200 shrink-0">
                        Warning: Exceeds current stock ({targetSupply.quantity})
                      </span>
                    )}
                  </div>
                )}

                {/* Review Info / Notes if already reviewed */}
                {req.reviewedBy && (
                  <div className="bg-stone-100 p-3 rounded-xl text-xs text-stone-700 border border-stone-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-stone-900">Reviewed by {req.reviewedBy}</span>
                      <span className="text-stone-500 font-mono text-[11px] ml-1.5">
                        ({new Date(req.reviewedAt!).toLocaleString()})
                      </span>
                      {req.adminNote && (
                        <p className="mt-1 text-stone-600 italic">Note: "{req.adminNote}"</p>
                      )}
                    </div>
                    {isApproved && (
                      <div className="shrink-0 self-start sm:self-auto mt-1 sm:mt-0">
                        <span className="text-[11px] font-extrabold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center space-x-1 whitespace-nowrap">
                          <ArrowDownRight className="w-3.5 h-3.5 shrink-0" />
                          <span>-{req.requestedQuantity} {req.unit} Deducted</span>
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Admin Action Controls (Approve / Reject) */}
                {currentUser.role === 'admin' && isPending && (
                  <div className="pt-2 border-t border-stone-100 space-y-3">
                    <input
                      type="text"
                      placeholder="Optional admin note (e.g. 'Released from Central Closet')"
                      value={reviewNote[req.id] || ''}
                      onChange={(e) => setReviewNote({ ...reviewNote, [req.id]: e.target.value })}
                      className="w-full px-3 py-1.5 text-xs border border-stone-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#4C0519]"
                    />

                    <div className="flex flex-col sm:flex-row items-center justify-end gap-2 sm:gap-3">
                      <button
                        type="button"
                        disabled={reviewingId === req.id}
                        onClick={() => handleReviewRequest(req.id, 'rejected')}
                        className="w-full sm:w-auto px-4 py-2 bg-stone-100 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
                      >
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>Reject Request</span>
                      </button>

                      <button
                        type="button"
                        disabled={reviewingId === req.id || !stockSufficient}
                        onClick={() => handleReviewRequest(req.id, 'approved')}
                        className={`w-full sm:w-auto px-5 py-2 font-extrabold text-xs rounded-xl transition-all flex items-center justify-center space-x-1.5 shadow ${
                          !stockSufficient
                            ? 'bg-stone-200 text-stone-400 cursor-not-allowed shadow-none'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Approve &amp; Deduct Stock</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {filteredRequests.length === 0 && (
            <div className="bg-white rounded-2xl p-12 text-center border border-stone-200 space-y-3">
              <FileText className="w-12 h-12 text-stone-300 mx-auto" />
              <p className="text-base font-bold text-stone-700">No supply requests recorded</p>
              <p className="text-xs text-stone-500">Staff members can request items from the Supply Inventory tab.</p>
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: Add/Edit Supply Item (Admin) */}
      {isAddSupplyOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-3.5 sm:p-4">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl border border-stone-200 space-y-5 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center space-x-3 text-[#4C0519]">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 flex items-center justify-center shrink-0">
                  <Package className="w-5 h-5 text-[#4C0519]" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-stone-900">
                    {editingSupply ? 'Edit / Restock Supply Item' : 'Add New Supply Item'}
                  </h3>
                  <p className="text-xs text-stone-500">Set catalog stock quantity &amp; alert thresholds</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddSupplyOpen(false)}
                className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 hover:bg-stone-200 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSupply} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Supply Item Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. EPA Disinfectant Spray 32oz"
                  value={supplyForm.name}
                  onChange={(e) => setSupplyForm({ ...supplyForm, name: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4C0519]/20 focus:border-[#4C0519]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Category
                  </label>
                  <select
                    value={supplyForm.category}
                    onChange={(e) => setSupplyForm({ ...supplyForm, category: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4C0519]"
                  >
                    {categories.filter(c => c !== 'All').map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Unit Type
                  </label>
                  <select
                    value={supplyForm.unit}
                    onChange={(e) => setSupplyForm({ ...supplyForm, unit: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4C0519]"
                  >
                    <option value="bottles">bottles</option>
                    <option value="gallons">gallons</option>
                    <option value="boxes">boxes</option>
                    <option value="cases">cases</option>
                    <option value="packs">packs</option>
                    <option value="pouches">pouches</option>
                    <option value="units">units</option>
                    <option value="rolls">rolls</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Current Quantity *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={supplyForm.quantity}
                    onChange={(e) => setSupplyForm({ ...supplyForm, quantity: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4C0519]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Low Stock Threshold
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={supplyForm.minThreshold}
                    onChange={(e) => setSupplyForm({ ...supplyForm, minThreshold: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4C0519]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Storage Location / Closet
                </label>
                <input
                  type="text"
                  placeholder="e.g. Central Supply Room B-02"
                  value={supplyForm.location}
                  onChange={(e) => setSupplyForm({ ...supplyForm, location: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4C0519]"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsAddSupplyOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 font-bold text-xs hover:bg-stone-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#4C0519] hover:bg-[#6B0D28] text-amber-300 font-extrabold text-xs shadow cursor-pointer"
                >
                  {editingSupply ? 'Save Updates' : 'Add to Inventory'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Request Supplies (Staff / Admin) */}
      {isRequestSupplyOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-3.5 sm:p-4">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl border border-stone-200 space-y-5 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center space-x-3 text-[#4C0519]">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 flex items-center justify-center shrink-0">
                  <Send className="w-5 h-5 text-[#4C0519]" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-stone-900">
                    Submit Supply Request
                  </h3>
                  <p className="text-xs text-stone-500">Request items from central custodial stock</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsRequestSupplyOpen(false)}
                className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 hover:bg-stone-200 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Helper IIFE for modal validation logic */}
            {(() => {
              const selectedSupplyItem = supplies.find(s => s.id === requestForm.supplyId);
              const reqQtyVal = Number(requestForm.requestedQuantity) || 0;
              const isExceedingStock = selectedSupplyItem ? reqQtyVal > selectedSupplyItem.quantity : false;
              const isOutOfStock = selectedSupplyItem ? selectedSupplyItem.quantity === 0 : false;
              const isFormDisabled = isExceedingStock || isOutOfStock || reqQtyVal <= 0 || !requestForm.supplyId;

              return (
                <form onSubmit={handleSaveRequest} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Select Supply Item *
                    </label>
                    <CustomSelect
                      value={requestForm.supplyId}
                      onChange={(val) => setRequestForm({ ...requestForm, supplyId: val })}
                      options={supplies.map(s => ({
                        value: s.id,
                        label: `${s.name} (${s.quantity} ${s.unit} in stock)`
                      }))}
                      placeholder="-- Select Item --"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-bold text-stone-700">
                          Requested Quantity *
                        </label>
                        {selectedSupplyItem && (
                          <span className={`text-[11px] font-bold ${isExceedingStock ? 'text-rose-600' : 'text-stone-500'}`}>
                            Max: {selectedSupplyItem.quantity} {selectedSupplyItem.unit}
                          </span>
                        )}
                      </div>
                      <input
                        type="number"
                        min="1"
                        max={selectedSupplyItem ? selectedSupplyItem.quantity : undefined}
                        required
                        value={requestForm.requestedQuantity}
                        onChange={(e) => setRequestForm({ ...requestForm, requestedQuantity: e.target.value })}
                        className={`w-full px-3.5 py-2 text-xs border rounded-xl focus:outline-none focus:ring-2 transition-colors ${
                          isExceedingStock
                            ? 'border-rose-400 bg-rose-50 text-rose-900 focus:ring-rose-500 font-bold'
                            : 'border-stone-300 focus:ring-[#4C0519]'
                        }`}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Priority Level
                      </label>
                      <select
                        value={requestForm.priority}
                        onChange={(e) => setRequestForm({ ...requestForm, priority: e.target.value as any })}
                        className="w-full px-3 py-2 text-xs border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4C0519]"
                      >
                        <option value="low">Low Priority</option>
                        <option value="medium">Medium Priority</option>
                        <option value="high">High Priority</option>
                        <option value="urgent">Urgent</option>
                      </select>
                    </div>
                  </div>

                  {/* Quantity Exceed Warning Box */}
                  {selectedSupplyItem && isExceedingStock && (
                    <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-xs font-medium flex items-start space-x-2.5 animate-in fade-in">
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-extrabold text-rose-900">Quantity Exceeds Available Stock</p>
                        <p className="text-[11px] text-rose-700 mt-0.5 leading-relaxed">
                          You requested <strong>{reqQtyVal} {selectedSupplyItem.unit}</strong>, but only <strong>{selectedSupplyItem.quantity} {selectedSupplyItem.unit}</strong> {selectedSupplyItem.quantity === 1 ? 'is' : 'are'} currently available in stock. Please lower your request to {selectedSupplyItem.quantity} or fewer units.
                        </p>
                      </div>
                    </div>
                  )}

                  {selectedSupplyItem && isOutOfStock && (
                    <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl text-xs font-medium flex items-start space-x-2.5 animate-in fade-in">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-extrabold text-amber-900">Item Out of Stock</p>
                        <p className="text-[11px] text-amber-700 mt-0.5 leading-relaxed">
                          This supply item is completely out of stock (0 {selectedSupplyItem.unit} available). You cannot submit a request until stock is replenished by an administrator.
                        </p>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Destination Room / Zone
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Science Wing Lab 104, East Restrooms"
                      value={requestForm.roomOrZone}
                      onChange={(e) => setRequestForm({ ...requestForm, roomOrZone: e.target.value })}
                      className="w-full px-3.5 py-2 text-xs border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4C0519]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Reason for Request / Usage Purpose
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Explain why supplies are needed for today's sanitation tasks..."
                      value={requestForm.reason}
                      onChange={(e) => setRequestForm({ ...requestForm, reason: e.target.value })}
                      className="w-full px-3.5 py-2 text-xs border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4C0519]"
                    />
                  </div>

                  <div className="flex items-center justify-end space-x-3 pt-4 border-t border-stone-100">
                    <button
                      type="button"
                      onClick={() => setIsRequestSupplyOpen(false)}
                      className="px-4 py-2.5 rounded-xl border border-stone-300 text-stone-700 font-bold text-xs hover:bg-stone-100 cursor-pointer transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isFormDisabled}
                      className={`px-5 py-2.5 rounded-xl font-extrabold text-xs shadow transition-all flex items-center space-x-1.5 ${
                        isFormDisabled
                          ? 'bg-stone-200 text-stone-400 border border-stone-300 cursor-not-allowed shadow-none'
                          : 'bg-[#4C0519] hover:bg-[#6B0D28] text-amber-300 cursor-pointer'
                      }`}
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Request</span>
                    </button>
                  </div>
                </form>
              );
            })()}
          </div>
        </div>
      )}

      {/* MODAL 3: Confirm Delete Supply Modal */}
      {deletingSupplyItem && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-stone-200 space-y-5 animate-in zoom-in-95">
            <div className="flex items-center space-x-3 text-rose-600">
              <div className="w-11 h-11 rounded-2xl bg-rose-100 flex items-center justify-center shrink-0">
                <Trash2 className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-stone-900">
                  Delete Supply Item?
                </h3>
                <p className="text-xs text-stone-500">Remove item from inventory catalog</p>
              </div>
            </div>

            <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-1 text-xs">
              <p className="font-bold text-stone-800 text-sm">{deletingSupplyItem.name}</p>
              <p className="text-stone-500">
                Category: {deletingSupplyItem.category} • Quantity: {deletingSupplyItem.quantity} {deletingSupplyItem.unit}
              </p>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              Are you sure you want to delete this supply item? Any historical requests for this item will remain in the log, but it will no longer be available for future requests or restocking.
            </p>

            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setDeletingSupplyItem(null)}
                className="px-4 py-2.5 rounded-xl border border-stone-300 text-stone-700 font-bold text-xs hover:bg-stone-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteSupply}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs shadow-md transition-colors flex items-center space-x-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete Item</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
