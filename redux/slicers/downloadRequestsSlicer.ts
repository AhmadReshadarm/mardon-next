import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  getErrorMassage,
  handlePending,
  handleError,
} from '../../common/helpers';
import { openSuccessNotification } from 'common/helpers/openSuccessNotidication.helper';
import {
  DownloadCallDTO,
  DownloadRequestDTO,
  DownloadRequestResponse,
  DownloadRequestsResponse,
  SubscribesService,
} from 'swagger/services';
import { TDownloadRequests } from 'redux/types';
export type DownloadCallItem = NonNullable<
  DownloadRequestResponse['calls']
>[number];
// ---------------------------------------------------------------------------
// PUBLIC — save a download lead (existing)
// ---------------------------------------------------------------------------
export const createDownloadRequest = createAsyncThunk<
  DownloadRequestResponse,
  DownloadRequestDTO,
  { rejectValue: string }
>(
  'downloadRequests/createDownloadRequest',
  async function (payload, { rejectWithValue }): Promise<any> {
    try {
      return await SubscribesService.createDownloadRequest({
        body: { ...payload },
      });
    } catch (error: any) {
      return rejectWithValue(getErrorMassage(error.response?.status));
    }
  },
);

// ---------------------------------------------------------------------------
// ADMIN — fetch list with calls
// ---------------------------------------------------------------------------
export const fetchDownloadRequests = createAsyncThunk<
  DownloadRequestsResponse,
  | { sortBy?: string; orderBy?: string; offset?: string; limit?: string }
  | undefined,
  { rejectValue: string }
>(
  'downloadRequests/fetchDownloadRequests',
  async function (payload, { rejectWithValue }) {
    try {
      return await SubscribesService.getDownloadRequests({
        sortBy: payload?.sortBy ?? 'createdAt',
        orderBy: payload?.orderBy ?? 'DESC',
        offset: payload?.offset ?? '0',
        limit: payload?.limit ?? '500',
      });
    } catch (error: any) {
      return rejectWithValue(getErrorMassage(error.response?.status));
    }
  },
);

// ---------------------------------------------------------------------------
// ADMIN — call records
// ---------------------------------------------------------------------------
export const createDownloadCall = createAsyncThunk<
  { requestId: string; call: DownloadCallItem },
  { requestId: string; body: DownloadCallDTO },
  { rejectValue: string }
>(
  'downloadRequests/createDownloadCall',
  async function ({ requestId, body }, { rejectWithValue }) {
    try {
      const call = await SubscribesService.createDownloadCall({
        requestId,
        body,
      });
      return { requestId, call };
    } catch (error: any) {
      return rejectWithValue(getErrorMassage(error.response?.status));
    }
  },
);

export const updateDownloadCall = createAsyncThunk<
  { requestId: string; call: DownloadCallItem },
  { requestId: string; callId: string; body: DownloadCallDTO },
  { rejectValue: string }
>(
  'downloadRequests/updateDownloadCall',
  async function ({ requestId, callId, body }, { rejectWithValue }) {
    try {
      const call = await SubscribesService.updateDownloadCall({
        callId,
        body,
      });
      return { requestId, call };
    } catch (error: any) {
      return rejectWithValue(getErrorMassage(error.response?.status));
    }
  },
);

export const deleteDownloadCall = createAsyncThunk<
  { requestId: string; callId: string },
  { requestId: string; callId: string },
  { rejectValue: string }
>(
  'downloadRequests/deleteDownloadCall',
  async function ({ requestId, callId }, { rejectWithValue }) {
    try {
      await SubscribesService.deleteDownloadCall({ callId });
      return { requestId, callId };
    } catch (error: any) {
      return rejectWithValue(getErrorMassage(error.response?.status));
    }
  },
);

// ---------------------------------------------------------------------------
// Initial state
// ---------------------------------------------------------------------------
const initialState: TDownloadRequests = {
  DownloadRequest: null,
  loading: false,
  DownloadRequests: [],
  length: 0,
  listLoading: false,
  callSaving: false,
};

// ---------------------------------------------------------------------------
// Slice
// ---------------------------------------------------------------------------
const downloadRequestsSlicer = createSlice({
  name: 'downloadRequests',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // ---- createDownloadRequest (public) ----
      .addCase(createDownloadRequest.pending, handlePending)
      .addCase(createDownloadRequest.fulfilled, (state, action) => {
        state.DownloadRequest = action.payload;
        state.loading = false;
      })
      .addCase(createDownloadRequest.rejected, handleError)

      // ---- fetchDownloadRequests (admin) ----
      .addCase(fetchDownloadRequests.pending, (state) => {
        state.listLoading = true;
      })
      .addCase(fetchDownloadRequests.fulfilled, (state, action) => {
        state.DownloadRequests = action.payload.rows ?? [];
        state.length = action.payload.count ?? action.payload.rows?.length ?? 0;
        state.listLoading = false;
      })
      .addCase(fetchDownloadRequests.rejected, (state, action) => {
        state.listLoading = false;
        handleError(state, action);
      })

      // ---- createDownloadCall ----
      .addCase(createDownloadCall.pending, (state) => {
        state.callSaving = true;
      })
      .addCase(createDownloadCall.fulfilled, (state, action) => {
        state.callSaving = false;
        const { requestId, call } = action.payload;
        const req = state.DownloadRequests.find((r) => r.id === requestId);
        if (req) {
          req.calls = [...(req.calls ?? []), call];
        }
        openSuccessNotification('Звонок добавлен');
      })
      .addCase(createDownloadCall.rejected, (state, action) => {
        state.callSaving = false;
        handleError(state, action);
      })

      // ---- updateDownloadCall ----
      .addCase(updateDownloadCall.pending, (state) => {
        state.callSaving = true;
      })
      .addCase(updateDownloadCall.fulfilled, (state, action) => {
        state.callSaving = false;
        const { requestId, call } = action.payload;
        const req = state.DownloadRequests.find((r) => r.id === requestId);
        if (req?.calls) {
          req.calls = req.calls.map((c) => (c.id === call.id ? call : c));
        }
        openSuccessNotification('Звонок обновлён');
      })
      .addCase(updateDownloadCall.rejected, (state, action) => {
        state.callSaving = false;
        handleError(state, action);
      })

      // ---- deleteDownloadCall ----
      .addCase(deleteDownloadCall.pending, (state) => {
        state.callSaving = true;
      })
      .addCase(deleteDownloadCall.fulfilled, (state, action) => {
        state.callSaving = false;
        const { requestId, callId } = action.payload;
        const req = state.DownloadRequests.find((r) => r.id === requestId);
        if (req?.calls) {
          req.calls = req.calls.filter((c) => c.id !== callId);
        }
        openSuccessNotification('Звонок удалён');
      })
      .addCase(deleteDownloadCall.rejected, (state, action) => {
        state.callSaving = false;
        handleError(state, action);
      });
  },
});

export default downloadRequestsSlicer.reducer;
