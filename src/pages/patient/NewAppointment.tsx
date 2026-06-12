import React from 'react';
import { Alert, Box, Button, Card, CardContent, Typography, TextField, MenuItem, useTheme, alpha } from '@mui/material';
import PageLayout from '../../components/common/PageLayout';
import departmentService from '../../services/department.service';
import doctorService from '../../services/doctor.service';
import appointmentService from '../../services/appointment.service';
import authService from '../../services/auth.service';
import { APPOINTMENT_DURATION } from '../../constants/config';
import { getErrorMessage, notifyError, notifySuccess } from '../../utils/toast';

const PatientNewAppointment: React.FC = () => {
  const theme = useTheme();
  const [departments, setDepartments] = React.useState<Array<{ id: string; name: string }>>([]);
  const [doctors, setDoctors] = React.useState<Array<{ id: string; name: string }>>([]);
  const [slots, setSlots] = React.useState<Array<{ time: string; isAvailable: boolean }>>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [formData, setFormData] = React.useState({
    departmentId: '',
    doctorId: '',
    date: '',
    time: '',
    notes: '',
  });

  React.useEffect(() => {
    const loadDepartments = async () => {
      try {
        const data = await departmentService.getDepartments();
        setDepartments(
          data
            .filter((dep) => dep.isActive)
            .map((dep) => ({ id: dep.id, name: dep.name }))
        );
      } catch {
        setDepartments([]);
      }
    };
    loadDepartments();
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
    setLoading(true);
    try {
      const user = authService.getUser();
      if (!user?.id) {
        throw new Error('Avval tizimga kiring');
      }
      if (!formData.departmentId || !formData.doctorId || !formData.date || !formData.time) {
        throw new Error('Barcha maydonlarni to‘ldiring');
      }

      await appointmentService.createAppointment({
        patientId: user.id,
        doctorId: formData.doctorId,
        departmentId: formData.departmentId,
        date: formData.date,
        time: formData.time,
        duration: APPOINTMENT_DURATION,
        status: 'pending',
        notes: formData.notes,
      });

      setFormData({ departmentId: '', doctorId: '', date: '', time: '', notes: '' });
      setSlots([]);
      notifySuccess('Navbat muvaffaqiyatli yaratildi');
    } catch (err) {
      const message = getErrorMessage(err, 'Xatolik yuz berdi');
      setError(message);
      notifyError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout
      title="Yangi navbat"
      subtitle="Shifokor va qulay vaqtni tanlab navbat oling."
      action={
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={loading}
          sx={{
            borderRadius: 2,
            fontWeight: 700,
            background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
          }}
        >
          {loading ? 'Saqlanmoqda...' : 'Navbatni tasdiqlash'}
        </Button>
      }
    >
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' } }}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Navbat ma'lumotlari
            </Typography>
            <Box sx={{ display: 'grid', gap: 2 }}>
              <TextField
                label="Bo'lim"
                name="departmentId"
                select
                value={formData.departmentId}
                onChange={handleChange}
                helperText={departments.length === 0 ? 'Bo‘limlar topilmadi' : ''}
              >
                {departments.map((dep) => (
                  <MenuItem key={dep.id} value={dep.id}>
                    {dep.name}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Shifokor"
                name="doctorId"
                select
                value={formData.doctorId}
                onChange={handleChange}
                disabled={!formData.departmentId}
                helperText={formData.departmentId && doctors.length === 0 ? 'Shifokor topilmadi' : ''}
              >
                {doctors.map((doctor) => (
                  <MenuItem key={doctor.id} value={doctor.id}>
                    {doctor.name}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Sana"
                name="date"
                type="date"
                value={formData.date}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="Vaqt"
                name="time"
                select
                value={formData.time}
                onChange={handleChange}
                disabled={!formData.doctorId || !formData.date}
                helperText={formData.doctorId && formData.date && slots.length === 0 ? 'Bo‘sh vaqt topilmadi' : ''}
              >
                {slots.filter((slot) => slot.isAvailable).map((slot) => (
                  <MenuItem key={slot.time} value={slot.time}>
                    {slot.time}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Qo'shimcha izoh"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                multiline
                rows={3}
              />
            </Box>
          </CardContent>
        </Card>
        <Card
          sx={{
            borderRadius: 3,
            background: theme.palette.mode === 'dark'
              ? alpha('#0b1220', 0.8)
              : alpha('#ffffff', 0.9),
            border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
          }}
        >
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Jadval holati
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Tanlangan shifokor va sana bo‘yicha bo‘sh vaqtlar ro‘yxati ko‘rsatiladi.
            </Typography>
            {slots.length > 0 && (
              <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {slots.filter((slot) => slot.isAvailable).map((slot) => (
                  <Box
                    key={slot.time}
                    sx={{
                      px: 1.5,
                      py: 0.5,
                      borderRadius: 2,
                      background: alpha(theme.palette.primary.main, 0.12),
                      fontWeight: 600,
                    }}
                  >
                    {slot.time}
                  </Box>
                ))}
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>
    </PageLayout>
  );
};

export default PatientNewAppointment;
