import re

with open('src/components/DashboardView.tsx', 'r') as f:
    code = f.read()

# We need to add the rendering for messages, notifications, applications just before the closing </div> of the main view.
# Let's find: `      {/* ==================== 5. BANK WITHDRAWAL OVERLAY ==================== */}`

messages_ui = """
      {activeSubTab === 'messages' && (
        <div className="flex h-[600px] border border-slate-200 rounded-2xl overflow-hidden animate-in fade-in duration-200">
          <div className="w-1/3 bg-slate-50 border-r border-slate-200 flex flex-col">
            <div className="p-4 border-b border-slate-200 bg-white">
              <h3 className="font-display font-bold text-slate-800 text-sm">Direct Messages</h3>
            </div>
            <div className="flex-1 overflow-y-auto">
              {Object.keys(messagesHistory).length === 0 ? (
                <div className="p-6 text-center text-slate-400 font-mono text-xs">No message history found.</div>
              ) : (
                Object.keys(messagesHistory).map(contact => (
                  <button
                    key={contact}
                    onClick={() => setMessagesContact(contact)}
                    className={`w-full text-left p-4 border-b border-slate-100 transition-colors flex items-center gap-3 ${
                      messagesContact === contact ? 'bg-white border-l-4 border-l-purple-500' : 'hover:bg-slate-100 border-l-4 border-l-transparent'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-100 to-indigo-50 flex items-center justify-center border border-purple-200 flex-shrink-0">
                      <span className="text-purple-700 font-bold text-xs">{contact.charAt(0)}</span>
                    </div>
                    <div className="overflow-hidden">
                      <div className="font-bold text-slate-800 text-xs truncate">{contact}</div>
                      <div className="text-[10px] text-slate-500 font-mono truncate">
                        {messagesHistory[contact][messagesHistory[contact].length - 1]?.text}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
          <div className="w-2/3 bg-white flex flex-col text-left">
            <div className="p-4 border-b border-slate-100 flex items-center gap-3 bg-white">
               <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-100 to-indigo-50 flex items-center justify-center border border-purple-200 flex-shrink-0">
                  <span className="text-purple-700 font-bold text-xs">{messagesContact ? messagesContact.charAt(0) : '?'}</span>
                </div>
              <h3 className="font-display font-bold text-slate-800">{messagesContact || 'Select a conversation'}</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-slate-50">
              {(messagesHistory[messagesContact] || []).map((msg, i) => {
                const isMe = msg.sender === 'You';
                return (
                  <div key={i} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                    <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                      isMe 
                        ? 'bg-purple-600 text-white rounded-br-sm' 
                        : 'bg-white border border-slate-200 text-slate-700 rounded-bl-sm'
                    }`}>
                      {msg.text}
                    </div>
                    <span className="text-[9px] text-slate-400 font-mono mt-1 px-1">{msg.time}</span>
                  </div>
                );
              })}
            </div>
            <div className="p-4 bg-white border-t border-slate-100">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Type your message..."
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-purple-400 focus:bg-white transition-colors"
                  value={messagesVal}
                  onChange={(e) => setMessagesVal(e.target.value)}
                  onKeyDown={async (e) => {
                    if (e.key === 'Enter' && messagesVal.trim() && messagesContact) {
                      const newMsg = {
                        id: 'msg_' + Date.now(),
                        senderId: user.id,
                        sender: 'You',
                        recipientName: messagesContact,
                        contact: messagesContact,
                        text: messagesVal.trim(),
                        time: 'Just now',
                        timestamp: new Date().toISOString()
                      };
                      setMessagesHistory(prev => ({
                        ...prev,
                        [messagesContact]: [...(prev[messagesContact] || []), newMsg]
                      }));
                      setMessagesVal('');
                      try {
                        await saveMessageToAppwrite(newMsg);
                      } catch (err) {
                        toast.error('Failed to send message: ' + (err as any).message);
                      }
                    }
                  }}
                />
                <button
                  onClick={async () => {
                    if (messagesVal.trim() && messagesContact) {
                      const newMsg = {
                        id: 'msg_' + Date.now(),
                        senderId: user.id,
                        sender: 'You',
                        recipientName: messagesContact,
                        contact: messagesContact,
                        text: messagesVal.trim(),
                        time: 'Just now',
                        timestamp: new Date().toISOString()
                      };
                      setMessagesHistory(prev => ({
                        ...prev,
                        [messagesContact]: [...(prev[messagesContact] || []), newMsg]
                      }));
                      setMessagesVal('');
                      try {
                        await saveMessageToAppwrite(newMsg);
                      } catch (err) {
                        toast.error('Failed to send message: ' + (err as any).message);
                      }
                    }
                  }}
                  className="p-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'notifications' && (
        <div className="space-y-4 animate-in fade-in duration-200 max-w-4xl text-left">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display font-bold text-xl text-slate-800 flex items-center gap-2">
              <Bell className="w-5 h-5 text-purple-600" />
              Notifications
            </h2>
          </div>
          <div className="flex flex-col gap-3">
            {localNotifications.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-2xl">
                <Bell className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-mono text-xs">No notifications found.</p>
              </div>
            ) : (
              localNotifications.map((notif: any) => (
                <div 
                  key={notif.id} 
                  className={`p-4 rounded-xl border flex items-start gap-4 transition-colors ${
                    !notif.read ? 'bg-purple-50/50 border-purple-200' : 'bg-white border-slate-200'
                  }`}
                >
                  <div className={`p-2 rounded-full ${!notif.read ? 'bg-purple-100 text-purple-600' : 'bg-slate-100 text-slate-500'}`}>
                    <Bell className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-slate-800 text-sm">{notif.title}</h4>
                      <span className="text-[9px] text-slate-400 font-mono whitespace-nowrap">{notif.timestamp || notif.createdAt}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{notif.message}</p>
                    {!notif.read && (
                      <button
                        onClick={() => onMarkNotificationRead && onMarkNotificationRead(notif.id)}
                        className="mt-3 text-[10px] font-bold font-mono text-purple-600 hover:text-purple-700 cursor-pointer"
                      >
                        Mark as Read
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeSubTab === 'applications' && (
        <div className="space-y-4 animate-in fade-in duration-200 max-w-5xl text-left">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display font-bold text-xl text-slate-800 flex items-center gap-2">
              <FileText className="w-5 h-5 text-purple-600" />
              My Reserve Positions (Applications)
            </h2>
          </div>
          <div className="flex flex-col gap-4">
            {applications.filter(a => a.applicantId === user.id).length === 0 ? (
              <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-2xl">
                <FileText className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-mono text-xs">You have not reserved any positions yet.</p>
                <button 
                  onClick={() => onNavigate('explore')}
                  className="mt-4 px-4 py-2 bg-purple-600 text-white rounded-lg text-xs font-bold font-mono cursor-pointer"
                >
                  Explore Projects
                </button>
              </div>
            ) : (
              applications.filter(a => a.applicantId === user.id).map(app => {
                const proj = projects.find(p => p.id === app.projectId);
                return (
                  <div key={app.id} className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col md:flex-row gap-5 items-start">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <span className={`px-2 py-1 rounded text-[9px] font-bold font-mono uppercase ${
                          app.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' :
                          app.status === 'Rejected' ? 'bg-rose-100 text-rose-700' :
                          'bg-amber-100 text-amber-700'
                        }`}>
                          {app.status}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">{app.createdAt}</span>
                      </div>
                      <h4 className="font-bold text-slate-800 mb-1">{proj?.title || 'Unknown Project'}</h4>
                      <p className="text-xs text-slate-500 mb-3">{app.coverLetter}</p>
                      
                      <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                        <div>
                          <span className="block text-[9px] font-bold text-slate-400 font-mono uppercase mb-0.5">Payment Status</span>
                          <span className={`font-semibold text-xs ${app.paymentStatus === 'Paid' ? 'text-emerald-600' : 'text-amber-600'}`}>
                            {app.paymentStatus}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[9px] font-bold text-slate-400 font-mono uppercase mb-0.5">PI Name</span>
                          <span className="font-semibold text-xs text-slate-700">
                            {proj?.ownerName || 'Unknown'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
"""

code = code.replace("      {/* ==================== 5. BANK WITHDRAWAL OVERLAY ==================== */}", messages_ui + "\n      {/* ==================== 5. BANK WITHDRAWAL OVERLAY ==================== */}")

with open('src/components/DashboardView.tsx', 'w') as f:
    f.write(code)
print("done")
