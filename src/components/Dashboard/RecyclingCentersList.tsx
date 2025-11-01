import { MapPin, Phone, Mail } from 'lucide-react';

interface RecyclingCenter {
  id: string | number;
  name: string;
  address: string;
  city?: string | null;
  phone?: string | null;
  email?: string | null;
}

interface RecyclingCentersListProps {
  centers: RecyclingCenter[];
}

export default function RecyclingCentersList({ centers }: RecyclingCentersListProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {centers.map((center) => (
        <div
          key={center.id}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">{center.name}</h3>

          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <MapPin className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm text-gray-900">{center.address}</p>
                <p className="text-sm text-gray-600">{center.city}</p>
              </div>
            </div>

            {center.phone && (
              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <a
                  href={`tel:${center.phone}`}
                  className="text-sm text-teal-600 hover:text-teal-700 transition-colors"
                >
                  {center.phone}
                </a>
              </div>
            )}

            {center.email && (
              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <a
                  href={`mailto:${center.email}`}
                  className="text-sm text-teal-600 hover:text-teal-700 transition-colors truncate"
                >
                  {center.email}
                </a>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
