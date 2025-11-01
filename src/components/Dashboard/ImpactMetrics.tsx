import { Package, TrendingUp, Droplets, TreeDeciduous } from 'lucide-react';

interface ImpactMetricsProps {
  itemsRecycled: number;
  totalWeight: number;
  co2Saved: number;
  treesSaved: number;
}

export default function ImpactMetrics({ itemsRecycled, totalWeight, co2Saved, treesSaved }: ImpactMetricsProps) {
  const metrics = [
    {
      icon: Package,
      value: itemsRecycled,
      label: 'Items Recycled',
      color: 'from-blue-400 to-blue-500',
      bgColor: 'bg-blue-50',
    },
    {
      icon: TrendingUp,
      value: `${totalWeight.toFixed(1)} kg`,
      label: 'Total Weight',
      color: 'from-teal-400 to-teal-500',
      bgColor: 'bg-teal-50',
    },
    {
      icon: Droplets,
      value: `${co2Saved.toFixed(1)} kg`,
      label: 'CO₂ Saved',
      color: 'from-cyan-400 to-cyan-500',
      bgColor: 'bg-cyan-50',
    },
    {
      icon: TreeDeciduous,
      value: treesSaved,
      label: 'Trees Saved',
      color: 'from-emerald-400 to-emerald-500',
      bgColor: 'bg-emerald-50',
    },
  ];

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Impact</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className={`inline-flex items-center justify-center w-12 h-12 ${metric.bgColor} rounded-lg mb-4`}>
                <Icon className={`w-6 h-6 bg-gradient-to-br ${metric.color} bg-clip-text text-transparent`} strokeWidth={2.5} />
              </div>
              <p className="text-3xl font-bold text-gray-900 mb-1">{metric.value}</p>
              <p className="text-sm text-gray-600">{metric.label}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
