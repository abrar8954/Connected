// reducers.js
import {combineReducers} from 'redux';
import authReducer from './slices/auth';
import allSignedUpUsersReducer from './slices/allSignedUpUsers';

const rootReducer = combineReducers({
  auth: authReducer,
  allSignedUpUsers: allSignedUpUsersReducer
  // other reducers...
});

export default rootReducer;
