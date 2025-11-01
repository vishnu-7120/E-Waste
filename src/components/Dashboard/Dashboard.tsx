import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import Header from './Header';
import ImpactMetrics from './ImpactMetrics';
import EWasteItemsList from './EWasteItemsList';
import RecyclingCentersList from './RecyclingCentersList';
import AddItemModal from './AddItemModal';

// ==================== TYPES ====================
type EWasteItem = {
  id: string;
  user_id: string;
  category_id: string;
  weight_kg: number;
  created_at: string;
  [key: string]: any;
};

type EWasteCategory = {
  id: string;
  name: string;
  co2_per_kg?: number;
  [key: string]: any;
};

type RecyclingCenter = {
  id: string;
  name: string;
  address?: string;
  [key: string]: any;
};

// ==================== MAIN COMPONENT ====================
export default function Dashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'items' | 'centers'>('items');
  const [items, setItems] = useState<EWasteItem[]>([]);
  const [categories, setCategories] = useState<EWasteCategory[]>([]);
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // ==================== DATA LOADING ====================
  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const loadData = async () => {
    try {
      setLoading(true);

      const [itemsRes, categoriesRes, centersRes] = await Promise.all([
        supabase
          .from('ewaste_items')
          .select('*')
          .eq('user_id', user?.id || '')
          .order('created_at', { ascending: false }),
        supabase.from('ewaste_categories').select('*').order('name'),
        supabase.from('recycling_centers').select('*').order('name'),
      ]);

      if (itemsRes.error) throw itemsRes.error;
      if (categoriesRes.error) throw categoriesRes.error;
      if (centersRes.error) throw centersRes.error;

      setItems(itemsRes.data || []);
      setCategories(categoriesRes.data || []);
      setCenters(centersRes.data || []);
    } catch (error: any) {
      console.error('❌ Error loading data:', error.message);
    } finally {
      setLoading(false);
    }
  };

  // ==================== HANDLERS ====================
  const handleAddItem = async (itemData: any) => {
    if (!user) {
      alert('You must be logged in to add items.');
      return;
    }

    const { error } = await supabase.from('ewaste_items').insert([
      {
        ...itemData,
        user_id: user.id,
      },
    ]);

    if (error) {
      console.error('❌ Error adding item:', error.message);
      alert('Failed to add item.');
      return;
    }

    await loadData();
    setIsAddModalOpen(false);
  };

  const handleDeleteItem = async (id: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;

    const { error } = await supabase.from('ewaste_items').delete().eq('id', id);
    if (error) {
      console.error('❌ Error deleting item:', error.message);
    } else {
      await loadData();
    }
  };

  // ==================== METRICS ====================
  const calculateImpact = () => {
    const totalWeight = items.reduce((sum, item) => sum + (item.weight_kg || 0), 0);
    const co2Saved = items.reduce((sum, item) => {
      const category = categories.find((c) => c.id === item.category_id);
      return sum + (item.weight_kg || 0) * (category?.co2_per_kg || 2.5);
    }, 0);
    const treesSaved = Math.floor(co2Saved / 20);
    return { itemsRecycled: items.length, totalWeight, co2Saved, treesSaved };
  };

  const impact = calculateImpact();

  // ==================== UI ====================
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ImpactMetrics {...impact} />

        {/* Tabs + Add Button */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <div className="flex space-x-2 mb-4 sm:mb-0">
            <button
              onClick={() => setActiveTab('items')}
              className={`px-6 py-2.5 rounded-lg font-medium ${
                activeTab === 'items'
                  ? 'bg-gradient-to-r from-teal-500 to-emerald-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              My E-Waste Items
            </button>
            <button
              onClick={() => setActiveTab('centers')}
              className={`px-6 py-2.5 rounded-lg font-medium ${
                activeTab === 'centers'
                  ? 'bg-gradient-to-r from-teal-500 to-emerald-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              Recycling Centers
            </button>
          </div>

          {activeTab === 'items' && (
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-emerald-600 text-white px-6 py-2.5 rounded-lg font-medium hover:from-teal-600 hover:to-emerald-700"
            >
              <Plus className="w-5 h-5" />
              <span>Add E-Waste Item</span>
            </button>
          )}
        </div>

        {/* Content */}
        {activeTab === 'items' ? (
          <EWasteItemsList items={items} categories={categories} onDelete={handleDeleteItem} />
        ) : (
          <RecyclingCentersList centers={centers.map((c) => ({ ...c, address: c.address ?? '' }))} />
        )}
      </main>

      {/* Add Modal */}
      <AddItemModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        categories={categories}
        onAdd={handleAddItem}
      />
    </div>
  );
}
