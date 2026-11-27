import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { appointmentAPI } from '../../services/api';
import { toast } from 'react-toastify';

export const bookAppointment = createAsyncThunk('appointments/book', async (data, { rejectWithValue }) => {
  try {
    const res = await appointmentAPI.book(data);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Booking failed');
  }
});

export const fetchAppointments = createAsyncThunk('appointments/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const res = await appointmentAPI.getAll(params);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch');
  }
});

export const fetchAppointmentById = createAsyncThunk('appointments/fetchById', async (id, { rejectWithValue }) => {
  try {
    const res = await appointmentAPI.getById(id);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed');
  }
});

export const updateAppointment = createAsyncThunk('appointments/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await appointmentAPI.update(id, data);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Update failed');
  }
});

export const cancelAppointment = createAsyncThunk('appointments/cancel', async ({ id, reason }, { rejectWithValue }) => {
  try {
    const res = await appointmentAPI.cancel(id, { reason });
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Cancellation failed');
  }
});

export const fetchTodayAppointments = createAsyncThunk('appointments/fetchToday', async (_, { rejectWithValue }) => {
  try {
    const res = await appointmentAPI.getTodayDoctor();
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed');
  }
});

export const fetchUpcomingAppointments = createAsyncThunk('appointments/fetchUpcoming', async (_, { rejectWithValue }) => {
  try {
    const res = await appointmentAPI.getUpcoming();
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed');
  }
});

const appointmentSlice = createSlice({
  name: 'appointments',
  initialState: {
    appointments: [],
    currentAppointment: null,
    todayAppointments: [],
    upcomingAppointments: [],
    pagination: null,
    loading: false,
    bookingLoading: false,
    error: null,
  },
  reducers: {
    clearCurrentAppointment: (state) => { state.currentAppointment = null; },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(bookAppointment.pending, (state) => { state.bookingLoading = true; state.error = null; })
      .addCase(bookAppointment.fulfilled, (state, action) => {
        state.bookingLoading = false;
        state.appointments.unshift(action.payload);
        toast.success('Appointment booked successfully!');
      })
      .addCase(bookAppointment.rejected, (state, action) => {
        state.bookingLoading = false;
        state.error = action.payload;
        toast.error(action.payload);
      })
      .addCase(fetchAppointments.pending, (state) => { state.loading = true; })
      .addCase(fetchAppointments.fulfilled, (state, action) => {
        state.loading = false;
        state.appointments = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchAppointments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchAppointmentById.fulfilled, (state, action) => {
        state.currentAppointment = action.payload;
      })
      .addCase(updateAppointment.fulfilled, (state, action) => {
        const idx = state.appointments.findIndex((a) => a._id === action.payload._id);
        if (idx !== -1) state.appointments[idx] = action.payload;
        state.currentAppointment = action.payload;
        // also sync today + upcoming arrays
        const todayIdx = state.todayAppointments.findIndex((a) => a._id === action.payload._id);
        if (todayIdx !== -1) state.todayAppointments[todayIdx] = action.payload;
        const upcomingIdx = state.upcomingAppointments.findIndex((a) => a._id === action.payload._id);
        if (upcomingIdx !== -1) state.upcomingAppointments[upcomingIdx] = action.payload;
        toast.success('Appointment updated');
      })
      .addCase(updateAppointment.rejected, (state, action) => {
        toast.error(action.payload);
      })
      .addCase(cancelAppointment.fulfilled, (state, action) => {
        const idx = state.appointments.findIndex((a) => a._id === action.payload._id);
        if (idx !== -1) state.appointments[idx] = action.payload;
        const todayIdx = state.todayAppointments.findIndex((a) => a._id === action.payload._id);
        if (todayIdx !== -1) state.todayAppointments[todayIdx] = action.payload;
        const upcomingIdx = state.upcomingAppointments.findIndex((a) => a._id === action.payload._id);
        if (upcomingIdx !== -1) state.upcomingAppointments[upcomingIdx] = action.payload;
        toast.success('Appointment cancelled');
      })
      .addCase(cancelAppointment.rejected, (state, action) => {
        toast.error(action.payload);
      })
      .addCase(fetchTodayAppointments.fulfilled, (state, action) => {
        state.todayAppointments = action.payload;
      })
      .addCase(fetchUpcomingAppointments.fulfilled, (state, action) => {
        state.upcomingAppointments = action.payload;
      });
  },
});

export const { clearCurrentAppointment, clearError } = appointmentSlice.actions;
export default appointmentSlice.reducer;
