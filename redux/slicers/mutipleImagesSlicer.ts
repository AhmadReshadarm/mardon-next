import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { axiosInstance } from 'common/axios.instance';
import { openSuccessNotification } from 'common/helpers/openSuccessNotidication.helper';
import { PayloadCreateImage, TMultipleImageState } from 'redux/types';

import {
  getErrorMassage,
  handleError,
  handlePending,
  openErrorNotification,
} from '../../common/helpers';

export const createImage = createAsyncThunk<any, any, { rejectValue: string }>(
  'multipleImages/createImage1',
  async function (
    payload: PayloadCreateImage,
    { rejectWithValue },
  ): Promise<any> {
    try {
      const formData = new FormData();

      formData.append('files', payload.file as any);
      const resp = await axiosInstance.post(
        '/images',
        formData,
        payload.config,
      );
      return { file: resp.data[0], index: payload.index };
    } catch (error: any) {
      return rejectWithValue(getErrorMassage(error.response.status));
    }
  },
);

const initialState: TMultipleImageState = {
  imagesMap: {},
  loading: false,
};

const multipleImagesSlicer = createSlice({
  name: 'multipleImages',
  initialState,
  reducers: {
    // setDefaultImageList(state, action) {
    //   if (!state.imagesMap[action.payload.index]) {
    //     state.imagesMap[action.payload.index] = [];
    //   }

    //   const imagesList = [...state.imagesMap[action.payload.index]];
    //   imagesList.push(action.payload.file);
    //   state.imagesMap[action.payload.index] = imagesList;
    // },

    setDefaultImageList(state, action) {
      const { index, file } = action.payload;

      if (!state.imagesMap[index]) {
        state.imagesMap[index] = [];
      }

      const normalizedFile = {
        uid: file.uid ?? file.name,
        name: file.name,
        url: file.url,
      };

      const alreadyExists = state.imagesMap[index].some(
        (img: any) => img.uid === normalizedFile.uid,
      );

      if (alreadyExists) {
        openErrorNotification('Это изображение уже добавлено');
        return;
      }

      state.imagesMap[index].push(normalizedFile);
    },

    removeImageFromList(state, action) {
      const imageList = state.imagesMap[action.payload.index];
      state.imagesMap[action.payload.index] = imageList.filter(
        (item: any) => item.name !== action.payload.name,
      );
    },
    clearImageList(state) {
      state.imagesMap = initialState.imagesMap;
    },
    clearImageListForVariant(state, action) {
      delete state.imagesMap[action.payload];
    },
    reorderImageList: (
      state,
      action: PayloadAction<{ index: number; from: number; to: number }>,
    ) => {
      const { index, from, to } = action.payload;
      const list = state.imagesMap[index];
      if (!list) return;
      if (
        from < 0 ||
        to < 0 ||
        from >= list.length ||
        to >= list.length ||
        from === to
      ) {
        return;
      }
      const [moved] = list.splice(from, 1);
      list.splice(to, 0, moved);
    },
  },
  extraReducers: (builder) => {
    builder
      //createImage
      .addCase(createImage.pending, handlePending)
      .addCase(createImage.fulfilled, (state, action) => {
        const file = state.imagesMap[action.payload.index]?.find(
          (item: any) => item.name === action.meta.arg.file.name,
        ) as any;
        if (file) {
          file.url = `/api/images/${action.payload.file}`;
          file.name = action.payload.file;
        }
        openSuccessNotification('Изображение успешно загружено');
      })
      .addCase(createImage.rejected, handleError);
  },
});

export const {
  setDefaultImageList,
  removeImageFromList,
  clearImageList,
  clearImageListForVariant,
  reorderImageList,
} = multipleImagesSlicer.actions;

export default multipleImagesSlicer.reducer;
