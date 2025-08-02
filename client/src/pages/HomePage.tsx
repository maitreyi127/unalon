import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import type { Activity, User } from '@shared/schema';

interface ActivityWithHost extends Activity {
  host: User | null;
}

type FilterType = 'location' | 'time' | 'activity' | 'sort';
type SortOption = 'date' | 'popularity' | 'spots';

export default function HomePage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeFilter, setActiveFilter] = useState<FilterType | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('date');
  const [locationFilter, setLocationFilter] = useState<string>('');
  const [timeFilter, setTimeFilter] = useState<string>('');
  const [activityFilter, setActivityFilter] = useState<string>('');

  const { data: activities = [], isLoading } = useQuery<ActivityWithHost[]>({
    queryKey: ['/api/activities'],
  });

  // Filter and sort activities
  const filteredAndSortedActivities = activities
    .filter(activity => {
      if (locationFilter && !activity.location.toLowerCase().includes(locationFilter.toLowerCase())) {
        return false;
      }
      if (activityFilter && !activity.title.toLowerCase().includes(activityFilter.toLowerCase())) {
        return false;
      }
      if (timeFilter === 'today') {
        const today = new Date();
        const activityDate = new Date(activity.datetime);
        return activityDate.toDateString() === today.toDateString();
      }
      if (timeFilter === 'tomorrow') {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const activityDate = new Date(activity.datetime);
        return activityDate.toDateString() === tomorrow.toDateString();
      }
      if (timeFilter === 'week') {
        const weekFromNow = new Date();
        weekFromNow.setDate(weekFromNow.getDate() + 7);
        const activityDate = new Date(activity.datetime);
        return activityDate <= weekFromNow;
      }
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(a.datetime).getTime() - new Date(b.datetime).getTime();
        case 'popularity':
          return (b.currentParticipants || 0) - (a.currentParticipants || 0);
        case 'spots':
          return (a.maxParticipants - (a.currentParticipants || 0)) - (b.maxParticipants - (b.currentParticipants || 0));
        default:
          return 0;
      }
    });

  const handleFilterClick = (filterType: FilterType) => {
    setActiveFilter(activeFilter === filterType ? null : filterType);
  };

  const clearFilters = () => {
    setLocationFilter('');
    setTimeFilter('');
    setActivityFilter('');
    setSortBy('date');
    setActiveFilter(null);
  };

  const requestToJoinMutation = useMutation({
    mutationFn: async (activityId: string) => {
      const response = await apiRequest('POST', `/api/activities/${activityId}/request`);
      return await response.json();
    },
    onSuccess: () => {
      toast({ title: "Request sent!", description: "The host will review your request." });
      queryClient.invalidateQueries({ queryKey: ['/api/activities'] });
    },
    onError: (error: any) => {
      toast({ 
        title: "Request failed", 
        description: error.message || "Could not send request",
        variant: "destructive" 
      });
    },
  });

  const formatDateTime = (datetime: string | Date) => {
    const date = new Date(datetime);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const activityDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    let dayLabel = '';
    if (activityDate.getTime() === today.getTime()) {
      dayLabel = 'Today';
    } else if (activityDate.getTime() === tomorrow.getTime()) {
      dayLabel = 'Tomorrow';
    } else {
      dayLabel = date.toLocaleDateString('en-US', { weekday: 'long' });
    }

    const timeLabel = date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });

    return `${dayLabel}, ${timeLabel}`;
  };

  if (isLoading) {
    return (
      <div className="p-4 overflow-y-auto bg-unalon-50">
        <div className="space-y-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl p-4 border border-unalon-200 animate-pulse shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="h-6 bg-unalon-200 rounded mb-2"></div>
                  <div className="h-4 bg-unalon-200 rounded mb-2 w-3/4"></div>
                  <div className="h-4 bg-unalon-200 rounded w-1/2"></div>
                </div>
                <div className="w-24 h-24 bg-unalon-200 rounded-xl ml-4"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 overflow-y-auto bg-unalon-50 min-h-screen">
      {/* Filter Buttons */}
      <div className="flex space-x-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
        <button 
          onClick={() => handleFilterClick('location')}
          className={`px-4 py-2 rounded-full whitespace-nowrap transition-all duration-200 border ${
            activeFilter === 'location' 
              ? 'bg-unalon-500 text-white border-unalon-500' 
              : 'bg-white text-unalon-700 border-unalon-300 hover:bg-unalon-100'
          }`}
        >
          Location
        </button>
        <button 
          onClick={() => handleFilterClick('time')}
          className={`px-4 py-2 rounded-full whitespace-nowrap transition-all duration-200 border ${
            activeFilter === 'time' 
              ? 'bg-unalon-500 text-white border-unalon-500' 
              : 'bg-white text-unalon-700 border-unalon-300 hover:bg-unalon-100'
          }`}
        >
          Time
        </button>
        <button 
          onClick={() => handleFilterClick('activity')}
          className={`px-4 py-2 rounded-full whitespace-nowrap transition-all duration-200 border ${
            activeFilter === 'activity' 
              ? 'bg-unalon-500 text-white border-unalon-500' 
              : 'bg-white text-unalon-700 border-unalon-300 hover:bg-unalon-100'
          }`}
        >
          Activity
        </button>
        <button 
          onClick={() => handleFilterClick('sort')}
          className={`flex items-center space-x-1 px-4 py-2 rounded-full whitespace-nowrap transition-all duration-200 border ${
            activeFilter === 'sort' 
              ? 'bg-unalon-500 text-white border-unalon-500' 
              : 'bg-white text-unalon-700 border-unalon-300 hover:bg-unalon-100'
          }`}
        >
          <span className="material-icons text-sm">sort</span>
          <span className="font-medium">Sort by</span>
          <span className="material-icons text-sm">expand_more</span>
        </button>
        {(locationFilter || timeFilter || activityFilter || sortBy !== 'date') && (
          <button 
            onClick={clearFilters}
            className="px-3 py-2 rounded-full text-sm bg-unalon-accent-400 text-white border border-unalon-accent-400 hover:bg-unalon-accent-500 transition-all duration-200"
          >
            Clear
          </button>
        )}
      </div>

      {/* Filter Dropdowns */}
      {activeFilter === 'location' && (
        <div className="mb-4 p-4 bg-white rounded-xl border border-unalon-200 shadow-sm">
          <input 
            type="text"
            placeholder="Search location..."
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="w-full px-3 py-2 border border-unalon-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-unalon-400"
          />
        </div>
      )}

      {activeFilter === 'time' && (
        <div className="mb-4 p-4 bg-white rounded-xl border border-unalon-200 shadow-sm">
          <div className="grid grid-cols-2 gap-2">
            {[
              { value: '', label: 'Any time' },
              { value: 'today', label: 'Today' },
              { value: 'tomorrow', label: 'Tomorrow' },
              { value: 'week', label: 'This week' }
            ].map(option => (
              <button
                key={option.value}
                onClick={() => setTimeFilter(option.value)}
                className={`px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                  timeFilter === option.value
                    ? 'bg-unalon-500 text-white'
                    : 'bg-unalon-100 text-unalon-700 hover:bg-unalon-200'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {activeFilter === 'activity' && (
        <div className="mb-4 p-4 bg-white rounded-xl border border-unalon-200 shadow-sm">
          <input 
            type="text"
            placeholder="Search activity type..."
            value={activityFilter}
            onChange={(e) => setActivityFilter(e.target.value)}
            className="w-full px-3 py-2 border border-unalon-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-unalon-400"
          />
        </div>
      )}

      {activeFilter === 'sort' && (
        <div className="mb-4 p-4 bg-white rounded-xl border border-unalon-200 shadow-sm">
          <div className="space-y-2">
            {[
              { value: 'date', label: 'By date' },
              { value: 'popularity', label: 'By popularity' },
              { value: 'spots', label: 'By available spots' }
            ].map(option => (
              <button
                key={option.value}
                onClick={() => setSortBy(option.value as SortOption)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                  sortBy === option.value
                    ? 'bg-unalon-500 text-white'
                    : 'bg-unalon-100 text-unalon-700 hover:bg-unalon-200'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Subtle Story-Style Ads integrated between content */}

      {/* Activity Cards with integrated story-style ads */}
      <div className="space-y-6">
        {filteredAndSortedActivities.map((activity, index) => (
          <div key={`activity-${activity.id}`}>
            {/* Insert story-style ad after every 2nd activity */}
            {index > 0 && index % 2 === 0 && (
              <div className="bg-unalon-50 border border-unalon-200 rounded-xl p-4 mb-6 shadow-sm">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-gradient-to-br from-unalon-300 to-unalon-400 rounded-full flex items-center justify-center">
                        <span className="material-icons text-sm text-unalon-700">
                          {index === 2 ? 'park' : index === 4 ? 'local_cafe' : 'palette'}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-unalon-800">
                          {index === 2 ? 'Golden Gate Park' : index === 4 ? 'Tartine Bakery' : 'Creativity Explored'}
                        </p>
                        <p className="text-xs text-unalon-500 italic flex items-center gap-1">
                          <span className="material-icons text-xs">star</span>
                          Sponsored
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-unalon-600 mb-2">
                      {index === 2 
                        ? '✨ Perfect spot for outdoor activities and peaceful moments' 
                        : index === 4 
                        ? '☕ Artisanal pastries that bring people together' 
                        : '🎨 Unique art-filled space for creative gatherings'
                      }
                    </p>
                    <button className="text-xs bg-white border border-unalon-300 px-3 py-1 rounded-full text-unalon-700 hover:bg-unalon-100 transition-colors">
                      Learn more
                    </button>
                  </div>
                </div>
              </div>
            )}
            <div className="bg-white rounded-2xl shadow-sm p-4 border border-unalon-200 hover:shadow-md transition-shadow duration-200">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h2 className="text-lg font-bold text-unalon-800">{activity.title}</h2>
                <p className="text-sm text-unalon-600 mb-1">{activity.description}</p>
                <p className="text-sm text-unalon-500 mt-1">
                  {formatDateTime(activity.datetime)} · {activity.location}
                </p>
              </div>
              <img 
                alt={`${activity.title} activity`}
                className="w-24 h-24 rounded-xl object-cover ml-4 flex-shrink-0 border border-unalon-200" 
                src={activity.image || "https://images.unsplash.com/photo-1511920170104-daa98f68f26b?auto=format&fit=crop&w=400&h=400"}
              />
            </div>

            {/* Vibes */}
            {activity.vibes && activity.vibes.length > 0 && (
              <div className="flex space-x-2 my-4 overflow-x-auto scrollbar-hide">
                {activity.vibes.map((vibe, index) => (
                  <span key={index} className="bg-unalon-100 text-unalon-600 text-sm px-3 py-1 rounded-full border border-unalon-200">
                    {vibe}
                  </span>
                ))}
              </div>
            )}

            {/* Host and participants */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <img 
                  alt={`${activity.host?.name} profile`}
                  className="w-10 h-10 rounded-full object-cover border-2 border-unalon-200" 
                  src={activity.host?.avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&h=400"}
                />
                <div className="ml-3">
                  <p className="font-semibold text-unalon-800">
                    Hosted by {activity.host?.name || 'Unknown'}
                  </p>
                  <p className="text-sm text-unalon-600">
                    {Math.max(0, activity.maxParticipants - (activity.currentParticipants || 0))} spots open
                  </p>
                </div>
              </div>
              
              {/* Participant avatars */}
              <div className="flex -space-x-2">
                {[1, 2, 3].slice(0, Math.min(3, activity.currentParticipants || 0)).map((i) => (
                  <div 
                    key={i}
                    className="w-6 h-6 rounded-full border-2 border-white bg-unalon-300"
                  ></div>
                ))}
              </div>
            </div>

            <button 
              onClick={() => requestToJoinMutation.mutate(activity.id)}
              disabled={requestToJoinMutation.isPending || (activity.userRequested ?? false)}
              className={`w-full font-semibold py-3 rounded-xl mt-4 transition-colors duration-200 active:scale-95 transition-transform duration-100 ease-out shadow-sm ${
                (activity.userRequested ?? false)
                  ? 'bg-green-500 text-white cursor-not-allowed'
                  : 'bg-unalon-accent-400 text-white hover:bg-unalon-accent-500 active:bg-unalon-accent-600 disabled:opacity-50'
              }`}
            >
              {requestToJoinMutation.isPending ? 'Sending...' : 
               (activity.userRequested ?? false) ? 'Requested' : 'Request to Join'}
            </button>
            </div>
          </div>
        ))}

        {filteredAndSortedActivities.length === 0 && activities.length > 0 && (
          <div className="text-center py-12">
            <p className="text-unalon-700 text-lg">No activities match your filters</p>
            <p className="text-unalon-500 text-sm mt-1">Try adjusting your search criteria</p>
            <button
              onClick={clearFilters}
              className="mt-4 px-6 py-2 bg-unalon-accent-400 text-white rounded-lg hover:bg-unalon-accent-500 transition-colors duration-200"
            >
              Clear filters
            </button>
          </div>
        )}

        {activities.length === 0 && (
          <div className="text-center py-12">
            <p className="text-unalon-700 text-lg">No activities available</p>
            <p className="text-unalon-500 text-sm mt-1">Check back later for new activities!</p>
          </div>
        )}
      </div>
    </div>
  );
}
