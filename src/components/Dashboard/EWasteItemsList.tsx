import { Package, Trash2, Clock, CheckCircle } from 'lucide-react';

interface EWasteItem {
  id: string;
  item_name?: string | null;
  description?: string | null;
  category_id?: string | null;
  quantity?: number | null;
  condition?: string | null;
  weight_kg?: number | null;
  status?: string | null;
}

interface EWasteCategory {
  id: string;
  name: string;
}

interface EWasteItemsListProps {
  items: EWasteItem[];
  categories: EWasteCategory[];
  onDelete: (id: string) => void;
}

export default function EWasteItemsList({
  items,
  categories,
  onDelete,
}: EWasteItemsListProps) {
  const getCategoryName = (categoryId: string | null | undefined) => {
    return categories.find((c) => c.id === categoryId)?.name || 'Unknown';
  };

  const getStatusColor = (status: string | null | undefined) => {
    switch (status) {
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Collected':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Recycled':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string | null | undefined) => {
    switch (status) {
      case 'Pending':
        return <Clock className="w-3 h-3" />;
      case 'Collected':
      case 'Recycled':
        return <CheckCircle className="w-3 h-3" />;
      default:
        return null;
    }
  };

  if (!items || items.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
          <Package className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No items yet</h3>
        <p className="text-gray-600">Start by adding your first e-waste item</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {['Item', 'Category', 'Quantity', 'Condition', 'Weight', 'Status', 'Actions'].map(
                (header) => (
                  <th
                    key={header}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {header}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">
                    {item.item_name || 'Unnamed'}
                  </div>
                  {item.description && (
                    <div className="text-sm text-gray-500 truncate max-w-xs">
                      {item.description}
                    </div>
                  )}
                </td>

                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {getCategoryName(item.category_id)}
                  </div>
                </td>

                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {item.quantity || '-'}
                  </div>
                </td>

                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {item.condition || '-'}
                  </div>
                </td>

                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {item.weight_kg ? `${item.weight_kg} kg` : '-'}
                  </div>
                </td>

                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                      item.status
                    )}`}
                  >
                    {getStatusIcon(item.status)}
                    <span>{item.status || 'Unknown'}</span>
                  </span>
                </td>

                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button
                    onClick={() => onDelete(item.id)}
                    className="text-red-600 hover:text-red-900 transition-colors"
                    title="Delete item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
