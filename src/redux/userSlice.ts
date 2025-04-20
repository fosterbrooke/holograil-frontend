import { createSlice } from '@reduxjs/toolkit';
import { UserResponse } from '../types/User';
import { HeaderItem } from '../types/HeaderItem';
import { accountHeaderItems } from '../types/HeaderItem';

interface UserState {
  user: UserResponse | null;
  token: string | null;
  loading: boolean; // Add loading state
  selectedItem: string | null;
  selectedAccountsItem: string | null;
  selectedSettingsSubItem: string | null;
  headerVisible: boolean;
  accountHeaderItems: HeaderItem[];
}

const initialState: UserState = {
  user: null,
  token: null,
  loading: true, // Start in loading state
  selectedItem: null,
  selectedAccountsItem: null,
  selectedSettingsSubItem: null,
  headerVisible: true,
  accountHeaderItems: accountHeaderItems.filter(item => item.name !== 'Resources'),
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.loading = false;

      localStorage.setItem("user", JSON.stringify(action.payload));
    },
    clearUser: (state) => {
      state.user = null;
      state.token = null;
      state.loading = false;
    },
    setSelectedItem: (state, action) => {
      state.selectedItem = action.payload;
    },
    setSelectedAccountsItem: (state, action) => {
      state.selectedAccountsItem = action.payload;
    },
    setSelectedSettingsSubItem: (state, action) => {
      state.selectedSettingsSubItem = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    showHeader: (state) => {
      state.headerVisible = true;
    },
    hideHeader: (state) => {
      state.headerVisible = false;
    },
    setResourceTabActive: (state) => {
      state.accountHeaderItems = accountHeaderItems;
    },
    setResourceTabDisable: (state) => {
      state.accountHeaderItems = accountHeaderItems.filter(item => item.name !== 'Resources');
    }
  },
});

export const {
  setUser,
  clearUser,
  setSelectedItem,
  setSelectedAccountsItem,
  setSelectedSettingsSubItem,
  setLoading,
  showHeader,
  hideHeader,
  setResourceTabActive,
  setResourceTabDisable,
} = userSlice.actions;

export default userSlice.reducer;
