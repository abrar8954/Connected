import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import firestore from '@react-native-firebase/firestore';

// export const fetchAllSignedUpUsers = createAsyncThunk(
//     'allSignedUpUsers/fetchAllSignedUpUsers',
//     async () => {
//         firestore().collection("allUsers")
//             // .where('itemType', '==', 'Shop')
//             .get()
//             .then((snapshot) => {

//                 const allSignedUpUsers = snapshot.docs.map(doc => {
//                     const data = doc.data();
//                     const id = doc.id;
//                     return { id, ...data }
//                 })
//                 console.log('allSignedUpUsers----: ', allSignedUpUsers);

//                 return allSignedUpUsers;
//             })

//     }
// );

const allSignedUpUsersSlice = createSlice({
    name: 'allSignedUpUsers',
    initialState: {
        userNo: [],
    },
    // reducers: {
    //     setAllSignedUpUsers: (state, action) => {
    //         state.userNo = action.payload;
    //     },
    // },
    reducers: {
        // standard reducer logic, with auto-generated action types per reducer
    },
    // extraReducers: (builder) => {
    //     // Add reducers for additional action types here, and handle loading state as needed
    //     builder.addCase(fetchAllSignedUpUsers.fulfilled, (state, action) => {
    //         // Add user to the state array
    //         console.log(state, '----------');
    //         state.userNo.push(action.payload)
    //     })
    // },
});

// export const { setAllSignedUpUsers } =
//     allSignedUpUsersSlice.actions;
export default allSignedUpUsersSlice.reducer;
