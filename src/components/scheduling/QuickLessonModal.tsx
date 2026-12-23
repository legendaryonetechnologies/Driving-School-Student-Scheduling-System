import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/database/db';
import { schedulePracticalLessonTx } from '@/database/transactions/operations';
import { Modal } from '@/components/dialogs/Modal';
import { Button } from '@/components/ui/Button';
import { todayISO } from '@/lib/utils';
import { useAppStore } from '@/stores/useAppStore';
import { ROLE_DEFINITIONS } from '@/config/roles';

interface QuickLessonModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultDate?: string;
  defaultStartTime?: string;
  defaultInstructorId?: string;
  defaultVehicleId?: string;
  defaultStudentId?: string;
}

export function QuickLessonModal({
  open,
  onOpenChange,
  defaultDate,
  defaultStartTime,
  defaultInstructorId,
  defaultVehicleId,
  defaultStudentId,
}: QuickLessonModalProps) {
  const branchId = useAppStore((s) => s.selectedBranchId);
  const currentRole = useAppStore((s) => s.currentRole);
  const students = useLiveQuery(() => db.students.toArray(), []) ?? [];
  const enrolments = useLiveQuery(() => db.enrolments.toArray(), []) ?? [];
  const instructors = useLiveQuery(() => db.instructors.toArray(), []) ?? [];
  const vehicles = useLiveQuery(() => db.vehicles.toArray(), []) ?? [];

  const activeStudents = students.filter(
    (s) => (branchId === 'all' || s.branchId === branchId) && s.status !== 'Archived' && s.status !== 'Withdrawn'
  );

  const [studentId, setStudentId] = useState(defaultStudentId ?? '');
  const [instructorId, setInstructorId] = useState(defaultInstructorId ?? '');
  const [vehicleId, setVehicleId] = useState(defaultVehicleId ?? '');
  const [date, setDate] = useState(defaultDate ?? todayISO());
  const [startTime, setStartTime] = useState(defaultStartTime ?? '09:00');
  const [durationMin, setDurationMin] = useState(60);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setErrorMsg('');
      if (defaultDate) setDate(defaultDate);
      if (defaultStartTime) setStartTime(defaultStartTime);
      if (defaultInstructorId) setInstructorId(defaultInstructorId);
      if (defaultVehicleId) setVehicleId(defaultVehicleId);
      if (defaultStudentId) setStudentId(defaultStudentId);
    }
  }, [open, defaultDate, defaultStartTime, defaultInstructorId, defaultVehicleId, defaultStudentId]);

  const studentEnrolments = enrolments.filter((e) => e.studentId === studentId && e.status === 'Active');
  const selectedEnrolment = studentEnrolments[0];
  const selectedBranchId = selectedEnrolment?.branchId ?? (branchId !== 'all' ? branchId : '');

  const compatibleInstructors = instructors.filter(
    (i) =>
      i.active &&
      (!selectedBranchId || i.branchId === selectedBranchId) &&
      (!selectedEnrolment || i.supportedCategories.includes(selectedEnrolment.preferredVehicleCategory))
  );

  const compatibleVehicles = vehicles.filter(
    (v) =>
      (!selectedBranchId || v.branchId === selectedBranchId) &&
      (!selectedEnrolment || v.category === selectedEnrolment.preferredVehicleCategory)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!studentId || !selectedEnrolment || !instructorId || !vehicleId) {
      setErrorMsg('Please select an active student, instructor, and training vehicle.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await schedulePracticalLessonTx({
        studentId,
        enrolmentId: selectedEnrolment.id,
        instructorId,
        vehicleId,
        date,
        startTime,
        durationMin,
        notes: notes || undefined,
        roleLabel: ROLE_DEFINITIONS[currentRole].name,
      });
      if (!res.ok) {
        setErrorMsg(res.error ?? 'Scheduling conflict detected.');
        return;
      }
      toast.success(`Scheduled ${res.lesson?.lessonRef} for ${date} at ${startTime}`);
      setNotes('');
      onOpenChange(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Schedule Practical Driving Lesson"
      description="Validated transactionally against student, instructor, vehicle, maintenance blocks and lesson credits."
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="flex items-start gap-2 rounded-lg border border-[#C84A4A]/35 bg-[#C84A4A]/10 px-3 py-2.5 text-[12.5px] text-[#a33333] dark:text-[#f5b0b0]">
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="sm:col-span-2">
            <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1">
              Student *
            </label>
            <select
              value={studentId}
              onChange={(e) => {
                setStudentId(e.target.value);
                setErrorMsg('');
              }}
              className="h-9 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px] text-[var(--text-primary)]"
              required
            >
              <option value="">Select student...</option>
              {activeStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.studentId})
                </option>
              ))}
            </select>
            {selectedEnrolment && (
              <p className="mt-1 text-[11px] text-[#087F8C] dark:text-[#70D6DC] flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />
                {selectedEnrolment.courseNameSnapshot} · {selectedEnrolment.preferredVehicleCategory} ({selectedEnrolment.preferredTransmission})
              </p>
            )}
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1">
              Lesson Date *
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-9 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1">
                Start Time *
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="h-9 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-2.5 text-[13px]"
                required
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1">
                Duration
              </label>
              <select
                value={durationMin}
                onChange={(e) => setDurationMin(Number(e.target.value))}
                className="h-9 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-2.5 text-[13px]"
              >
                <option value={45}>45 min</option>
                <option value={60}>60 min</option>
                <option value={90}>90 min</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1">
              Instructor *
            </label>
            <select
              value={instructorId}
              onChange={(e) => setInstructorId(e.target.value)}
              className="h-9 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]"
              required
            >
              <option value="">Select compatible instructor...</option>
              {compatibleInstructors.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name} — {i.specialisation} ({i.availabilityStatus})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1">
              Training Vehicle *
            </label>
            <select
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
              className="h-9 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]"
              required
            >
              <option value="">Select compatible vehicle...</option>
              {compatibleVehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.vehicleCode} — {v.nickname} ({v.transmission}, {v.status})
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1">
              Instructor / Scheduling Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Optional focus area or pickup placeholder..."
              className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 py-2 text-[13px]"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-color)]">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Validating & Saving...' : 'Confirm Lesson'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
