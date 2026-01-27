import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  users: [],
  currentUser: null,
  isLoading: false,
  error: null,
  searchResults: [],
};

const userSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    fetchUserStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchUserSuccess: (state, action) => {
      state.isLoading = false;
      state.currentUser = action.payload;
    },
    fetchUserFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    updateUserStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    updateUserSuccess: (state, action) => {
      state.isLoading = false;
      state.currentUser = action.payload;
    },
    updateUserFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    searchUsersStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    searchUsersSuccess: (state, action) => {
      state.isLoading = false;
      state.searchResults = action.payload;
    },
    searchUsersFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    clearSearchResults: (state) => {
      state.searchResults = [];
    },
  },
});

export const {
  fetchUserStart,
  fetchUserSuccess,
  fetchUserFailure,
  updateUserStart,
  updateUserSuccess,
  updateUserFailure,
  searchUsersStart,
  searchUsersSuccess,
  searchUsersFailure,
  clearSearchResults,
} = userSlice.actions;

export default userSlice.reducer;
