import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Notification } from "../types/Notification";

interface NotificationState {
  notifications: Notification[];
}

const initialState: NotificationState = {
  notifications: [],
};

const notificationSlice = createSlice({
  name: "notification",
  initialState,
  reducers: {
    setNotifications(state, action: PayloadAction<Notification[]>) {
      state.notifications = action.payload;
    },
    markAsRead(state, action: PayloadAction<string>) {
      const index = state.notifications.findIndex((n) => n._id === action.payload);
      if (index !== -1) state.notifications[index].is_read = true;
    },
    markAsDone(state, action: PayloadAction<string>) {
      const index = state.notifications.findIndex((n) => n._id === action.payload);
      if (index !== -1) state.notifications[index].is_done = true;
    },
  },
});

export const {
  setNotifications,
  markAsRead,
  markAsDone,
} = notificationSlice.actions;

export const selectUnreadCount = (state: { notification: NotificationState }) =>
  state.notification.notifications.filter((n) => !n.is_read).length;

export default notificationSlice.reducer;
