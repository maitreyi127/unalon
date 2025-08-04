import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useSearch } from '@/context/SearchContext';
import { useLocation } from 'wouter';
import { useState, useEffect } from 'react';
import type { Activity, User } from '@shared/schema';
import { getRequestedActivities, addRequestedActivity, isActivityRequested as checkActivityRequested } from '@/lib/requestedActivities';

interface ActivityWithHost extends Activity {
  host: User | null;
  participants?: User[];
}

type FilterType = 'hobbies' | 'filter' | 'sort';
type HobbyType = 'hiking' | 'studying' | 'coffee' | 'sports' | 'photography' | 'art' | 'food' | 'travel';
type FilterOption = 'today' | 'tomorrow' | 'week' | 'distance' | 'location';
type SortOption = 'date' | 'popularity' | 'spots';

export default function HomePage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { searchQuery } = useSearch();
  const [, setLocation] = useLocation();
  const [activeFilter, setActiveFilter] = useState<FilterType | null>(null);
  const [selectedHobby, setSelectedHobby] = useState<HobbyType | null>(null);
  const [filterOption, setFilterOption] = useState<FilterOption | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('date');
  const [distanceFilter, setDistanceFilter] = useState<string>('');
  const [locationFilter, setLocationFilter] = useState<string>('');
  const [showAttendeesDropdown, setShowAttendeesDropdown] = useState<string | null>(null);
  const [requestedActivities, setRequestedActivities] = useState<Set<string>>(new Set());

  // Load requested activities from localStorage on mount
  useEffect(() => {
    setRequestedActivities(getRequestedActivities());
  }, []);

  const { data: apiActivities = [], isLoading } = useQuery<ActivityWithHost[]>({
    queryKey: ['/api/activities'],
  });

  // Use only API activities for consistent data
  const displayActivities = apiActivities;

  // Request to join mutation
  const requestToJoinMutation = useMutation({
    mutationFn: async (activityId: string) => {
      const response = await apiRequest('POST', `/api/activities/${activityId}/request`);
      return await response.json();
    },
    onSuccess: (data, activityId) => {
      addRequestedActivity(activityId);
      setRequestedActivities(prev => new Set(prev).add(activityId));
      queryClient.invalidateQueries({ queryKey: ['/api/activities'] });
      toast({ title: "Request sent!", description: "The host will review your request." });
    },
    onError: (error: any, activityId) => {
      const errorMessage = error.message || "Could not send request";
      
      if (errorMessage.toLowerCase().includes("already participating") || 
          errorMessage.toLowerCase().includes("already")) {
        addRequestedActivity(activityId);
        setRequestedActivities(prev => new Set(prev).add(activityId));
        toast({ title: "Already joined!", description: "You're already part of this activity." });
      } else {
        toast({ 
          title: "Request failed", 
          description: errorMessage,
          variant: "destructive" 
        });
      }
    },
  });

  // Filter and sort activities
  const filteredAndSortedActivities = displayActivities
    .filter(activity => {
      // Search filter
      if (searchQuery) {
        const searchText = searchQuery.toLowerCase();
        const activityText = `${activity.title} ${activity.description} ${activity.location}`.toLowerCase();
        if (!activityText.includes(searchText)) {
          return false;
        }
      }

      // Hobby filter
      if (selectedHobby) {
        const hobbyKeywords = {
          reading: ['book', 'reading', 'study', 'library', 'cafe', 'literary', 'poetry', 'novel', 'literature'],
          studying: ['study', 'academic', 'library', 'cafe', 'coffee'],
          coffee: ['coffee', 'cafe', 'roastery', 'espresso'],
          sports: ['sport', 'fitness', 'gym', 'running', 'basketball'],
          hiking: ['hiking', 'adventure', 'outdoor', 'trail', 'mountain'],
          photography: ['photography', 'photo', 'camera', 'picture', 'image'],
          music: ['music', 'concert', 'band', 'guitar', 'piano', 'jazz', 'karaoke', 'song', 'singing'],
          art: ['art', 'painting', 'gallery', 'museum', 'creative'],
          food: ['food', 'restaurant', 'cooking', 'dining', 'lunch'],
          travel: ['travel', 'explore', 'trip', 'journey']
        };
        
        const keywords = hobbyKeywords[selectedHobby] || [];
        const activityText = `${activity.title} ${activity.description} ${activity.location}`.toLowerCase();
        const vibesText = activity.vibes ? activity.vibes.join(' ').toLowerCase() : '';
        const fullText = `${activityText} ${vibesText}`;
        
        if (!keywords.some(keyword => fullText.includes(keyword))) {
          return false;
        }
      }

      // Date filter
      if (filterOption === 'today') {
        const today = new Date();
        const activityDate = new Date(activity.datetime);
        if (activityDate.toDateString() !== today.toDateString()) {
          return false;
        }
      } else if (filterOption === 'tomorrow') {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const activityDate = new Date(activity.datetime);
        if (activityDate.toDateString() !== tomorrow.toDateString()) {
          return false;
        }
      } else if (filterOption === 'week') {
        const weekFromNow = new Date();
        weekFromNow.setDate(weekFromNow.getDate() + 7);
        const activityDate = new Date(activity.datetime);
        if (activityDate > weekFromNow) {
          return false;
        }
      }

      // Location filter
      if (locationFilter && !activity.location.toLowerCase().includes(locationFilter.toLowerCase())) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(a.datetime).getTime() - new Date(b.datetime).getTime();
      } else if (sortBy === 'popularity') {
        return (b.currentParticipants || 0) - (a.currentParticipants || 0);
      } else if (sortBy === 'spots') {
        const aSpotsLeft = a.maxParticipants - (a.currentParticipants || 0);
        const bSpotsLeft = b.maxParticipants - (b.currentParticipants || 0);
        return bSpotsLeft - aSpotsLeft;
      }
      return 0;
    });

  const handleRequestToJoin = (activityId: string) => {
    if (!requestToJoinMutation.isPending && !checkActivityRequested(activityId)) {
      requestToJoinMutation.mutate(activityId);
    }
  };

  const clearAllFilters = () => {
    setSelectedHobby(null);
    setFilterOption(null);
    setDistanceFilter('');
    setLocationFilter('');
    setActiveFilter(null);
  };

  const openActivityDetails = (activity: ActivityWithHost) => {
    const eventData = encodeURIComponent(JSON.stringify(activity));
    setLocation(`/event/${activity.id}?data=${eventData}`);
  };

  const formatDateTime = (datetime: Date | string) => {
    const date = datetime instanceof Date ? datetime : new Date(datetime);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    }) + ', ' + date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto bg-white min-h-screen">
        <div className="flex items-center justify-center p-8">
          <div className="text-center">
            <h2 className="text-4xl font-black text-black mb-2 unalon-logo">unalon</h2>
            <p className="text-gray-600">Loading activities...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen">
      {/* Header */}
      <header className="flex items-center justify-between p-4 bg-white border-b border-unalon-200">
        <h1 className="text-2xl font-black text-black unalon-logo">unalon</h1>
      </header>

      {/* Filter Buttons */}
      <div className="flex justify-center space-x-4 p-4 bg-white border-b border-unalon-100">
        <button
          onClick={() => setActiveFilter(activeFilter === 'hobbies' ? null : 'hobbies')}
          className={`flex items-center px-3 py-2 rounded-full text-sm font-medium transition-colors ${
            activeFilter === 'hobbies' || selectedHobby
              ? 'bg-unalon-600 text-white' 
              : 'bg-unalon-100 text-unalon-700 hover:bg-unalon-200'
          }`}
        >
          <span className="material-icons text-sm mr-1">interests</span>
          Hobbies
        </button>
        <button
          onClick={() => setActiveFilter(activeFilter === 'filter' ? null : 'filter')}
          className={`flex items-center px-3 py-2 rounded-full text-sm font-medium transition-colors ${
            activeFilter === 'filter' || filterOption || locationFilter
              ? 'bg-unalon-600 text-white' 
              : 'bg-unalon-100 text-unalon-700 hover:bg-unalon-200'
          }`}
        >
          <span className="material-icons text-sm mr-1">filter_list</span>
          Filter
        </button>
        <button
          onClick={() => setActiveFilter(activeFilter === 'sort' ? null : 'sort')}
          className={`flex items-center px-3 py-2 rounded-full text-sm font-medium transition-colors ${
            activeFilter === 'sort' || sortBy !== 'date'
              ? 'bg-unalon-600 text-white' 
              : 'bg-unalon-100 text-unalon-700 hover:bg-unalon-200'
          }`}
        >
          <span className="material-icons text-sm mr-1">sort</span>
          Sort
        </button>
      </div>

      {/* Hobby Filter Options */}
      {activeFilter === 'hobbies' && (
        <div className="p-4 bg-unalon-50 border-b border-unalon-100">
          <h3 className="text-sm font-medium text-unalon-900 mb-3">Select Hobbies</h3>
          <div className="flex flex-wrap gap-2">
            {(['hiking', 'studying', 'coffee', 'sports', 'photography', 'art', 'food', 'travel'] as HobbyType[]).map((hobby) => (
              <button
                key={hobby}
                onClick={() => setSelectedHobby(selectedHobby === hobby ? null : hobby)}
                className={`px-3 py-1 rounded-full text-sm capitalize transition-colors ${
                  selectedHobby === hobby
                    ? 'bg-unalon-600 text-white'
                    : 'bg-white text-unalon-700 border border-unalon-200 hover:bg-unalon-100'
                }`}
              >
                {hobby}
              </button>
            ))}
          </div>
          {selectedHobby && (
            <button
              onClick={() => setSelectedHobby(null)}
              className="mt-3 text-sm text-unalon-600 hover:text-unalon-800"
            >
              Clear hobby filter
            </button>
          )}
        </div>
      )}

      {/* Date & Location Filter Options */}
      {activeFilter === 'filter' && (
        <div className="p-4 bg-unalon-50 border-b border-unalon-100">
          <h3 className="text-sm font-medium text-unalon-900 mb-3">Filter Options</h3>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-unalon-600 mb-2 block">When</label>
              <div className="flex flex-wrap gap-2">
                {(['today', 'tomorrow', 'week'] as FilterOption[]).map((option) => (
                  <button
                    key={option}
                    onClick={() => setFilterOption(filterOption === option ? null : option)}
                    className={`px-3 py-1 rounded-full text-sm capitalize transition-colors ${
                      filterOption === option
                        ? 'bg-unalon-600 text-white'
                        : 'bg-white text-unalon-700 border border-unalon-200 hover:bg-unalon-100'
                    }`}
                  >
                    {option === 'week' ? 'This Week' : option}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs text-unalon-600 mb-2 block">Location</label>
              <input
                type="text"
                placeholder="Enter location..."
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-unalon-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-unalon-accent-400"
              />
            </div>
            {(filterOption || locationFilter) && (
              <button
                onClick={() => {
                  setFilterOption(null);
                  setLocationFilter('');
                }}
                className="text-sm text-unalon-600 hover:text-unalon-800"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      )}

      {/* Sort Options */}
      {activeFilter === 'sort' && (
        <div className="p-4 bg-unalon-50 border-b border-unalon-100">
          <h3 className="text-sm font-medium text-unalon-900 mb-3">Sort By</h3>
          <div className="flex flex-wrap gap-2">
            {([
              { key: 'date', label: 'Date' },
              { key: 'popularity', label: 'Most Popular' },
              { key: 'spots', label: 'Available Spots' }
            ] as { key: SortOption; label: string }[]).map((option) => (
              <button
                key={option.key}
                onClick={() => setSortBy(option.key)}
                className={`px-3 py-1 rounded-full text-sm transition-colors ${
                  sortBy === option.key
                    ? 'bg-unalon-600 text-white'
                    : 'bg-white text-unalon-700 border border-unalon-200 hover:bg-unalon-100'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Clear All Filters Button */}
      {(selectedHobby || filterOption || locationFilter || sortBy !== 'date') && (
        <div className="p-4 bg-white border-b border-unalon-100">
          <button
            onClick={clearAllFilters}
            className="text-sm text-unalon-600 hover:text-unalon-800 font-medium"
          >
            Clear all filters
          </button>
        </div>
      )}

      {/* Activities List */}
      <div className="p-4 space-y-4 pb-24">
        {filteredAndSortedActivities.length === 0 ? (
          <div className="text-center py-8">
            <span className="material-icons text-6xl text-unalon-300 mb-4">event</span>
            <h3 className="text-lg font-medium text-unalon-600 mb-2">No activities found</h3>
            <p className="text-sm text-unalon-500">
              {selectedHobby || filterOption || locationFilter || searchQuery
                ? 'Try adjusting your filters to find more activities.'
                : 'Check back later for new activities!'}
            </p>
          </div>
        ) : (
          filteredAndSortedActivities.map((activity) => {
            const isRequested = requestedActivities.has(activity.id) || activity.userRequested;
            const spotsTaken = activity.participants?.length || activity.currentParticipants || 0;
            const spotsLeft = activity.maxParticipants - spotsTaken;

            return (
              <div
                key={activity.id}
                className="bg-white rounded-xl shadow-sm border border-unalon-200 overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => openActivityDetails(activity)}
              >
                {/* Activity Image */}
                <div className="w-full h-48 bg-unalon-100 overflow-hidden">
                  <img 
                    src={activity.image || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&h=400'}
                    alt={activity.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&h=400';
                    }}
                  />
                </div>

                <div className="p-4">
                  {/* Header */}
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-bold text-unalon-900 flex-1">{activity.title}</h3>
                    <div className="flex flex-col items-end ml-2">
                      <span className="text-xs text-unalon-500">{spotsLeft} spots left</span>
                    </div>
                  </div>

                  {/* Date and Location */}
                  <p className="text-sm text-unalon-600 mb-2">
                    {formatDateTime(activity.datetime)} · {activity.location}
                  </p>

                  {/* Attendees */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <div className="flex -space-x-1">
                        {activity.participants && activity.participants.length > 0 ? (
                          activity.participants.slice(0, 3).map((participant) => (
                            <div key={participant.id} className="w-6 h-6 rounded-full border-2 border-white overflow-hidden">
                              <img
                                src={participant.avatar || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face'}
                                alt={participant.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.src = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face';
                                }}
                              />
                            </div>
                          ))
                        ) : (
                          [1, 2, 3].map((i) => (
                            <div key={i} className="w-6 h-6 rounded-full bg-unalon-200 border-2 border-white flex items-center justify-center">
                              <span className="text-xs text-unalon-600 font-medium">
                                {String.fromCharCode(65 + i)}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                      <span className="text-sm text-unalon-600">
                        {spotsTaken} going
                      </span>
                    </div>
                    <span className="text-sm text-unalon-500">
                      hosted by {activity.host?.name || 'Unknown'}
                    </span>
                  </div>

                  {/* Vibes */}
                  {activity.vibes && activity.vibes.length > 0 && (
                    <div className="flex space-x-2 mb-3">
                      {activity.vibes.slice(0, 3).map((vibe, index) => (
                        <span key={index} className="bg-unalon-100 text-unalon-700 text-xs px-2 py-1 rounded-full">
                          {vibe}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Request Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRequestToJoin(activity.id);
                    }}
                    disabled={isRequested || requestToJoinMutation.isPending}
                    className={`w-full py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                      isRequested 
                        ? 'bg-unalon-100 text-unalon-600 cursor-not-allowed' 
                        : 'bg-unalon-600 text-white hover:bg-unalon-700 active:scale-95'
                    }`}
                  >
                    {isRequested ? 'Requested' : 'Request to Join'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}