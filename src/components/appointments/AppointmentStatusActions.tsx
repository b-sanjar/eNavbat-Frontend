import React from 'react';
import { Box, Button } from '@mui/material';
import axios from 'axios';
import appointmentService from '../../services/appointment.service';
import { STATUS_ACTIONS, STATUS_TRANSITIONS, getStatusMeta } from '../../constants/appointmentStatus';
import type { Appointment, AppointmentStatus } from '../../types';
import { getErrorMessage, notifyError, notifySuccess } from '../../utils/toast';

interface Props {
  appointment: Appointment;
  /** Staff move a visit through its statuses; a patient can only cancel. */
  mode: 'staff' | 'patient';
  onChanged: (appointment: Appointment) => void;
}

const AppointmentStatusActions: React.FC<Props> = ({ appointment, mode, onChanged }) => {
  const [saving, setSaving] = React.useState<AppointmentStatus | null>(null);

  const next = (STATUS_TRANSITIONS[appointment.status] ?? []).filter(
    (status) => mode === 'staff' || status === 'cancelled'
  );
  if (next.length === 0) {
    return null;
  }

  const change = async (status: AppointmentStatus) => {
    setSaving(status);
    try {
      const updated =
        mode === 'patient'
          ? await appointmentService.cancelAppointment(appointment.id)
          : await appointmentService.updateStatus(appointment.id, status);
      onChanged({ ...appointment, ...updated });
      notifySuccess(`Navbat holati: ${getStatusMeta(status).label}`);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        notifyError("Bu navbatning holati allaqachon o'zgargan. Sahifani yangilang.");
      } else {
        notifyError(getErrorMessage(err, "Navbat holatini o'zgartirib bo'lmadi"));
      }
    } finally {
      setSaving(null);
    }
  };

  return (
    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2 }}>
      {next.map((status) => {
        const action = STATUS_ACTIONS[status];
        if (!action) return null;
        return (
          <Button
            key={status}
            variant={status === 'cancelled' ? 'outlined' : 'contained'}
            color={action.color}
            disabled={saving !== null}
            onClick={() => void change(status)}
          >
            {saving === status ? 'Saqlanmoqda...' : mode === 'patient' ? 'Navbatni bekor qilish' : action.label}
          </Button>
        );
      })}
    </Box>
  );
};

export default AppointmentStatusActions;
