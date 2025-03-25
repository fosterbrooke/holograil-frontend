import { NavigateFunction } from 'react-router-dom';
import { setCartItems } from '../redux/cartSlice';
import { AppDispatch } from '../redux/store';
import {
  setSelectedAccountsItem,
  setSelectedItem,
  setSelectedSettingsSubItem,
  setUser,
} from '../redux/userSlice';

export const initializeLocalStorage = (dispatch: AppDispatch, navigate: NavigateFunction) => {
  try {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      dispatch(setUser(JSON.parse(storedUser)));
      navigate('/accounts/overview');
    }
  } catch (error) {
    console.error(error);
    localStorage.removeItem("user");
    navigate('/login');
  }

  const storedSelectedItem = localStorage.getItem('selectedItem');
  if (storedSelectedItem) {
    dispatch(setSelectedItem(storedSelectedItem));
  }

  const storedSelectedAccountsItem = localStorage.getItem(
    'selectedAccountsItem'
  );
  if (storedSelectedAccountsItem) {
    dispatch(setSelectedAccountsItem(storedSelectedAccountsItem));
  }

  const storedSelectedSettingsSubItem = localStorage.getItem(
    'selectedSettingsSubItem'
  );
  if (storedSelectedSettingsSubItem) {
    dispatch(setSelectedSettingsSubItem(storedSelectedSettingsSubItem));
  }

  const cart_items = localStorage.getItem('cart_items');
  if (cart_items) {
    try {
      // Parse the JSON string into a JavaScript array
      const parsedCartItems = JSON.parse(cart_items);
      if (Array.isArray(parsedCartItems)) {
        dispatch(setCartItems(parsedCartItems));
      } else {
        console.error('Invalid cart items format in localStorage.');
      }
    } catch (error) {
      console.error('Failed to parse cart items from localStorage:', error);
    }
  }
};
