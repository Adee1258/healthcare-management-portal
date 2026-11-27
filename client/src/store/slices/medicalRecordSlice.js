import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { medicalRecordAPI } from '../../services/api';
import { toast } from 'react-toastify';

export const fetchMedicalRecords = createAsyncThunk('records/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const res = await medicalRecordAPI.getAll(params);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed');
  }
});

export const fetchRecordById = createAsyncThunk('records/fetchById', async (id, { rejectWithValue }) => {
  try {
    const res = await medicalRecordAPI.getById(id);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed');
  }
});

export const createMedicalRecord = createAsyncThunk('records/create', async (data, { rejectWithValue }) => {
  try {
    const res = await medicalRecordAPI.create(data);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create record');
  }
});

export const updateMedicalRecord = createAsyncThunk('records/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await medicalRecordAPI.update(id, data);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Update failed');
  }
});

export const deleteMedicalRecord = createAsyncThunk('records/delete', async (id, { rejectWithValue }) => {
  try {
    await medicalRecordAPI.delete(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Delete failed');
  }
});

export const fetchPatientRecords = createAsyncThunk('records/fetchPatient', async (patientId, { rejectWithValue }) => {
  try {
    const res = await medicalRecordAPI.getByPatient(patientId);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed');
  }
});

const medicalRecordSlice = createSlice({
  name: 'medicalRecords',
  initialState: {
    records: [],
    currentRecord: null,
    patientRecords: [],
    pagination: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearCurrentRecord: (state) => { state.currentRecord = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMedicalRecords.pending, (state) => { state.loading = true; })
      .addCase(fetchMedicalRecords.fulfilled, (state, action) => {
        state.loading = false;
        state.records = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchMedicalRecords.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchRecordById.fulfilled, (state, action) => {
        state.currentRecord = action.payload;
      })
      .addCase(createMedicalRecord.fulfilled, (state, action) => {
        state.records.unshift(action.payload);
        toast.success('Medical record created');
      })
      .addCase(createMedicalRecord.rejected, (state, action) => {
        toast.error(action.payload);
      })
      .addCase(updateMedicalRecord.fulfilled, (state, action) => {
        const idx = state.records.findIndex((r) => r._id === action.payload._id);
        if (idx !== -1) state.records[idx] = action.payload;
        state.currentRecord = action.payload;
        toast.success('Record updated');
      })
      .addCase(updateMedicalRecord.rejected, (state, action) => {
        toast.error(action.payload);
      })
      .addCase(deleteMedicalRecord.fulfilled, (state, action) => {
        state.records = state.records.filter((r) => r._id !== action.payload);
        state.patientRecords = state.patientRecords.filter((r) => r._id !== action.payload);
        toast.success('Record deleted');
      })
      .addCase(deleteMedicalRecord.rejected, (state, action) => {
        toast.error(action.payload);
      })
      .addCase(fetchPatientRecords.fulfilled, (state, action) => {
        state.patientRecords = action.payload;
      });
  },
});

export const { clearCurrentRecord } = medicalRecordSlice.actions;
export default medicalRecordSlice.reducer;
