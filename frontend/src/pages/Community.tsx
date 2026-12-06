import { MapPin, Camera, Map as MapIcon, Users, Eye, Target } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Community() {
  return (
    <div className="bg-white min-h-[calc(100vh-3.5rem)] px-4 py-4 md:px-6 md:py-6">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Location prompt */}
        <div className="w-full bg-gray-50/50 border border-border rounded-[20px] p-10 flex flex-col items-center justify-center text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 bg-primary-pale rounded-full flex items-center justify-center mb-2">
            <MapPin className="w-6 h-6 text-primary" />
          </div>
          <h2 className="text-xl font-bold text-text-primary">Set your location</h2>
          <p className="text-text-secondary">
            Enable location or select a city to see civic activity near you.
          </p>
        </div>

        {/* Take Action section */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-text-primary">Take Action</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link to="/report/new" className="flex items-center gap-4 p-5 rounded-[18px] border border-border bg-white hover:bg-gray-50 transition-colors">
              <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center shrink-0">
                <Camera className="w-6 h-6 text-white" />
              </div>
              <div>
                <h4 className="font-semibold text-text-primary">Report Issue</h4>
                <p className="text-sm text-text-secondary">Snap & report nearby</p>
              </div>
            </Link>

            <Link to="/map" className="flex items-center gap-4 p-5 rounded-[18px] border border-border bg-white hover:bg-gray-50 transition-colors">
              <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center shrink-0">
                <MapIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h4 className="font-semibold text-text-primary">View Map</h4>
                <p className="text-sm text-text-secondary">See hotspots nearby</p>
              </div>
            </Link>

            <Link to="/community" className="flex items-center gap-4 p-5 rounded-[18px] border border-border bg-white hover:bg-gray-50 transition-colors">
              <div className="w-12 h-12 rounded-full bg-purple-500 flex items-center justify-center shrink-0">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h4 className="font-semibold text-text-primary">Join a Group</h4>
                <p className="text-sm text-text-secondary">Coordinate action</p>
              </div>
            </Link>

            <Link to="/feed" className="flex items-center gap-4 p-5 rounded-[18px] border border-border bg-white hover:bg-gray-50 transition-colors">
              <div className="w-12 h-12 rounded-full bg-orange-500 flex items-center justify-center shrink-0">
                <Eye className="w-6 h-6 text-white" />
              </div>
              <div>
                <h4 className="font-semibold text-text-primary">Browse Issues</h4>
                <p className="text-sm text-text-secondary">Nearby issues</p>
              </div>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}