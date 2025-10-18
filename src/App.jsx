import React, { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/tauri';
import { ask } from '@tauri-apps/api/dialog';
import {
  LayoutDashboard, Users, Calendar, Search, Plus, Edit2, Trash2,
  CheckCircle, XCircle, Clock, Trophy, UserPlus, X
} from 'lucide-react';
import './App.css';

function App() {
  // Always use local image path for display
  const getMemberImage = (member) => {
    if (member.picture_data) {
      return member.picture_data;
    }
    return null;
  };
  const [activeView, setActiveView] = useState('dashboard');
  const [members, setMembers] = useState([]);
  const [filteredMembers, setFilteredMembers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState({ total_members: 0, active_members: 0, expired_members: 0, lifetime_members: 0 });
  const [showModal, setShowModal] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [isTauri, setIsTauri] = useState(false);
  const [picturePreview, setPicturePreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [formData, setFormData] = useState({
    registration_no: '',
    name: '',
    phone: '',
    id_card: '',
    joining_date: '',
    ending_date: '',
    payment_status: 'Paid',
    total_months: 1,
    lifetime_access: false,
    picture_path: null
  });

  // Attendance date logic
  const [attendanceDate, setAttendanceDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  useEffect(() => {
    const interval = setInterval(() => {
      const today = new Date().toISOString().split('T')[0];
      setAttendanceDate(today);
    }, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  // Attendance marked state
  const [attendanceMarked, setAttendanceMarked] = useState({});
  const handleMarkAttendance = async (memberId) => {
    if (!isTauri) {
      alert('This feature only works in the Tauri app. Please run: npm run tauri:dev');
      return;
    }
    try {
      await invoke('mark_attendance', { memberId, date: attendanceDate });
      setAttendanceMarked((prev) => ({ ...prev, [memberId]: true }));
    } catch (error) {
      alert('Failed to mark attendance: ' + error);
    }
  };

  // Attendance history modal
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const handleShowAllAttendance = async () => {
    if (!isTauri) return;
    try {
      const all = await Promise.all(members.map(async m => {
        const records = await invoke('get_complete_attendance_history', { memberId: m.id });
        return { member: m, records };
      }));
      setAttendanceHistory(all);
      setShowAttendanceModal(true);
    } catch (error) {
      alert('Failed to load attendance history: ' + error);
    }
  };

  useEffect(() => {
    // Check if running in Tauri
    setIsTauri(window.__TAURI__ !== undefined);
  }, []);

  useEffect(() => {
    if (isTauri) {
      loadMembers();
      loadStats();
    }
  }, [isTauri]);

  useEffect(() => {
    if (searchQuery.trim()) {
      handleSearch();
    } else {
      setFilteredMembers(members);
    }
  }, [searchQuery, members]);

  const loadMembers = async () => {
    if (!isTauri) return;
    try {
      const data = await invoke('get_all_members');
      setMembers(data);
      setFilteredMembers(data);
    } catch (error) {
      console.error('Failed to load members:', error);
    }
  };

  const loadStats = async () => {
    if (!isTauri) return;
    try {
      const data = await invoke('get_dashboard_stats');
      setStats(data);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const handleSearch = async () => {
    if (!isTauri) return;
    try {
      const results = await invoke('search_members', { query: searchQuery });
      setFilteredMembers(results);
    } catch (error) {
      console.error('Search failed:', error);
    }
  };

  const handlePictureChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Allow all image types
      if (!file.type.startsWith('image/')) {
        alert('Please select a valid image file (JPG, PNG, GIF, BMP, etc.)');
        return;
      }
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB');
        return;
      }
      setSelectedFile(file);
      // Create preview for all image types
      const reader = new FileReader();
      reader.onload = (ev) => {
        setPicturePreview(ev.target.result);
      };
      reader.readAsDataURL(file);
    }
  };
  // Modal for member details
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [modalMember, setModalMember] = useState(null);

  const handleRecentMemberClick = (member) => {
    setModalMember(member);
    setShowMemberModal(true);
  };

  const closeMemberModal = () => {
    setShowMemberModal(false);
    setModalMember(null);
  };

  // Download attendance as CSV
  const handleDownloadAttendance = async (memberId, memberName) => {
    if (!isTauri) return;
    try {
      const records = await invoke('get_complete_attendance_history', { memberId });
      let csv = 'Date,Present\n';
      records.forEach(r => {
        csv += `${r.date},${r.present ? 'Yes' : 'No'}\n`;
      });
      // Download CSV
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${memberName}_attendance.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      alert('Failed to download attendance: ' + error);
    }
  };

  const savePictureToLocal = async (file, registrationNo) => {
    if (!file) return null;
    
    try {
      // Read file as base64
      const reader = new FileReader();
      return new Promise((resolve, reject) => {
        reader.onload = async () => {
          try {
            const base64Data = reader.result.split(',')[1]; // Remove data:image/png;base64, part
            const extension = file.name.split('.').pop();
            const filename = `${registrationNo}_${Date.now()}.${extension}`;
            
            // Save to local storage via Tauri
            const savedPath = await invoke('save_member_picture', {
              imageData: base64Data,
              filename: filename
            });
            
            resolve(savedPath);
          } catch (error) {
            reject(error);
          }
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    } catch (error) {
      console.error('Failed to save picture:', error);
      return null;
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!isTauri) {
      alert('This feature only works in the Tauri app. Please run: npm run tauri:dev');
      return;
    }
    try {
      // Save picture if a new file is selected
      let picturePath = formData.picture_path;
      if (selectedFile) {
        picturePath = await savePictureToLocal(selectedFile, formData.registration_no);
      }
      
      const memberData = { ...formData, picture_path: picturePath };
      
      if (editingMember) {
        await invoke('update_member', { member: { ...memberData, id: editingMember.id } });
      } else {
        await invoke('add_member', { member: memberData });
      }
      loadMembers();
      loadStats();
      closeModal();
    } catch (error) {
      alert('Failed to save member: ' + error);
    }
  };

  const handleDeleteMember = async (id, memberName) => {
    if (!isTauri) {
      alert('This feature only works in the Tauri app. Please run: npm run tauri:dev');
      return;
    }
    
    try {
      const confirmMessage = memberName 
        ? `Are you sure you want to delete "${memberName}"?\n\nThis action cannot be undone!\n\n• Member data will be permanently deleted\n• Attendance records will be removed`
        : 'Are you sure you want to delete this member?\n\nThis action cannot be undone!';
      
      // Use Tauri's native dialog
      const confirmed = await ask(confirmMessage, {
        title: 'Confirm Delete',
        type: 'warning'
      });
      
      if (confirmed) {
        await invoke('delete_member', { id });
        loadMembers();
        loadStats();
        alert('Member deleted successfully!');
      }
    } catch (error) {
      alert('Failed to delete member: ' + error);
    }
  };

  const openModal = (member = null) => {
    if (member) {
      setEditingMember(member);
      setFormData({
        ...member,
        total_months: member.total_months || 1
      });
      // Set picture preview if member has a picture
      if (member.picture_data) {
        setPicturePreview(member.picture_data);
      } else {
        setPicturePreview(null);
      }
      setSelectedFile(null);
    } else {
      setEditingMember(null);
      setFormData({
        registration_no: '',
        name: '',
        phone: '',
        id_card: '',
        joining_date: '',
        ending_date: '',
        payment_status: 'Paid',
        total_months: 1,
        lifetime_access: false,
        picture_path: null
      });
      setPicturePreview(null);
      setSelectedFile(null);
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingMember(null);
    setPicturePreview(null);
    setSelectedFile(null);
  };

  const isExpired = (member) => {
    if (member.lifetime_access) return false;
    const today = new Date();
    const endDate = new Date(member.ending_date);
    return endDate < today;
  };

  const filterByStatus = (status) => {
    if (status === 'all') {
      setFilteredMembers(members);
    } else if (status === 'active') {
      setFilteredMembers(members.filter(m => !isExpired(m)));
    } else if (status === 'expired') {
      setFilteredMembers(members.filter(m => isExpired(m)));
    } else if (status === 'lifetime') {
      setFilteredMembers(members.filter(m => m.lifetime_access));
    }
  };

  // Load attendance data for selected date
  useEffect(() => {
    const loadAttendanceForDate = async () => {
      if (!isTauri || !attendanceDate) return;
      try {
        const presentMemberIds = await invoke('get_attendance_by_date', { date: attendanceDate });
        const attendanceMap = {};
        presentMemberIds.forEach(id => {
          attendanceMap[id] = true;
        });
        setAttendanceMarked(attendanceMap);
      } catch (error) {
        console.error('Failed to load attendance for date:', error);
      }
    };
    loadAttendanceForDate();
  }, [attendanceDate, isTauri]);

  return (
    <div className="app">
      {/* Warning Banner for Browser Mode */}
      {!isTauri && (
        <div className="warning-banner">
          ⚠️ Running in browser preview mode. Please run <code>npm run tauri:dev</code> to use all features.
        </div>
      )}
      
      {/* Sidebar */}
      <div className="sidebar">
        <div className="logo">
          <Trophy size={32} />
          <h2>Gym Manager</h2>
        </div>
        
        <nav className="nav">
          <button 
            className={activeView === 'dashboard' ? 'nav-item active' : 'nav-item'}
            onClick={() => setActiveView('dashboard')}
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </button>
          
          <button 
            className={activeView === 'members' ? 'nav-item active' : 'nav-item'}
            onClick={() => setActiveView('members')}
          >
            <Users size={20} />
            <span>Members</span>
          </button>
          
          <button 
            className={activeView === 'attendance' ? 'nav-item active' : 'nav-item'}
            onClick={() => setActiveView('attendance')}
          >
            <Calendar size={20} />
            <span>Attendance</span>
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Header */}
        <div className="header">
          <h1>
            {activeView === 'dashboard' && 'Dashboard'}
            {activeView === 'members' && 'Members Management'}
            {activeView === 'attendance' && 'Attendance'}
          </h1>
          
          <div className="header-actions">
            <div className="search-box">
              <Search size={18} />
              <input 
                type="text" 
                placeholder="Search by name, phone, or reg no..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            {activeView === 'members' && (
              <button className="btn-primary" onClick={() => openModal()}>
                <Plus size={18} />
                Add Member
              </button>
            )}
          </div>
        </div>

        {/* Content Area */}
        <div className="content">
          {activeView === 'dashboard' && (
            <div className="dashboard">
              <div className="stats-grid">
                <div className="stat-card total">
                  <div className="stat-icon">
                    <Users size={32} />
                  </div>
                  <div className="stat-info">
                    <h3>{stats.total_members}</h3>
                    <p>Total Members</p>
                  </div>
                </div>
                
                <div className="stat-card active">
                  <div className="stat-icon">
                    <CheckCircle size={32} />
                  </div>
                  <div className="stat-info">
                    <h3>{stats.active_members}</h3>
                    <p>Active Members</p>
                  </div>
                </div>
                
                <div className="stat-card expired">
                  <div className="stat-icon">
                    <XCircle size={32} />
                  </div>
                  <div className="stat-info">
                    <h3>{stats.expired_members}</h3>
                    <p>Expired Members</p>
                  </div>
                </div>
                
                <div className="stat-card lifetime">
                  <div className="stat-icon">
                    <Trophy size={32} />
                  </div>
                  <div className="stat-info">
                    <h3>{stats.lifetime_members}</h3>
                    <p>Lifetime Members</p>
                  </div>
                </div>
              </div>

              <div className="recent-section">
                <h2>Recent Members</h2>
                <div className="members-grid">
                  {filteredMembers.slice(0, 6).map(member => (
                    <div
                      key={member.id}
                      className={`member-card ${isExpired(member) ? 'expired' : ''}`}
                      onClick={() => handleRecentMemberClick(member)}
                      style={{ cursor: 'pointer', position: 'relative' }}
                    >
                      {isExpired(member) && (
                        <div className="expired-overlay">
                          <span className="expired-text">Expired</span>
                        </div>
                      )}
                      <div className="member-avatar">
                        {getMemberImage(member) ? (
                          <img src={getMemberImage(member)} alt={member.name} />
                        ) : (
                          <UserPlus size={32} />
                        )}
                      </div>
                      <div className="member-details">
                        <h3>{member.name}</h3>
                        <p>Reg: {member.registration_no}</p>
                        <p>Phone: {member.phone}</p>
                        <div className="member-status">
                          {member.lifetime_access ? (
                            <span className="badge lifetime">Lifetime</span>
                          ) : isExpired(member) ? (
                            <span className="badge expired">Expired</span>
                          ) : (
                            <span className="badge active">Active</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
      {/* Member Details Modal */}
      {showMemberModal && modalMember && (
        <div className="modal-overlay" onClick={closeMemberModal}>
          <div className="modal member-details-modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={closeMemberModal}><X size={20} /></button>
            <div className="modal-member-info">
              <div className="modal-member-avatar">
                {modalMember.picture_data ? (
                  <img src={modalMember.picture_data} alt={modalMember.name} />
                ) : (
                  <UserPlus size={48} />
                )}
              </div>
              <div className="modal-member-fields">
                <h2>{modalMember.name}</h2>
                <p><b>Registration No:</b> {modalMember.registration_no}</p>
                <p><b>Phone:</b> {modalMember.phone}</p>
                <p><b>ID Card:</b> {modalMember.id_card}</p>
                <p><b>Joining Date:</b> {modalMember.joining_date}</p>
                <p><b>Ending Date:</b> {modalMember.ending_date}</p>
                <p><b>Payment Status:</b> {modalMember.payment_status}</p>
                <p><b>Total Months:</b> {modalMember.total_months}</p>
                <p><b>Lifetime Access:</b> {modalMember.lifetime_access ? 'Yes' : 'No'}</p>
                {isExpired(modalMember) && <span className="badge expired">Expired</span>}
              </div>
            </div>
            <div className="modal-actions">
              <button
                className="btn-primary"
                onClick={() => handleDownloadAttendance(modalMember.id, modalMember.name)}
              >
                Download Attendance
              </button>
              <button className="btn-secondary" onClick={closeMemberModal}>Close</button>
            </div>
          </div>
        </div>
      )}
              </div>
            </div>
          )}

          {activeView === 'members' && (
            <div className="members-view">
              <div className="filter-tabs">
                <button onClick={() => filterByStatus('all')}>All</button>
                <button onClick={() => filterByStatus('active')}>Active</button>
                <button onClick={() => filterByStatus('expired')}>Expired</button>
                <button onClick={() => filterByStatus('lifetime')}>Lifetime</button>
              </div>

              <div className="members-list">
                {filteredMembers.map(member => (
                  <div key={member.id} className={`member-row ${isExpired(member) ? 'expired' : ''}`}>
                    <div className="member-info">
                      <div className="member-avatar-small">
                        {getMemberImage(member) ? (
                          <img src={getMemberImage(member)} alt={member.name} />
                        ) : (
                          <UserPlus size={24} />
                        )}
                      </div>
                      <div>
                        <h4>{member.name}</h4>
                        <p>Reg: {member.registration_no} | Phone: {member.phone}</p>
                      </div>
                    </div>
                    
                    <div className="member-dates">
                      <div>
                        <small>Joining</small>
                        <p>{member.joining_date}</p>
                      </div>
                      <div>
                        <small>Ending</small>
                        <p>{member.ending_date}</p>
                      </div>
                      <div>
                        <small>Months</small>
                        <p>{member.total_months}</p>
                      </div>
                    </div>
                    
                    <div className="member-status">
                      {member.lifetime_access ? (
                        <span className="badge lifetime">Lifetime</span>
                      ) : isExpired(member) ? (
                        <span className="badge expired">Expired</span>
                      ) : (
                        <span className="badge active">Active</span>
                      )}
                      <span className={`badge ${member.payment_status === 'Paid' ? 'paid' : 'pending'}`}>
                        {member.payment_status}
                      </span>
                    </div>
                    
                    <div className="member-actions">
                      <button className="btn-icon" onClick={() => openModal(member)}>
                        <Edit2 size={16} />
                      </button>
                      <button className="btn-icon delete" onClick={() => handleDeleteMember(member.id, member.name)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeView === 'attendance' && (
            <div className="attendance-view">
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
                <label style={{ marginRight: 8 }}>Attendance Date:</label>
                <input
                  type="date"
                  value={attendanceDate}
                  onChange={e => setAttendanceDate(e.target.value)}
                  style={{ marginRight: 16 }}
                />
                <button className="btn-secondary" onClick={handleShowAllAttendance}>All</button>
              </div>
              <div className="attendance-list">
                {members
                  .filter(member => 
                    member.joining_date <= attendanceDate && 
                    (member.lifetime_access || member.ending_date >= attendanceDate)
                  )
                  .map(member => (
                  <div key={member.id} className={`attendance-row${isExpired(member) ? ' expired' : ''}`}>
                    <div className="member-info">
                      <div className="member-avatar-small">
                        {getMemberImage(member) ? (
                          <img src={getMemberImage(member)} alt={member.name} />
                        ) : (
                          <UserPlus size={24} />
                        )}
                      </div>
                      <div>
                        <h4>{member.name}</h4>
                        <p>Reg: {member.registration_no}</p>
                      </div>
                    </div>
                    <button
                      className={`btn-attendance${attendanceMarked[member.id] ? ' marked' : ''}`}
                      style={{ background: attendanceMarked[member.id] ? '#10b981' : '#ef4444', color: 'white' }}
                      onClick={() => handleMarkAttendance(member.id)}
                      disabled={isExpired(member)}
                    >
                      <CheckCircle size={18} />
                      {attendanceMarked[member.id] ? 'Present' : 'Mark Present'}
                    </button>
                  </div>
                ))}
              </div>
              {/* Attendance History Modal */}
              {showAttendanceModal && (
                <div className="modal-overlay" onClick={() => setShowAttendanceModal(false)}>
                  <div className="modal" style={{ minWidth: 400, maxHeight: '80vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                    <h2>All Members Attendance History</h2>
                    <button className="btn-secondary" style={{ float: 'right', marginBottom: 12 }} onClick={() => setShowAttendanceModal(false)}>Close</button>
                    {attendanceHistory.map(({ member, records }) => (
                      <div key={member.id} style={{ marginBottom: 18 }}>
                        <h3>{member.name} <span style={{ fontSize: 13, color: '#6b7280' }}>({member.registration_no})</span></h3>
                        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 8 }}>
                          <thead>
                            <tr style={{ background: '#f3f4f6' }}>
                              <th style={{ padding: '4px 8px', border: '1px solid #e5e7eb' }}>Date</th>
                              <th style={{ padding: '4px 8px', border: '1px solid #e5e7eb' }}>Present</th>
                            </tr>
                          </thead>
                          <tbody>
                            {records.map((r, idx) => (
                              <tr key={idx}>
                                <td style={{ padding: '4px 8px', border: '1px solid #e5e7eb' }}>{r.date}</td>
                                <td style={{ padding: '4px 8px', border: '1px solid #e5e7eb' }}>{r.present ? 'Yes' : 'No'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingMember ? 'Edit Member' : 'Add New Member'}</h2>
              <button className="btn-close" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleAddMember}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Registration No *</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.registration_no}
                    onChange={(e) => setFormData({...formData, registration_no: e.target.value})}
                  />
                </div>
                
                <div className="form-group">
                  <label>Name *</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                
                <div className="form-group">
                  <label>Phone *</label>
                  <input 
                    type="tel" 
                    required 
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
                
                <div className="form-group">
                  <label>ID Card *</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.id_card}
                    onChange={(e) => setFormData({...formData, id_card: e.target.value})}
                  />
                </div>
                
                <div className="form-group">
                  <label>Joining Date *</label>
                  <input 
                    type="date" 
                    required 
                    value={formData.joining_date}
                    onChange={(e) => setFormData({...formData, joining_date: e.target.value})}
                  />
                </div>
                
                <div className="form-group">
                  <label>Ending Date *</label>
                  <input 
                    type="date" 
                    required 
                    value={formData.ending_date}
                    onChange={(e) => setFormData({...formData, ending_date: e.target.value})}
                  />
                </div>
                
                <div className="form-group">
                  <label>Total Months *</label>
                  <input 
                    type="number" 
                    required 
                    min="1"
                    value={formData.total_months || 1}
                    onChange={(e) => setFormData({...formData, total_months: parseInt(e.target.value) || 1})}
                  />
                </div>
                
                <div className="form-group">
                  <label>Payment Status *</label>
                  <select 
                    value={formData.payment_status}
                    onChange={(e) => setFormData({...formData, payment_status: e.target.value})}
                  >
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                    <option value="Partial">Partial</option>
                  </select>
                </div>
              </div>
              
              <div className="form-group">
                <label>Member Picture</label>
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handlePictureChange}
                  style={{ marginBottom: '10px' }}
                />
                {picturePreview && (
                  <div style={{ marginTop: '10px', textAlign: 'center' }}>
                    <img 
                      src={picturePreview} 
                      alt="Preview" 
                      style={{ 
                        maxWidth: '200px', 
                        maxHeight: '200px', 
                        borderRadius: '8px',
                        border: '2px solid var(--border)',
                        objectFit: 'cover'
                      }} 
                    />
                  </div>
                )}
              </div>
              
              <div className="form-group checkbox">
                <label>
                  <input 
                    type="checkbox" 
                    checked={formData.lifetime_access}
                    onChange={(e) => setFormData({...formData, lifetime_access: e.target.checked})}
                  />
                  Lifetime Access
                </label>
              </div>
              
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingMember ? 'Update' : 'Add'} Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
