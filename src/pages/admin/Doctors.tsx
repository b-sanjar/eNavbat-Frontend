import React from 'react';
import { Stack, Card, CardContent, Typography, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Box, useTheme, alpha, MenuItem } from '@mui/material';
import { Add, LocalHospital } from '@mui/icons-material';
import PageLayout from '../../components/common/PageLayout';
import doctorService from '../../services/doctor.service';
import departmentService from '../../services/department.service';
import type { Doctor } from '../../types';
import { getErrorMessage, notifyError, notifySuccess } from '../../utils/toast';

const AdminDoctors: React.FC = () => {
  const theme = useTheme();
  const [open, setOpen] = React.useState(false);
  const [formData, setFormData] = React.useState({
    firstName: '',
    lastName: '',
    specialization: '',
    phone: '',
    email: '',
    departmentId: '',
    password: '',
  });
  const [loading, setLoading] = React.useState(false);
  const [doctors, setDoctors] = React.useState<Doctor[]>([]);
  const [selectedDoctor, setSelectedDoctor] = React.useState<Doctor | null>(null);
  const [departments, setDepartments] = React.useState<Array<{ id: string; name: string }>>([]);

  const fallbackDoctors = React.useMemo(
    () => [
      { id: 'd-1', firstName: 'Abdullayev', lastName: 'Jasur', specialization: 'Terapevt', departmentId: 'unassigned', experience: 0, education: [], rating: 0, workingHours: [], price: 0, role: 'doctor', email: '', phone: '', createdAt: '' },
      { id: 'd-2', firstName: 'Karimova', lastName: 'Nodira', specialization: 'Kardiolog', departmentId: 'unassigned', experience: 0, education: [], rating: 0, workingHours: [], price: 0, role: 'doctor', email: '', phone: '', createdAt: '' },
    ] as Doctor[],
    []
  );

  React.useEffect(() => {
    const loadDepartments = async () => {
      try {
        const data = await departmentService.getDepartments();
        setDepartments(data.filter((dep) => dep.isActive).map((dep) => ({ id: dep.id, name: dep.name })));
      } catch {
        setDepartments([]);
      }
    };

    const loadDoctors = async () => {
      try {
        const data = await doctorService.getDoctors();
        setDoctors(data);
      } catch {
        setDoctors(fallbackDoctors);
      }
    };
    loadDepartments();
    loadDoctors();
  }, [fallbackDoctors]);

  React.useEffect(() => {
    if (!formData.departmentId && departments.length > 0) {
      setFormData((prev) => ({ ...prev, departmentId: departments[0].id }));
    }
  }, [departments, formData.departmentId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await doctorService.createDoctor({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        specialization: formData.specialization,
        departmentId: formData.departmentId || 'unassigned',
      });
      const data = await doctorService.getDoctors();
      setDoctors(data);
      setFormData({ firstName: '', lastName: '', specialization: '', phone: '', email: '', departmentId: '', password: '' });
      handleClose();
      notifySuccess('Yangi shifokor muvaffaqiyatli qo‘shildi');
    } catch (err) {
      notifyError(getErrorMessage(err, "Shifokorni saqlashda xatolik yuz berdi"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout
      title="Shifokorlar"
      subtitle="Shifokorlarni boshqarish va yangilarini qo'shish."
      action={
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setOpen(true)}
          sx={{
            borderRadius: 2,
            fontWeight: 700,
            background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
          }}
        >
          Yangi shifokor
        </Button>
      }
    >
      <Stack spacing={2}>
        {doctors.map((doctor) => (
          <Card key={doctor.id} variant="outlined" onClick={() => setSelectedDoctor(doctor)} sx={{ cursor: 'pointer' }}>
            <CardContent>
              <Typography variant="h6">{doctor.firstName} {doctor.lastName}</Typography>
              <Typography variant="body2" color="text.secondary">
                {doctor.specialization}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Stack>

      <Dialog open={Boolean(selectedDoctor)} onClose={() => setSelectedDoctor(null)} fullWidth maxWidth="sm">
        <DialogTitle>Shifokor ma'lumotlari</DialogTitle>
        {selectedDoctor && (
          <DialogContent>
            <Box sx={{ display: 'grid', gap: 1.5 }}>
              <Typography variant="subtitle2">Ism: <strong>{selectedDoctor.firstName} {selectedDoctor.lastName}</strong></Typography>
              <Typography variant="subtitle2">Mutaxassislik: <strong>{selectedDoctor.specialization}</strong></Typography>
              <Typography variant="subtitle2">Telefon: <strong>{selectedDoctor.phone || '—'}</strong></Typography>
              <Typography variant="subtitle2">Email: <strong>{selectedDoctor.email || '—'}</strong></Typography>
              <Typography variant="subtitle2">Tajriba: <strong>{selectedDoctor.experience ?? 0} yil</strong></Typography>
              <Typography variant="subtitle2">Reyting: <strong>{selectedDoctor.rating ?? '—'}</strong></Typography>
              <Typography variant="subtitle2">Narx: <strong>{selectedDoctor.price ?? 0} soʻm</strong></Typography>
            </Box>
          </DialogContent>
        )}
        <DialogActions>
          <Button onClick={() => setSelectedDoctor(null)} variant="outlined">Yopish</Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={open}
        onClose={handleClose}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: 3,
            background: theme.palette.mode === 'dark'
              ? alpha('#0b1220', 0.92)
              : alpha('#ffffff', 0.98),
            backdropFilter: 'blur(12px)',
            border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
            boxShadow: theme.palette.mode === 'dark'
              ? '0 24px 60px rgba(0, 0, 0, 0.5)'
              : '0 24px 60px rgba(15, 23, 42, 0.18)',
          },
        }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5, fontWeight: 700 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
              color: '#fff',
              boxShadow: `0 10px 20px ${alpha(theme.palette.primary.main, 0.35)}`,
            }}
          >
            <LocalHospital fontSize="small" />
          </Box>
          Yangi shifokor qo'shish
        </DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <Box sx={{ display: 'grid', gap: 2, mt: 1 }}>
            <TextField
              label="Bo'lim"
              name="departmentId"
              select
              value={formData.departmentId}
              onChange={handleChange}
              fullWidth
              required
              helperText={departments.length === 0 ? 'Bo‘limlar topilmadi' : ''}
            >
              {departments.map((dep) => (
                <MenuItem key={dep.id} value={dep.id}>
                  {dep.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Ism"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              fullWidth
              required
            />
            <TextField
              label="Familiya"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              fullWidth
              required
            />
            <TextField
              label="Mutaxassislik"
              name="specialization"
              value={formData.specialization}
              onChange={handleChange}
              fullWidth
              required
            />
            <TextField
              label="Telefon"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              fullWidth
            />
            <TextField
              label="Email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              fullWidth
              type="email"
            />
            <TextField
              label="Parol"
              name="password"
              value={formData.password}
              onChange={handleChange}
              fullWidth
              type="password"
              helperText="Shifokor tizimga kirishi uchun parol"
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={handleClose} variant="outlined" sx={{ borderRadius: 2, fontWeight: 600 }}>
            Bekor qilish
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={loading}
            sx={{
              borderRadius: 2,
              fontWeight: 700,
              background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
            }}
          >
            {loading ? 'Saqlanmoqda...' : 'Saqlash'}
          </Button>
        </DialogActions>
      </Dialog>
    </PageLayout>
  );
};

export default AdminDoctors;
