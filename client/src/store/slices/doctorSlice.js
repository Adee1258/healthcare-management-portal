import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { doctorAPI } from '../../services/api';
import { toast } from 'react-toastify';

export const fetchDoctors = createAsyncThunk('doctors/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const res = await doctorAPI.getAll(params);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch doctors');
  }
});

export const fetchDoctorById = createAsyncThunk('doctors/fetchById', async (id, { rejectWithValue }) => {
  try {
    const res = await doctorAPI.getById(id);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch doctor');
  }
});

export const fetchDoctorByUserId = createAsyncThunk('doctors/fetchByUserId', async (userId, { rejectWithValue }) => {
  try {
    const res = await doctorAPI.getByUserId(userId);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch doctor profile');
  }
});

export const fetchDoctorSlots = createAsyncThunk('doctors/fetchSlots', async ({ id, date }, { rejectWithValue }) => {
  try {
    const res = await doctorAPI.getSlots(id, date);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch slots');
  }
});

export const fetchSpecializations = createAsyncThunk('doctors/fetchSpecializations', async (_, { rejectWithValue }) => {
  try {
    const res = await doctorAPI.getSpecializations();
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed');
  }
});

export const updateDoctorProfile = createAsyncThunk('doctors/updateProfile', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await doctorAPI.update(id, data);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Update failed');
  }
});

export const fetchAllDoctorsAdmin = createAsyncThunk('doctors/fetchAllAdmin', async (params, { rejectWithValue }) => {
  try {
    const res = await doctorAPI.getAllAdmin(params);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed');
  }
});

export const updateDoctorApproval = createAsyncThunk('doctors/updateApproval', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await doctorAPI.updateApproval(id, data);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update approval');
  }
});

const doctorSlice = createSlice({
  name: 'doctors',
  initialState: {
    doctors: [],
    currentDoctor: null,
    myProfile: null,
    slots: null,
    specializations: [],
    adminDoctors: [],
    pagination: null,
    adminPagination: null,
    loading: false,
    slotsLoading: false,
    error: null,
  },
  reducers: {
    clearCurrentDoctor: (state) => { state.currentDoctor = null; state.slots = null; },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDoctors.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchDoctors.fulfilled, (state, action) => {
        state.loading = false;
        state.doctors = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchDoctors.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchDoctorById.pending, (state) => { state.loading = true; })
      .addCase(fetchDoctorById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentDoctor = action.payload;
      })
      .addCase(fetchDoctorById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchDoctorByUserId.fulfilled, (state, action) => {
        state.myProfile = action.payload;
      })
      .addCase(fetchDoctorSlots.pending, (state) => { state.slotsLoading = true; })
      .addCase(fetchDoctorSlots.fulfilled, (state, action) => {
        state.slotsLoading = false;
        state.slots = action.payload;
      })
      .addCase(fetchDoctorSlots.rejected, (state) => { state.slotsLoading = false; })
      .addCase(fetchSpecializations.fulfilled, (state, action) => {
        state.specializations = action.payload;
      })
      .addCase(updateDoctorProfile.pending, (state) => { state.loading = true; })
      .addCase(updateDoctorProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.myProfile = action.payload;
        toast.success('Profile updated successfully');
      })
      .addCase(updateDoctorProfile.rejected, (state, action) => {
        state.loading = false;
        toast.error(action.payload);
      })
      .addCase(fetchAllDoctorsAdmin.fulfilled, (state, action) => {
        state.adminDoctors = action.payload.data;
        state.adminPagination = action.payload.pagination;
      })
      .addCase(updateDoctorApproval.fulfilled, (state, action) => {
        const idx = state.adminDoctors.findIndex((d) => d._id === action.payload._id);
        if (idx !== -1) state.adminDoctors[idx] = action.payload;
        toast.success(`Doctor ${action.payload.approvalStatus}`);
      })
      .addCase(updateDoctorApproval.rejected, (state, action) => {
        toast.error(action.payload);
      });
  },
});

export const { clearCurrentDoctor, clearError } = doctorSlice.actions;
export default doctorSlice.reducer;
