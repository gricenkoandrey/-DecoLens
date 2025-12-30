import React from 'react';

interface StoriesBarProps {
  onOpen: (id: string) => void;
}

const StoriesBar: React.FC<StoriesBarProps> = ({ onOpen }) => {
  const stories = [
    { 
      id: 'how-it-works', 
      title: 'Как это\nработает', 
      gradient: 'from-blue-400 to-purple-500',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-7 h-7 text-white">
          <path d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
          <path fillRule="evenodd" d="M1.323 11.447C2.811 6.976 7.028 3.75 12.001 3.75c4.97 0 9.185 3.223 10.675 7.69.12.362.12.752 0 1.113-1.487 4.471-5.705 7.697-10.677 7.697-4.97 0-9.186-3.223-10.675-7.69a1.762 1.762 0 010-1.113zM17.25 12a5.25 5.25 0 11-10.5 0 5.25 5.25 0 0110.5 0z" clipRule="evenodd" />
        </svg>
      )
    }
  ];

  return (
    <div className="w-full overflow-x-auto scrollbar-hide">
        <div className="flex gap-4 justify-center min-w-min px-4">
        {stories.map((story) => (
            <button
            key={story.id}
            onClick={() => onOpen(story.id)}
            className="flex flex-col items-center gap-2 group cursor-pointer flex-shrink-0"
            >
            {/* Ring */}
            <div className={`w-[68px] h-[68px] rounded-full p-[2px] bg-gradient-to-tr ${story.gradient} transition-transform duration-300 group-hover:scale-105 shadow-md`}>
                {/* Inner Content */}
                <div className="w-full h-full rounded-full bg-[#121212] border-[2px] border-[#000000] flex items-center justify-center relative overflow-hidden">
                <div className={`absolute inset-0 bg-gradient-to-tr ${story.gradient} opacity-20 group-hover:opacity-30 transition-opacity`}></div>
                {story.icon}
                </div>
            </div>
            {/* Label */}
            <span className="text-[10px] font-medium text-center text-gray-400 leading-tight whitespace-pre-line group-hover:text-white transition-colors h-8 flex items-start justify-center">
                {story.title}
            </span>
            </button>
        ))}
        </div>
    </div>
  );
};

export default StoriesBar;