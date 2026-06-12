import React from 'react';
import { Stack, Card, CardContent, Typography, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Box, useTheme, alpha } from '@mui/material';
import { Add, Apartment } from '@mui/icons-material';
import PageLayout from '../../components/common/PageLayout';
import departmentService from '../../services/department.service';
import type { Department } from '../../types';
import { getErrorMessage, notifyError, notifySuccess } from '../../utils/toast';

const AdminDepartments: React.FC = () => {
  const theme = useTheme();
  const [open, setOpen] = React.useState(false);
  const [formData, setFormData] = React.useState({
    name: '',
    description: '',
    floor: '',
  });
  const [loading, setLoading] = React.useState(false);
  const [departments, setDepartments] = React.useState<Department[]>([]);
  const [selectedDepartment, setSelectedDepartment] = React.useState<Department | null>(null);

  const fallbackDepartments = React.useMemo(
    () => [
      { id: 'dep-1', name: 'Terapiya', description: 'Umumiy tashxis va davolash', isActive: true },
      { id: 'dep-2', name: 'Kardiologiya', description: 'Yurak kasalliklari', isActive: true },
    ] as Department[],
    []
  );

  React.useEffect(() => {
    const loadDepartments = async () => {
      try {
        const data = await departmentService.getDepartments();
        setDepartments(data);
      } catch {
        setDepartments(fallbackDepartments);
      }
    };
    loadDepartments();
  }, [fallbackDepartments]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await departmentService.createDepartment({
        name: formData.name,
        description: formData.description,
        isActive: true,
      });
      const data = await departmentService.getDepartments();
      setDepartments(data);
      setFormData({ name: '', description: '', floor: '' });
      handleClose();
      notifySuccess("Bo‘lim muvaffaqiyatli qo‘shildi");
    } catch (err) {
      notifyError(getErrorMessage(err, "Bo‘limni saqlashda xatolik yuz berdi"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout
      title="Bo'limlar"
      subtitle="Tibbiyot bo'limlarini boshqarish."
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
          Yangi bo'lim
        </Button>
      }
    >
      <Stack spacing={2}>
        {departments.map((dep) => (
          <Card key={dep.id} variant="outlined" onClick={() => setSelectedDepartment(dep)} sx={{ cursor: 'pointer' }}>
            <CardContent>
              <Typography variant="h6">{dep.name}</Typography>
              <Typography variant="body2" color="text.secondary">
                {dep.description}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Stack>

      <Dialog open={Boolean(selectedDepartment)} onClose={() => setSelectedDepartment(null)} fullWidth maxWidth="sm">
        <DialogTitle>Bo'lim ma'lumotlari</DialogTitle>
        {selectedDepartment && (
          <DialogContent>
            <Box sx={{ display: 'grid', gap: 1.5 }}>
              <Typography variant="subtitle2">Nomi: <strong>{selectedDepartment.name}</strong></Typography>
              <Typography variant="subtitle2">Tavsif: <strong>{selectedDepartment.description}</strong></Typography>
              <Typography variant="subtitle2">Status: <strong>{selectedDepartment.isActive ? 'Faol' : 'Faol emas'}</strong></Typography>
            </Box>
          </DialogContent>
        )}
        <DialogActions>
          <Button onClick={() => setSelectedDepartment(null)} variant="outlined">Yopish</Button>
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
            <Apartment fontSize="small" />
          </Box>
          Yangi bo'lim qo'shish
        </DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <Box sx={{ display: 'grid', gap: 2, mt: 1 }}>
            <TextField
              label="Bo'lim nomi"
              name="name"
              value={formData.name}
              onChange={handleChange}
              fullWidth
              required
            />
            <TextField
              label="Qisqacha tavsif"
              name="description"
              value={formData.description}
              onChange={handleChange}
              fullWidth
              required
              multiline
              rows={3}
            />
            <TextField
              label="Qavat"
              name="floor"
              value={formData.floor}
              onChange={handleChange}
              fullWidth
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

export default AdminDepartments;
