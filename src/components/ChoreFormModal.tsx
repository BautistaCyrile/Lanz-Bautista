import React, { useState } from 'react';
import { Chore, User, CampusLocation } from '../types';
import { Check, Calendar, Plus, Trash2, X, CheckSquare, Shield, ChevronDown, Search, MapPin } from 'lucide-react';

interface ChoreFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onChoreSaved: (chore: Chore) => void;
  choreToEdit?: Chore | null;
  staffList: User[];
  currentAdmin: User;
  locations?: CampusLocation[];
}

const ROOM_PRESETS = [
  'Science Wing & Lab 104',
  'Main Cafeteria & Dining Hall',
  'Restrooms - North Hallway',
  'Gymnasium & Locker Rooms',
  'Library & Media Commons',
  'Administrative Suite & Clinic',
  'Art & Vocational Studios',
  'Auditorium & Stage Complex',
  'East Wing Classrooms (201-210)',
  'Main Entrance & Bus Loop'
];

const ROOM_CHECKLIST_TEMPLATES: Record<string, string[]> = {
  'Science Wing & Lab 104': [
    'Wipe and disinfect all resin lab tabletops with acid-safe cleaner',
    'Sanitize stainless eye-wash stations & check emergency flow drain',
    'Scrub chemical-resistant sinks & clean gas nozzle valves',
    'Empty broken glass bin and biohazard waste receptacles',
    'Mop lab epoxy flooring with neutral disinfectant'
  ],
  'Main Cafeteria & Dining Hall': [
    'Sanitize and wipe down all 24 fold-out lunch tables',
    'Scrub and disinfect food tray conveyor return belts',
    'Refill touchless foaming hand sanitizers and napkin dispensers',
    'Sweep food debris and auto-scrub commercial tile floor',
    'Empty and reline 6 heavy-duty cafeteria recycling/trash drums'
  ],
  'Restrooms - North Hallway': [
    'Deep scrub and sanitize porcelain toilets, urinals & flush valves',
    'Clean and polish stainless stall partitions & remove graffiti marks',
    'Polish vanity mirrors streak-free and wipe faucets/counters',
    'Refill automated soap, paper towel & multi-fold toilet roll dispensers',
    'Mop tile floor with odor-counteracting quaternary germicide'
  ],
  'Gymnasium & Locker Rooms': [
    'Dust mop competition hardwood court with treated micro-fiber',
    'Disinfect vinyl athletic mats and varsity player bench seating',
    'Scrub shower stalls and sanitize locker room benches',
    'Disinfect and polish water bottle refill stations',
    'Check and secure emergency exit crash bar doors'
  ],
  'Library & Media Commons': [
    'Disinfect computer keyboard surfaces, mice and trackpads',
    'Dust student study carrels, bookshelves and circulation desk',
    'Vacuum high-traffic carpet aisles and quiet reading nooks',
    'Empty waste baskets and sanitize door push-plates'
  ],
  'Administrative Suite & Clinic': [
    'Hospital-grade sterilization of nurse cot & vinyl exam tables',
    'Dust principal & reception desks and conference tables',
    'Sanitize telephone handsets, intercom buttons & copy machine touchscreens',
    'Vacuum admin carpet and empty confidential shred bins'
  ],
  'Art & Vocational Studios': [
    'Clean clay sediment traps and sanitize deep utility wash sinks',
    'Wipe down heavy-duty butcher block drafting tables',
    'Sweep sawdust/pigment dust and mop sealed concrete floor',
    'Inspect hazardous solvent storage cabinet ventilation'
  ],
  'Auditorium & Stage Complex': [
    'Vacuum upholstered seating rows and aisle carpets',
    'Dust proscenium stage floor and orchestra pit area',
    'Clean glass foyer display cabinets and ticket booth windows'
  ],
  'East Wing Classrooms (201-210)': [
    'Disinfect all student desks, chairs and teacher demonstration station',
    'Clean dry-erase whiteboards and clear chalk dust trays',
    'Empty classroom waste and blue paper recycling bins',
    'Disinfect door handles, light switches and pencil sharpeners',
    'Vacuum or damp mop classroom floor'
  ],
  'Main Entrance & Bus Loop': [
    'Clean exterior glass vestibule doors and remove fingerprints',
    'Vacuum heavy-duty walk-off mud mats at security entrance',
    'Sweep outdoor bus loading sidewalk and empty exterior trash urns'
  ]
};

export const ChoreFormModal: React.FC<ChoreFormModalProps> = ({
  isOpen,
  onClose,
  onChoreSaved,
  choreToEdit,
  staffList,
  currentAdmin,
  locations = []
}) => {
  const roomList = locations.length > 0 ? locations.map(l => l.name) : ROOM_PRESETS;

  const [title, setTitle] = useState(choreToEdit?.title || '');
  const [description, setDescription] = useState(choreToEdit?.description || '');
  const [room, setRoom] = useState(choreToEdit?.room || roomList[0] || 'Science Wing & Lab 104');
  const [assignedTo, setAssignedTo] = useState(choreToEdit?.assignedTo || 'unassigned');
  const [dueDate, setDueDate] = useState(
    choreToEdit?.dueDate || new Date().toISOString().split('T')[0]
  );
  const [frequency, setFrequency] = useState<any>(choreToEdit?.frequency || 'daily');
  const [priority, setPriority] = useState<any>(choreToEdit?.priority || 'medium');
  const [pointsReward, setPointsReward] = useState<number>(choreToEdit?.pointsReward || 50);
  const [estimatedMinutes, setEstimatedMinutes] = useState<number>(choreToEdit?.estimatedMinutes || 25);
  const [checklist, setChecklist] = useState<string[]>(
    choreToEdit?.checklist?.map(c => c.text) || ROOM_CHECKLIST_TEMPLATES['Science Wing & Lab 104'] || ['Perform routine cleaning and sanitization', 'Check and restock consumables', 'Inspect area for safety hazards']
  );
  const [newChecklistText, setNewChecklistText] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Scrollable room selection dropdown state
  const [isRoomDropdownOpen, setIsRoomDropdownOpen] = useState(false);
  const [roomSearchQuery, setRoomSearchQuery] = useState('');

  const filteredRooms = roomList.filter(r =>
    r.toLowerCase().includes(roomSearchQuery.toLowerCase())
  );

  if (!isOpen) return null;

  const handleRoomChange = (newRoom: string) => {
    setRoom(newRoom);
    if (ROOM_CHECKLIST_TEMPLATES[newRoom] && (!title || checklist.length === 0)) {
      setChecklist(ROOM_CHECKLIST_TEMPLATES[newRoom]);
      if (!title) {
        setTitle(`${newRoom} Cleaning & Sanitation Protocol`);
      }
    }
  };

  const addChecklistItem = () => {
    if (!newChecklistText.trim()) return;
    setChecklist(prev => [...prev, newChecklistText.trim()]);
    setNewChecklistText('');
  };

  const removeChecklistItem = (index: number) => {
    setChecklist(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !room.trim() || !dueDate) {
      setError('Please provide Title, Room, and Due Date');
      return;
    }

    setError(null);
    setSaving(true);

    try {
      const url = choreToEdit ? `/api/chores/${choreToEdit.id}` : '/api/chores';
      const method = choreToEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          room,
          assignedTo,
          dueDate,
          frequency,
          priority,
          pointsReward,
          estimatedMinutes,
          checklist: checklist.map((t, idx) => ({ id: `cl-${idx}`, text: t })),
          createdBy: currentAdmin.id
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save chore');

      onChoreSaved(data.chore);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Error saving chore');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-stone-200 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#4C0519] bg-[#6B0D28] text-white flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-400 text-[#4C0519] flex items-center justify-center font-bold">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white">
                {choreToEdit ? 'Edit Campus Custodial Task' : 'Assign New Campus Custodial Routine'}
              </h3>
              <p className="text-xs text-amber-200">Configure building zone, custodial assignee, checklist &amp; points</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-amber-200 hover:text-white hover:bg-black/20 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-300 text-xs text-rose-800 rounded-xl">
              {error}
            </div>
          )}

          {/* Room Selection */}
          <div>
            <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider mb-1.5 flex items-center justify-between">
              <span className="flex items-center space-x-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#6B0D28]" />
                <span>Room / Campus Zone *</span>
              </span>
              <span className="text-[10px] text-stone-500 font-medium">
                {roomList.length} locations available
              </span>
            </label>

            {/* Custom Searchable & Scrollable Dropdown Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsRoomDropdownOpen(!isRoomDropdownOpen)}
                className="w-full bg-stone-50 border border-stone-300 hover:border-stone-400 rounded-xl px-3.5 py-2.5 text-xs text-stone-900 font-medium flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-[#6B0D28] transition-colors"
              >
                <span className="truncate flex items-center space-x-2">
                  <MapPin className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                  <span className="font-bold text-stone-900">{room || 'Select a campus zone...'}</span>
                </span>
                <ChevronDown className={`w-4 h-4 text-stone-500 transition-transform duration-200 ${isRoomDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {isRoomDropdownOpen && (
                <div className="absolute z-30 mt-1.5 w-full bg-white border border-stone-200 rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                  <div className="p-2 border-b border-stone-100 bg-stone-50">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-stone-400" />
                      <input
                        type="text"
                        placeholder="Search campus locations..."
                        value={roomSearchQuery}
                        onChange={(e) => setRoomSearchQuery(e.target.value)}
                        className="w-full bg-white border border-stone-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-1 focus:ring-[#6B0D28]"
                        autoFocus
                      />
                    </div>
                  </div>

                  <div className="max-h-48 overflow-y-auto no-scrollbar p-1.5 divide-y divide-stone-50 space-y-0.5">
                    {filteredRooms.length === 0 ? (
                      <div className="p-3 text-center text-xs text-stone-400">No matching campus zones found</div>
                    ) : (
                      filteredRooms.map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => {
                            handleRoomChange(r);
                            setIsRoomDropdownOpen(false);
                            setRoomSearchQuery('');
                          }}
                          className={`w-full px-3 py-2 rounded-lg text-xs text-left transition-colors flex items-center justify-between ${
                            room === r
                              ? 'bg-amber-50 text-[#6B0D28] font-bold'
                              : 'text-stone-700 hover:bg-stone-100'
                          }`}
                        >
                          <span className="truncate pr-2">{r}</span>
                          {room === r && <Check className="w-3.5 h-3.5 text-[#6B0D28] shrink-0" />}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Chore Title */}
          <div>
            <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider mb-1.5">
              Chore Title
            </label>
            <input
              id="input-chore-title"
              type="text"
              placeholder="e.g., Chemistry Lab Resin Desks Deep Sanitize"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#6B0D28]"
              required
            />
          </div>

          {/* Assignee & Due Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider mb-1.5">
                Assign to Custodian
              </label>
              <select
                id="select-chore-assignee"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2.5 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#6B0D28]"
              >
                <option value="unassigned">Open / Unassigned</option>
                {staffList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (@{s.username})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider mb-1.5 flex items-center space-x-1">
                <Calendar className="w-3.5 h-3.5 text-stone-500" />
                <span>Due Date</span>
              </label>
              <input
                id="input-chore-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#6B0D28]"
                required
              />
            </div>
          </div>

          {/* Frequency, Priority, Points */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-stone-700 uppercase mb-1 whitespace-nowrap">
                Frequency
              </label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                className="w-full bg-stone-50 border border-stone-300 rounded-xl px-2.5 py-2 text-xs text-stone-900"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="biweekly">Bi-Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="once">Once</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-stone-700 uppercase mb-1 whitespace-nowrap">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full bg-stone-50 border border-stone-300 rounded-xl px-2.5 py-2 text-xs text-stone-900"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <label className="block text-[11px] font-bold text-stone-700 uppercase mb-1 whitespace-nowrap">
                Points Reward
              </label>
              <input
                type="number"
                min="10"
                step="5"
                value={pointsReward}
                onChange={(e) => setPointsReward(Math.max(10, parseInt(e.target.value) || 10))}
                className="w-full bg-stone-50 border border-stone-300 rounded-xl px-2.5 py-2 text-xs text-[#6B0D28] font-bold"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider mb-1.5">
              Protocol Guidance &amp; Details
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide clear cleaning guidance for the custodial crew..."
              className="w-full bg-stone-50 border border-stone-300 rounded-xl p-3 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#6B0D28] resize-none"
            />
          </div>

          {/* Checklist Items */}
          <div>
            <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider mb-1.5 flex items-center justify-between">
              <span>Required Checklist Protocol Items</span>
              <span className="text-[10px] text-stone-500 font-normal">{checklist.length} items</span>
            </label>

            <div className="space-y-1.5 mb-2 max-h-36 overflow-y-auto">
              {checklist.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between bg-stone-50 px-3 py-1.5 rounded-lg border border-stone-200 text-xs text-stone-800"
                >
                  <div className="flex items-center space-x-2 truncate">
                    <CheckSquare className="w-3.5 h-3.5 text-[#6B0D28] shrink-0" />
                    <span className="truncate">{item}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeChecklistItem(idx)}
                    className="text-stone-400 hover:text-rose-600 p-1 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex space-x-2">
              <input
                type="text"
                value={newChecklistText}
                onChange={(e) => setNewChecklistText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addChecklistItem();
                  }
                }}
                placeholder="Add another protocol step..."
                className="flex-1 bg-stone-50 border border-stone-300 rounded-xl px-3 py-2 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#6B0D28]"
              />
              <button
                type="button"
                onClick={addChecklistItem}
                className="px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-bold flex items-center space-x-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="pt-3 border-t border-stone-200 flex items-center justify-end space-x-2.5">
            <button
              type="button"
              onClick={onClose}
              className="py-1.5 px-3 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold rounded-xl transition-colors min-h-[36px]"
            >
              Cancel
            </button>
            <button
              id="btn-save-chore-schedule"
              type="submit"
              disabled={saving}
              className="py-1.5 px-3.5 bg-amber-500 hover:bg-amber-400 text-[#4C0519] text-xs font-bold rounded-xl shadow-sm transition-all flex items-center space-x-1.5 disabled:opacity-50 min-h-[36px]"
            >
              {saving ? (
                <div className="w-4 h-4 border-2 border-[#4C0519]/30 border-t-[#4C0519] rounded-full animate-spin" />
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>{choreToEdit ? 'Update Schedule' : 'Assign Chore'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
