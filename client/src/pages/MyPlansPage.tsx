import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { Activity, User } from '@shared/schema';

interface ActivityWithHost extends Activity {
  host: User | null;
}

interface MyPlansData {
  upcoming: ActivityWithHost[];
  past: ActivityWithHost[];
}

export default function MyPlansPage() {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');

  const { data, isLoading } = useQuery<MyPlansData>({
    queryKey: ['/api/my-plans'],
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
    } else if (activityDate > now) {
      dayLabel = date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
    } else {
      dayLabel = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }

    const timeLabel = date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });

    return `${timeLabel} · ${dayLabel}`;
  };

  const groupActivitiesByTime = (activities: ActivityWithHost[]) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const thisWeek = new Date(today);
    thisWeek.setDate(thisWeek.getDate() + 7);

    const groups: { [key: string]: ActivityWithHost[] } = {
      'Today': [],
      'Tomorrow': [],
      'This Week': [],
      'Past': []
    };

    activities.forEach(activity => {
      const activityDate = new Date(activity.datetime);
      const activityDay = new Date(activityDate.getFullYear(), activityDate.getMonth(), activityDate.getDate());

      if (activityDay.getTime() === today.getTime()) {
        groups['Today'].push(activity);
      } else if (activityDay.getTime() === tomorrow.getTime()) {
        groups['Tomorrow'].push(activity);
      } else if (activityDate > now && activityDate <= thisWeek) {
        groups['This Week'].push(activity);
      } else if (activityDate <= now) {
        groups['Past'].push(activity);
      }
    });

    return groups;
  };

  if (isLoading) {
    return (
      <div className="p-4 overflow-y-auto bg-unalon-100">
        <h1 className="text-xl font-bold text-unalon-900 mb-6">My Plans</h1>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-unalon-50 rounded-2xl p-3 border border-unalon-300 animate-pulse">
              <div className="flex items-center">
                <div className="w-16 h-16 bg-unalon-200 rounded-lg mr-3"></div>
                <div className="flex-1">
                  <div className="h-4 bg-unalon-200 rounded mb-2"></div>
                  <div className="h-3 bg-unalon-200 rounded w-2/3"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const upcomingGroups = data?.upcoming ? groupActivitiesByTime(data.upcoming) : {};
  const pastActivities = data?.past || [];

  return (
    <div className="p-4 overflow-y-auto bg-unalon-100">
      <h1 className="text-xl font-bold text-unalon-900 mb-6">My Plans</h1>

      {/* Tabs */}
      <div className="flex border-b border-unalon-300 mb-6">
        <button 
          onClick={() => setActiveTab('upcoming')}
          className={`flex-1 py-3 text-center font-semibold transition-colors duration-200 border-b-2 ${
            activeTab === 'upcoming' 
              ? 'text-unalon-900 border-unalon-900' 
              : 'text-unalon-700 border-transparent hover:border-unalon-300'
          }`}
        >
          Upcoming
        </button>
        <button 
          onClick={() => setActiveTab('past')}
          className={`flex-1 py-3 text-center font-semibold transition-colors duration-200 border-b-2 ${
            activeTab === 'past' 
              ? 'text-unalon-900 border-unalon-900' 
              : 'text-unalon-700 border-transparent hover:border-unalon-300'
          }`}
        >
          Past
        </button>
      </div>

      {/* Content */}
      {activeTab === 'upcoming' && (
        <div className="space-y-6">
          {Object.entries(upcomingGroups).map(([groupName, activities]) => {
            if (activities.length === 0) return null;
            
            return (
              <div key={groupName} className="space-y-4">
                <h2 className="text-lg font-bold text-unalon-900">{groupName}</h2>
                {activities.map((activity) => (
                  <div key={activity.id} className="bg-unalon-50 rounded-2xl shadow-sm p-3 border border-unalon-300 flex items-center hover:shadow-md transition-shadow duration-200">
                    <img 
                      alt={`${activity.title} activity`}
                      className="w-16 h-16 rounded-lg object-cover flex-shrink-0 mr-3" 
                      src={activity.image || "https://images.unsplash.com/photo-1511920170104-daa98f68f26b?auto=format&fit=crop&w=400&h=400"}
                    />
                    <div>
                      <h3 className="text-base font-semibold text-unalon-900">
                        {activity.hostId === activity.id ? 'My Hosted: ' : ''}{activity.title}
                      </h3>
                      <p className="text-xs text-unalon-700 mt-1">
                        {formatDateTime(activity.datetime)} · {activity.location}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            );
          })}

          {data?.upcoming?.length === 0 && (
            <div className="text-center py-12">
              <p className="text-unalon-700 text-lg">No upcoming plans</p>
              <p className="text-unalon-500 text-sm mt-1">Join some activities to see them here!</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'past' && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-unalon-900">Past Events</h2>
          {pastActivities.map((activity) => (
            <div key={activity.id} className="bg-unalon-50 rounded-2xl shadow-sm p-3 border border-unalon-300 flex items-center opacity-60">
              <img 
                alt={`${activity.title} activity`}
                className="w-16 h-16 rounded-lg object-cover flex-shrink-0 mr-3" 
                src={activity.image || "https://images.unsplash.com/photo-1511920170104-daa98f68f26b?auto=format&fit=crop&w=400&h=400"}
              />
              <div>
                <h3 className="text-base font-semibold text-unalon-900">{activity.title}</h3>
                <p className="text-xs text-unalon-700 mt-1">
                  {formatDateTime(activity.datetime)} · {activity.location}
                </p>
              </div>
            </div>
          ))}

          {pastActivities.length === 0 && (
            <div className="text-center py-12">
              <p className="text-unalon-700 text-lg">No past activities</p>
              <p className="text-unalon-500 text-sm mt-1">Activities you've completed will appear here.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
