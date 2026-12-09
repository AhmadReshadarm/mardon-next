import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  getErrorMassage,
  handlePending,
  handleError,
  handleChangePending,
  handleChangeError,
} from '../../common/helpers';
import { openSuccessNotification } from 'common/helpers/openSuccessNotidication.helper';
import { DownloadRequestDTO, DownloadRequestResponse } from 'swagger/services';
import { SubscribesService } from 'swagger/services';
import { TDownloadRequests } from 'redux/types';

// ---------------- create lead (public) ----------------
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

// ---------------- fetch list (admin) ----------------
export const fetchDownloadRequests = createAsyncThunk<
  DownloadRequestResponse[],
  undefined,
  { rejectValue: string }
>(
  'downloadRequests/fetchDownloadRequests',
  async function (_, { rejectWithValue }): Promise<any> {
    try {
      const response = await SubscribesService.getDownloadRequests();
      // If generated client returns { rows, count } → unwrap rows.
      // If it returns an array directly → this line is a no-op.
      return Array.isArray(response) ? response : (response as any).rows ?? [];
    } catch (error: any) {
      return rejectWithValue(getErrorMassage(error.response?.status));
    }
  },
);

// // ---------------- delete (admin) ----------------
// export const deleteDownloadRequest = createAsyncThunk<
//   DownloadRequestResponse,
//   string,
//   { rejectValue: string }
// >(
//   'downloadRequests/deleteDownloadRequest',
//   async function (id, { rejectWithValue }): Promise<any> {
//     try {
//       return await SubscribesService.deleteDownloadRequest({ id });
//     } catch (error: any) {
//       return rejectWithValue(getErrorMassage(error.response?.status));
//     }
//   },
// );

// ---------------- state ----------------
const initialState: TDownloadRequests = {
  DownloadRequests: [],
  DownloadRequest: null,
  loading: false,
  saveLoading: false,
  DownloadRequestsLength: 0,
};

const downloadRequestsSlicer = createSlice({
  name: 'downloadRequests',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // fetchDownloadRequests
      .addCase(fetchDownloadRequests.pending, handlePending)
      .addCase(fetchDownloadRequests.fulfilled, (state, action) => {
        state.DownloadRequests = action.payload;
        state.DownloadRequestsLength = action.payload.length;
        state.loading = false;
      })
      .addCase(fetchDownloadRequests.rejected, handleError)

      // createDownloadRequest
      .addCase(createDownloadRequest.pending, handlePending)
      .addCase(createDownloadRequest.fulfilled, (state, action) => {
        state.DownloadRequest = action.payload;
        state.DownloadRequests = [action.payload, ...state.DownloadRequests];
        state.DownloadRequestsLength += 1;
        state.loading = false;
      })
      .addCase(createDownloadRequest.rejected, handleError);

    // deleteDownloadRequest
    //   .addCase(deleteDownloadRequest.pending, handleChangePending)
    //   .addCase(deleteDownloadRequest.fulfilled, (state, action) => {
    //     state.DownloadRequests = state.DownloadRequests.filter(
    //       (item) => item.id !== action.meta.arg,
    //     );
    //     state.DownloadRequestsLength -= 1;
    //     state.saveLoading = false;
    //     openSuccessNotification('Запрос удалён');
    //   })
    //   .addCase(deleteDownloadRequest.rejected, handleChangeError);
  },
});

export default downloadRequestsSlicer.reducer;
