import {createSlice} from '@reduxjs/toolkit';

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    isAuthenticated: false,
    loginFlowComplete: false,
  },
  reducers: {
    setIsAuthenticated: (state, action) => {
      state.confirm = action.payload;
    },
    setLoginFlowComplete: (state, action) => {
      state.loginFlowComplete = action.payload;
    },
    setUser: (state, action) => {
      const userObj = {...state.user, ...action.payload};
      state.user = userObj;
      state.isAuthenticated = true;
    },
    clearUser: state => {
      state.user = null;
      state.isAuthenticated = false;
      state.loginFlowComplete = false;
    },
  },
});

export const {setUser, clearUser, setIsAuthenticated, setLoginFlowComplete} =
  authSlice.actions;
export default authSlice.reducer;
