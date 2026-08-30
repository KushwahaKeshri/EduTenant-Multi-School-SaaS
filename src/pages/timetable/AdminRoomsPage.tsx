import React, { useState, useEffect, useId } from 'react';
import {
  Building2,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Edit2,
  Trash2,
  Users,
  DoorOpen,
  Layers,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSchool } from '../../contexts/SchoolContext';
import { useToast } from '../../contexts/ToastContext';
import { TimetableService } from '../../services/timetableService';
import { Room, RoomType } from '../../types';

export const AdminRoomsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSchool } = useSchool();
  const { showToast } = useToast();

  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [formData, setFormData] = useState<{
    name: string;
    code: string;
    capacity: number;
    roomType: RoomType;
    building?: string;
    floor?: string;
    status: 'ACTIVE' | 'MAINTENANCE' | 'ARCHIVED';
  }>({
    name: '',
    code: '',
    capacity: 30,
    roomType: 'CLASSROOM',
    building: 'Main Academic Block',
    floor: '1',
    status: 'ACTIVE',
  });

  const nameInputId = useId();
  const codeInputId = useId();
  const capacityInputId = useId();
  const roomTypeInputId = useId();
  const buildingInputId = useId();
  const floorInputId = useId();

  const fetchRooms = async () => {
    if (!activeSchool || !currentUser) return;
    try {
      setLoading(true);
      const data = await TimetableService.getRooms(activeSchool.id, currentUser);
      setRooms(data);
    } catch (err: any) {
      showToast(err.message || 'Failed to load rooms', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [activeSchool, currentUser]);

  const handleOpenCreate = () => {
    setEditingRoom(null);
    setFormData({
      name: '',
      code: '',
      capacity: 30,
      roomType: 'CLASSROOM',
      building: 'Main Academic Block',
      floor: '1',
      status: 'ACTIVE',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (room: Room) => {
    setEditingRoom(room);
    setFormData({
      name: room.name,
      code: room.code,
      capacity: room.capacity,
      roomType: room.roomType,
      building: room.building || '',
      floor: room.floor || '1',
      status: room.status || 'ACTIVE',
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSchool || !currentUser) return;

    if (!formData.name.trim() || !formData.code.trim()) {
      showToast('Please enter room name and code', 'error');
      return;
    }

    try {
      if (editingRoom) {
        await TimetableService.updateRoom(currentUser, activeSchool.id, editingRoom.id, {
          name: formData.name,
          code: formData.code,
          capacity: formData.capacity,
          roomType: formData.roomType,
          building: formData.building,
          floor: formData.floor,
          status: formData.status,
        });
        showToast(`Room "${formData.name}" updated successfully`, 'success');
      } else {
        await TimetableService.createRoom(currentUser, activeSchool.id, {
          name: formData.name,
          code: formData.code,
          capacity: formData.capacity,
          roomType: formData.roomType,
          building: formData.building || 'Main Academic Wing',
          floor: formData.floor || '1',
          status: formData.status,
        });
        showToast(`Room "${formData.name}" created successfully`, 'success');
      }
      setIsModalOpen(false);
      fetchRooms();
    } catch (err: any) {
      showToast(err.message || 'Failed to save room', 'error');
    }
  };

  const handleDelete = async (room: Room) => {
    if (!activeSchool || !currentUser) return;
    if (!window.confirm(`Are you sure you want to remove room "${room.name}"?`)) return;

    try {
      await TimetableService.deleteRoom(currentUser, activeSchool.id, room.id);
      showToast(`Room "${room.name}" deleted`, 'info');
      fetchRooms();
    } catch (err: any) {
      showToast(err.message || 'Cannot delete room', 'error');
    }
  };

  const filteredRooms = rooms.filter((r) => {
    const matchesSearch =
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (r.building && r.building.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = typeFilter === 'ALL' || r.roomType === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div id="admin-rooms-page" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <Building2 className="w-7 h-7 text-blue-600 dark:text-blue-400" />
            Rooms & Facility Spaces
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure classrooms, laboratories, and physical spaces with capacity limits for conflict-free timetable allocation.
          </p>
        </div>

        <button
          id="btn-create-room"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Space / Room
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <DoorOpen className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">Total Spaces</span>
            <span className="text-xl font-bold text-slate-900 dark:text-white">{rooms.length}</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">Active & Available</span>
            <span className="text-xl font-bold text-slate-900 dark:text-white">
              {rooms.filter((r) => r.status === 'ACTIVE').length}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">Labs & Special Spaces</span>
            <span className="text-xl font-bold text-slate-900 dark:text-white">
              {rooms.filter((r) => r.roomType !== 'CLASSROOM').length}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">Total Seating Capacity</span>
            <span className="text-xl font-bold text-slate-900 dark:text-white">
              {rooms.reduce((acc, r) => acc + r.capacity, 0)}
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="room-search-input"
            type="text"
            placeholder="Search rooms by name, code, or building..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            id="room-type-filter"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 text-xs font-medium rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
          >
            <option value="ALL">All Types</option>
            <option value="CLASSROOM">Classrooms</option>
            <option value="LABORATORY">Laboratories</option>
            <option value="AUDITORIUM">Auditorium / Hall</option>
            <option value="SPORTS_FACILITY">Sports Facility</option>
            <option value="LIBRARY">Library</option>
            <option value="OTHER">Other Spaces</option>
          </select>
        </div>
      </div>

      {/* Rooms Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 text-center text-slate-400">
            <div className="w-7 h-7 rounded-full border-2 border-blue-500 border-t-transparent animate-spin mx-auto mb-3" />
            <span className="text-xs">Loading campus spaces...</span>
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <DoorOpen className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No rooms found</p>
            <p className="text-xs text-slate-400 mt-1">Add your school's physical spaces to start scheduling timetables.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4">Room Name & Code</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Seating Capacity</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {filteredRooms.map((room) => (
                  <tr key={room.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <span>{room.name}</span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-mono font-semibold text-slate-600 dark:text-slate-400">
                          {room.code}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-200/50 dark:border-blue-800/50">
                        {room.roomType}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">
                      <span>{room.building || 'Main Campus'}</span>
                      {room.floor !== undefined && <span className="text-[11px] block text-slate-400">Floor {room.floor}</span>}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">
                      {room.capacity} students
                    </td>
                    <td className="py-3.5 px-4">
                      {room.status === 'ACTIVE' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Operational
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                          Maintenance
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          id={`btn-edit-room-${room.id}`}
                          onClick={() => handleOpenEdit(room)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-blue-600 transition-colors"
                          title="Edit Room"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          id={`btn-delete-room-${room.id}`}
                          onClick={() => handleDelete(room)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-rose-600 transition-colors"
                          title="Delete Room"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <DoorOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                {editingRoom ? `Edit Room: ${editingRoom.name}` : 'Create Campus Space / Room'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs font-semibold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor={nameInputId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Room Name *
                  </label>
                  <input
                    id={nameInputId}
                    type="text"
                    required
                    placeholder="e.g. Science Lab 1"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label htmlFor={codeInputId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Room Code / Number *
                  </label>
                  <input
                    id={codeInputId}
                    type="text"
                    required
                    placeholder="e.g. LAB-01"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white uppercase focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor={capacityInputId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Seating Capacity *
                  </label>
                  <input
                    id={capacityInputId}
                    type="number"
                    min="1"
                    max="1000"
                    required
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 30 })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label htmlFor={roomTypeInputId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Space Type
                  </label>
                  <select
                    id={roomTypeInputId}
                    value={formData.roomType}
                    onChange={(e) => setFormData({ ...formData, roomType: e.target.value as RoomType })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
                  >
                    <option value="CLASSROOM">Classroom</option>
                    <option value="LABORATORY">Laboratory</option>
                    <option value="AUDITORIUM">Auditorium / Multi-purpose Hall</option>
                    <option value="SPORTS_FACILITY">Sports Facility / Gym</option>
                    <option value="LIBRARY">Library</option>
                    <option value="OTHER">Other Space</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor={buildingInputId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Building / Wing
                  </label>
                  <input
                    id={buildingInputId}
                    type="text"
                    placeholder="e.g. Block A"
                    value={formData.building}
                    onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label htmlFor={floorInputId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Floor Level
                  </label>
                  <input
                    id={floorInputId}
                    type="text"
                    placeholder="e.g. 1, 2, Ground"
                    value={formData.floor}
                    onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <label className="text-slate-700 dark:text-slate-300 font-semibold text-xs">
                  Operational Status:
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-bold"
                >
                  <option value="ACTIVE">Active & Operational</option>
                  <option value="MAINTENANCE">Maintenance</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs transition-colors"
                >
                  {editingRoom ? 'Save Changes' : 'Create Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
