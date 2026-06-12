import React from 'react';
import { Box, Card, CardContent, Typography, Chip } from '@mui/material';
import PageLayout from '../../components/common/PageLayout';
import doctorService from '../../services/doctor.service';
import authService from '../../services/auth.service';

const DoctorSchedule: React.FC = () => {
  const [slots, setSlots] = React.useState<string[]>([]);

  React.useEffect(() => {
    const loadSchedule = async () => {
      const user = authService.getUser();
      if (!user?.id) {
        setSlots([]);
        return;
      }
      try {
        const doctorProfile = await doctorService.getDoctorByUser(user.id);
        const today = new Date().toISOString().slice(0, 10);
        const schedule = await doctorService.getDoctorSchedule(doctorProfile.id, today);
        setSlots(schedule.slots.filter((slot) => slot.isAvailable).map((slot) => slot.time));
      } catch {
        setSlots([]);
      }
    };
    loadSchedule();
  }, []);

  return (
    <PageLayout title="Jadval" subtitle="Ish jadvali va bo'sh vaqtlar.">
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Bugungi jadval
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {slots.map((slot) => (
              <Chip key={slot} label={slot} color="primary" variant="outlined" />
            ))}
          </Box>
        </CardContent>
      </Card>
    </PageLayout>
  );
};

export default DoctorSchedule;
