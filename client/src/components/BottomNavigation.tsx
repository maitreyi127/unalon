import { useLocation } from 'wouter';

export default function BottomNavigation() {
  const [location, setLocation] = useLocation();

  const navigation = [
    { path: '/', icon: 'home', label: 'Home' },
    { path: '/my-plans', icon: 'event_note', label: 'My Plans' },
    { path: '/create', icon: 'add_circle', label: 'Create' },
    { path: '/chat', icon: 'chat', label: 'Chat' },
    { path: '/profile', icon: 'person', label: 'Profile' },
  ];

  return (
    <footer className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-unalon-100 border-t border-unalon-300 z-10">
      <div className="flex justify-around items-center py-2">
        {navigation.map((item) => (
          <button
            key={item.path}
            onClick={() => setLocation(item.path)}
            className={`flex flex-col items-center p-2 rounded-lg transition-all duration-200 ease-out hover:-translate-y-1 shadow-sm hover:shadow-md ${
              location === item.path
                ? 'bg-unalon-200 text-unalon-700 font-bold shadow-md transform scale-105'
                : 'text-unalon-700 hover:bg-unalon-200 hover:text-unalon-900 active:bg-unalon-300 active:scale-95'
            }`}
          >
            <span className="material-icons">{item.icon}</span>
            <span className="text-xs mt-1">{item.label}</span>
          </button>
        ))}
      </div>
    </footer>
  );
}
