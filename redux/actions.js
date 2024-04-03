import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { setAllSignedUpUsers } from './slices/allSignedUpUsers';

export function reload() {
    return ((dispatch) => {

        dispatch(fetchAllSignedUpUsers());

    })
}

// export function fetchAllSignedUpUsers() {
//     return ((dispatch) => {
//         console.log('fetchUsersData');


//         firestore().collection("allUsers")
//             // .where('itemType', '==', 'Shop')
//             .get()
//             .then((snapshot) => {

//                 const allSignedUpUsers = snapshot.docs.map(doc => {
//                     const data = doc.data();
//                     const id = doc.id;
//                     return { id, ...data }
//                 })
//                 console.log('allSignedUpUsers: ', allSignedUpUsers);
//                 dispatch(setAllSignedUpUsers(allSignedUpUsers))
//             })
//     })


// }
