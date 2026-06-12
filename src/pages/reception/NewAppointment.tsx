import React from 'react';
import { Box, Card, CardContent, TextField, MenuItem, Button, Alert } from '@mui/material';
import PageLayout from '../../components/common/PageLayout';
import userService from '../../services/user.service';
import departmentService from '../../services/department.service';
import doctorService from '../../services/doctor.service';
import appointmentService from '../../services/appointment.service';
import { APPOINTMENT_DURATION } from '../../constants/config';
import { getErrorMessage, notifyError, notifySuccess } from '../../utils/toast';

const ReceptionNewAppointment: React.FC = () => {
  const [patients, setPatients] = React.useState<Array<{ id: string; name: string; phone: string }>>([]);
  const [departments, setDepartments] = React.useState<Array<{ id: string; name: string }>>([]);
  const [doctors, setDoctors] = React.useState<Array<{ id: string; name: string }>>([]);
  const [slots, setSlots] = React.useState<Array<{ time: string; isAvailable: boolean }>>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [formData, setFormData] = React.useState({
    patientId: '',
    departmentId: '',
    doctorId: '',
    date: '',
    time: '',
  });

  React.useEffect(() => {
    const loadInitial = async () => {
      try {
        const [patientData, departmentData] = await Promise.all([
          userService.getUsers('patient'),
          departmentService.getDepartments(),
        ]);
        setPatients(patientData.map((p) => ({ id: p.id, name: `${p.firstName} ${p.lastName}`, phone: p.phone })));
        setDepartments(departmentData.filter((d) => d.isActive).map((d) => ({ id: d.id, name: d.name })));
      } catch {
        setPatients([]);
        setDepartments([]);
      }
    };
    loadInitial();
  }, []);

  React.useEffect(() => {
    const loadDoctors = async () => {
      if (!formData.departmentId) {
        setDoctors([]);
        return;
      }
      try {
        const data = await doctorService.getDoctors(formData.departmentId);
        setDoctors(data.map((doc) => ({ id: doc.id, name: `${doc.firstName} ${doc.lastName}` })));
      } catch {
        setDoctors([]);
      }
    };
    loadDoctors();
  }, [formData.departmentId]);

  React.useEffect(() => {
    const loadSchedule = async () => {
      if (!formData.doctorId || !formData.date) {
        setSlots([]);
        return;
      }
      try {
        const schedule = await doctorService.getDoctorSchedule(formData.doctorId, formData.date);
        setSlots(schedule.slots ?? []);
      } catch {
        setSlots([]);
      }
    };
    loadSchedule();
  }, [formData.doctorId, formData.date]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      if (name === 'departmentId') {
        return { ...prev, departmentId: value, doctorId: '', time: '' };
      }
      if (name === 'doctorId') {
        return { ...prev, doctorId: value, time: '' };
      }
      if (name === 'date') {
        return { ...prev, date: value, time: '' };
      }
      return { ...prev, [name]: value };
    });
    if (name === 'departmentId') {
      setDoctors([]);
      setSlots([]);
    }
    if (name === 'doctorId' || name === 'date') {
      setSlots([]);
    }
  };

  const handleSubmit = async () => {
    setError('');
    if (!formData.patientId || !formData.departmentId || !formData.doctorId || !formData.date || !formData.time) {
      const message = 'Barcha maydonlarni to‘ldiring';
      setError(message);
      notifyError(message);
      return;
    }
    setLoading(true);
    try {
      await appointmentService.createAppointment({
        patientId: formData.patientId,
        doctorId: formData.doctorId,
        departmentId: formData.departmentId,
        date: formData.date,
        time: formData.time,
        duration: APPOINTMENT_DURATION,
        status: 'pending',
      });
      setFormData({ patientId: '', departmentId: '', doctorId: '', date: '', time: '' });
      setSlots([]);
      notifySuccess('Navbat muvaffaqiyatli yaratildi');
    } catch (err) {
      const message = getErrorMessage(err, 'Navbat yaratishda xatolik yuz berdi');
      setError(message);
      notifyError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout
      title="Yangi navbat"
      subtitle="Registratura orqali navbat yozish."
      action={<Button variant="contained" onClick={handleSubmit} disabled={loading}>{loading ? 'Saqlanmoqda...' : 'Saqlash'}</Button>}
    >
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Card>
        <CardContent>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
            <TextField label="Bemor" name="patientId" select value={formData.patientId} onChange={handleChange}>
              {patients.map((patient) => (
                <MenuItem key={patient.id} value={patient.id}>
                  {patient.name} • {patient.phone}
                </MenuItem>
              ))}
            </TextField>
            <TextField label="Bo'lim" name="departmentId" select value={formData.departmentId} onChange={handleChange}>
              {departments.map((dep) => (
                <MenuItem key={dep.id} value={dep.id}>
                  {dep.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField label="Shifokor" name="doctorId" select value={formData.doctorId} onChange={handleChange} disabled={!formData.departmentId}>
              {doctors.map((doctor) => (
                <MenuItem key={doctor.id} value={doctor.id}>
                  {doctor.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField label="Sana" name="date" type="date" value={formData.date} onChange={handleChange} InputLabelProps={{ shrink: true }} />
            <TextField label="Vaqt" name="time" select value={formData.time} onChange={handleChange} disabled={!formData.doctorId || !formData.date}>
              {slots.filter((slot) => slot.isAvailable).map((slot) => (
                <MenuItem key={slot.time} value={slot.time}>
                  {slot.time}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        </CardContent>
      </Card>
    </PageLayout>
  );
};

export default ReceptionNewAppointment;
