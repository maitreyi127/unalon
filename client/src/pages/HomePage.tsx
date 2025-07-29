import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import type { Activity, User } from '@shared/schema';

interface ActivityWithHost extends Activity {
  host: User | null;
}

export default function HomePage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: activities = [], isLoading } = useQuery<ActivityWithHost[]>({
    queryKey: ['/api/activities'],
  });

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
      <div className="p-4 overflow-y-auto bg-unalon-100">
        <div className="space-y-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-unalon-50 rounded-2xl p-4 border border-unalon-300 animate-pulse">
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
    <div className="p-4 overflow-y-auto bg-unalon-100">
      {/* Filter Buttons */}
      <div className="flex space-x-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
        <button className="bg-unalon-200 text-unalon-700 px-4 py-2 rounded-full whitespace-nowrap hover:bg-unalon-300 hover:text-unalon-900 transition-colors duration-200 active:bg-unalon-400 active:scale-95 transition-transform duration-100 ease-out border border-unalon-300">
          Location
        </button>
        <button className="bg-unalon-200 text-unalon-700 px-4 py-2 rounded-full whitespace-nowrap hover:bg-unalon-300 hover:text-unalon-900 transition-colors duration-200 active:bg-unalon-400 active:scale-95 transition-transform duration-100 ease-out border border-unalon-300">
          Time
        </button>
        <button className="bg-unalon-200 text-unalon-700 px-4 py-2 rounded-full whitespace-nowrap hover:bg-unalon-300 hover:text-unalon-900 transition-colors duration-200 active:bg-unalon-400 active:scale-95 transition-transform duration-100 ease-out border border-unalon-300">
          Activity
        </button>
        <button className="flex items-center space-x-1 bg-unalon-200 text-unalon-700 px-4 py-2 rounded-full whitespace-nowrap hover:bg-unalon-300 hover:text-unalon-900 transition-colors duration-200 active:bg-unalon-400 active:scale-95 transition-transform duration-100 ease-out border border-unalon-300">
          <span className="material-icons text-unalon-700">sort</span>
          <span className="font-medium">Sort by</span>
          <span className="material-icons text-unalon-700">expand_more</span>
        </button>
      </div>

      {/* Activity Cards */}
      <div className="space-y-6">
        {activities.map((activity) => (
          <div key={activity.id} className="bg-unalon-50 rounded-2xl shadow-sm p-4 border border-unalon-300 hover:shadow-md transition-shadow duration-200">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h2 className="text-lg font-bold text-unalon-900">{activity.title}</h2>
                <p className="text-sm text-unalon-800 mb-1">{activity.description}</p>
                <p className="text-sm text-unalon-700 mt-1">
                  {formatDateTime(activity.datetime)} · {activity.location}
                </p>
              </div>
              <img 
                alt={`${activity.title} activity`}
                className="w-24 h-24 rounded-xl object-cover ml-4 flex-shrink-0" 
                src={activity.image || "https://images.unsplash.com/photo-1511920170104-daa98f68f26b?auto=format&fit=crop&w=400&h=400"}
              />
            </div>

            {/* Vibes */}
            {activity.vibes && activity.vibes.length > 0 && (
              <div className="flex space-x-2 my-4 overflow-x-auto scrollbar-hide">
                {activity.vibes.map((vibe, index) => (
                  <span key={index} className="bg-unalon-100 text-unalon-700 text-sm px-3 py-1 rounded-full">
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
                  className="w-10 h-10 rounded-full object-cover" 
                  src={activity.host?.avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&h=400"}
                />
                <div className="ml-3">
                  <p className="font-semibold text-unalon-900">
                    Hosted by {activity.host?.name || 'Unknown'}
                  </p>
                  <p className="text-sm text-unalon-800">
                    {Math.max(0, activity.maxParticipants - activity.currentParticipants)} spots open
                  </p>
                </div>
              </div>
              
              {/* Participant avatars - placeholder for now */}
              <div className="flex -space-x-2">
                {[1, 2, 3].slice(0, Math.min(3, activity.currentParticipants)).map((i) => (
                  <div 
                    key={i}
                    className="w-6 h-6 rounded-full border-2 border-unalon-50 bg-unalon-300"
                  ></div>
                ))}
              </div>
            </div>

            <button 
              onClick={() => requestToJoinMutation.mutate(activity.id)}
              disabled={requestToJoinMutation.isPending}
              className="w-full bg-unalon-400 text-white font-semibold py-3 rounded-xl mt-4 hover:bg-unalon-500 transition-colors duration-200 active:bg-unalon-600 active:scale-95 transition-transform duration-100 ease-out disabled:opacity-50"
            >
              {requestToJoinMutation.isPending ? 'Sending...' : 'Request to Join'}
            </button>
          </div>
        ))}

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
