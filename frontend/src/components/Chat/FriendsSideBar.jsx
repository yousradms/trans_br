import { MdBlock } from 'react-icons/md';



export default function FriendsSideBar({selectedConv, conversations, user, handleBlockAction, selectChat})
{
    return(
        <div className="flex flex-col gap-3">
            {conversations.length !== 0 && (
              conversations.map(conv => {
                const friend = conv.user1.id === user.id ? conv.user2 : conv.user1;
                const isSelected = selectedConv?.id === conv.id;
                return (
                  <div
                    key={conv.id}
                    onClick={() => selectChat(conv)}
                    className={`flex items-center gap-3 p-2 border-1 lg:p-4  ${
                      isSelected 
                        ? 'bg-[#2F3A32]' 
                        : 'bg-[#1F2623]'
                    }`}
                  >
                    <img
                      src="https://via.placeholder.com/40?text=Avatar"
                      alt={friend.username}
                      className="w-[40px] h-[40px] rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <div className="text-white text-[14px]">
                        {friend.username}
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBlockAction(friend.id, "block");
                      }}
                    >
                      <MdBlock size={18} color="#B0B0B0" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
    );
}