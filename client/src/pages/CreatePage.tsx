import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

export default function CreatePage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    datetime: '',
    duration: '',
    maxParticipants: '',
    location: '',
    vibes: [] as string[],
  });

  const vibeOptions = ['Casual', 'Fun', 'Relaxed', 'Adventurous', 'Social', 'Creative', 'Active', 'Chill'];

  const createActivityMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/activities', {
        ...data,
        datetime: new Date(data.datetime).toISOString(),
        maxParticipants: parseInt(data.maxParticipants),
      });
      return await response.json();
    },
    onSuccess: () => {
      toast({ title: "Activity created successfully!" });
      queryClient.invalidateQueries({ queryKey: ['/api/activities'] });
      setLocation('/');
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to create activity", 
        description: error.message || "Please try again",
        variant: "destructive" 
      });
    },
  });

  const handleSubmit = () => {
    if (!formData.title || !formData.datetime || !formData.location || !formData.maxParticipants) {
      toast({ 
        title: "Missing required fields", 
        description: "Please fill in all required fields",
        variant: "destructive" 
      });
      return;
    }

    createActivityMutation.mutate(formData);
  };

  const toggleVibe = (vibe: string) => {
    setFormData(prev => ({
      ...prev,
      vibes: prev.vibes.includes(vibe) 
        ? prev.vibes.filter(v => v !== vibe)
        : [...prev.vibes, vibe]
    }));
  };

  return (
    <div className="flex-grow overflow-y-auto bg-white">
      <div className="relative flex size-full min-h-screen flex-col bg-white justify-between group/design-root overflow-x-hidden">
        <div>
          {/* Header */}
          <div className="flex items-center bg-white p-4 pb-2 justify-between max-w-[480px] mx-auto">
            <button 
              onClick={() => setLocation('/')}
              className="text-unalon-900 flex size-12 shrink-0 items-center cursor-pointer"
            >
              <span className="material-icons">close</span>
            </button>
            <h2 className="text-unalon-900 text-lg font-bold leading-tight tracking-[-0.015em] flex-1 text-center pr-12">
              New activity
            </h2>
          </div>

          {/* Activity Title */}
          <div className="flex max-w-[480px] flex-wrap items-end gap-4 px-4 py-3 mx-auto">
            <label className="flex flex-col min-w-40 flex-1">
              <input 
                placeholder="What do you want to do? 👀" 
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-xl text-unalon-900 focus:outline-0 focus:ring-0 border-none bg-unalon-200 focus:border-none h-14 placeholder:text-unalon-400 p-4 text-base font-normal leading-normal"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              />
            </label>
          </div>

          {/* When Section */}
          <h3 className="text-unalon-900 text-lg font-bold leading-tight tracking-[-0.015em] px-4 pb-2 pt-4 max-w-[480px] mx-auto">
            When
          </h3>
          <div className="flex max-w-[480px] flex-wrap items-end gap-4 px-4 py-3 mx-auto">
            <label className="flex flex-col min-w-40 flex-1">
              <input 
                type="datetime-local" 
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-xl text-unalon-900 focus:outline-0 focus:ring-0 border-none bg-unalon-200 focus:border-none h-14 placeholder:text-unalon-400 p-4 text-base font-normal leading-normal"
                value={formData.datetime}
                onChange={(e) => setFormData(prev => ({ ...prev, datetime: e.target.value }))}
              />
            </label>
          </div>
          <div className="flex max-w-[480px] flex-wrap items-end gap-4 px-4 py-3 mx-auto">
            <label className="flex flex-col min-w-40 flex-1">
              <input 
                type="text" 
                placeholder="Duration (e.g., 2 hours, 30 mins)" 
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-xl text-unalon-900 focus:outline-0 focus:ring-0 border-none bg-unalon-200 focus:border-none h-14 placeholder:text-unalon-400 p-4 text-base font-normal leading-normal"
                value={formData.duration}
                onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
              />
            </label>
          </div>

          {/* Description */}
          <h3 className="text-unalon-900 text-lg font-bold leading-tight tracking-[-0.015em] px-4 pb-2 pt-4 max-w-[480px] mx-auto">
            Description
          </h3>
          <div className="flex max-w-[480px] flex-wrap items-end gap-4 px-4 py-3 mx-auto">
            <label className="flex flex-col min-w-40 flex-1">
              <textarea 
                placeholder="Add a description" 
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-xl text-unalon-900 focus:outline-0 focus:ring-0 border-none bg-unalon-200 focus:border-none min-h-36 placeholder:text-unalon-400 p-4 text-base font-normal leading-normal"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              />
            </label>
          </div>

          {/* How many */}
          <h3 className="text-unalon-900 text-lg font-bold leading-tight tracking-[-0.015em] px-4 pb-2 pt-4 max-w-[480px] mx-auto">
            How many
          </h3>
          <div className="flex max-w-[480px] flex-wrap items-end gap-4 px-4 py-3 mx-auto">
            <label className="flex flex-col min-w-40 flex-1">
              <input 
                type="number" 
                placeholder="Max number of participants" 
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-xl text-unalon-900 focus:outline-0 focus:ring-0 border-none bg-unalon-200 focus:border-none h-14 placeholder:text-unalon-400 p-4 text-base font-normal leading-normal"
                value={formData.maxParticipants}
                onChange={(e) => setFormData(prev => ({ ...prev, maxParticipants: e.target.value }))}
                min="1"
              />
            </label>
          </div>

          {/* Where */}
          <h3 className="text-unalon-900 text-lg font-bold leading-tight tracking-[-0.015em] px-4 pb-2 pt-4 max-w-[480px] mx-auto">
            Where
          </h3>
          <div className="flex max-w-[480px] flex-wrap items-end gap-4 px-4 py-3 mx-auto">
            <label className="flex flex-col min-w-40 flex-1">
              <input 
                type="text" 
                placeholder="Location" 
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-xl text-unalon-900 focus:outline-0 focus:ring-0 border-none bg-unalon-200 focus:border-none h-14 placeholder:text-unalon-400 p-4 text-base font-normal leading-normal"
                value={formData.location}
                onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
              />
            </label>
          </div>

          {/* Vibe */}
          <h3 className="text-unalon-900 text-lg font-bold leading-tight tracking-[-0.015em] px-4 pb-2 pt-4 max-w-[480px] mx-auto">
            Vibe
          </h3>
          <div className="flex gap-3 p-3 flex-wrap pr-4 max-w-[480px] mx-auto">
            {vibeOptions.map((vibe) => (
              <button
                key={vibe}
                onClick={() => toggleVibe(vibe)}
                className={`flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-full pl-4 pr-4 cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95 ${
                  formData.vibes.includes(vibe)
                    ? 'bg-unalon-900 text-white'
                    : 'bg-unalon-200 text-unalon-900 hover:bg-unalon-900 hover:text-white'
                }`}
              >
                <p className="text-sm font-medium leading-normal">{vibe}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Create Button */}
        <div className="flex px-4 py-6 max-w-[480px] mx-auto w-full">
          <button 
            onClick={handleSubmit}
            disabled={createActivityMutation.isPending}
            className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-full h-12 px-5 bg-black text-white text-base font-bold leading-normal tracking-[0.015em] w-full button-effect disabled:opacity-50"
          >
            <span className="truncate">
              {createActivityMutation.isPending ? 'Creating...' : 'Create Activity'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
