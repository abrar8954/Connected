import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import moment from 'moment';

export async function fetchAllSignedUpUsers() {
    console.log('fetchUsersData');
    // firestore().collection("allUsers")
    //     // .where('itemType', '==', 'Shop')
    //     .get()
    //     .then((snapshot) => {

    //         const allSignedUpUsers = snapshot.docs.map(doc => {
    //             const data = doc.data();
    //             const id = doc.id;
    //             return { id, ...data }
    //         })
    //         console.log('allSignedUpUsers-----: ', allSignedUpUsers);
    //         return allSignedUpUsers;
    //     })

    try {
        const snapshot = await firestore().collection("allUsers").get();
        const allSignedUpUsers = snapshot.docs.map(doc => {
            const data = doc.data();
            const id = doc.id;
            return { id, ...data };
        });
        console.log('allSignedUpUsers-----: ', allSignedUpUsers);
        return allSignedUpUsers;
    } catch (error) {
        console.error('Error fetching signed up users:', error);
        throw error;
    }

}

export async function fetchFriends() {
    console.log('fetchFriends');

    try {
        const snapshot = await firestore().collection("friends").doc(auth().currentUser.phoneNumber).collection("friends").get();

        const friends = snapshot.docs.map(doc => {
            const data = doc.data();
            const id = doc.id;
            return { id, ...data };
        });
        console.log('friends-----: ', friends);
        return friends;
    } catch (error) {
        console.error('Error fetching signed up users:', error);
        throw error;
    }

}

export async function fetchCallerId() {

    try {
        // const snapshot = await firestore().collection("videoCalls").get();
        const snapshot = firestore().collection("videoCalls");
        const updatedItems = [];
        const sub = snapshot.onSnapshot(snapshot => {

            snapshot.forEach((doc) => {
                updatedItems.push(doc.data().callerId)
            });

        });
        console.log(updatedItems, '------------------------------updatedItems-------------------------');
        return updatedItems;
    } catch (error) {
        console.error('Error fetching caller id:', error);
        throw error;
    }

}

export async function fetchStatusSeenUnSeen() {
    console.log('fetchStatusUnSeen');

    try {
        //v1 just uncomment
        // const snapshot = await firestore().collection("status").doc(auth()?.currentUser?.phoneNumber).collection('status').where('seen', '==', false).get();

        //v2 just comment
        // const snapshot = await firestore().collection("status").where('seen', '==', false).get();
        const snapshot = await firestore().collection("status").get();


        const status = snapshot.docs.map(doc => {
            const data = doc.data();
            const id = doc.id;
            return { id, ...data };
        });
        console.log('statusUnSeen-----: ', status);

        return status;
    } catch (error) {
        console.error('Error fetching signed up users:', error);
        throw error;
    }

}

export async function fetchStatusUnSeen() {
    console.log('fetchStatusUnSeen');

    try {
        //v1 just uncomment
        // const snapshot = await firestore().collection("status").doc(auth()?.currentUser?.phoneNumber).collection('status').where('seen', '==', false).get();

        //v2 just comment
        // const snapshot = await firestore().collection("status").where('seen', '==', false).get();
        const snapshot = await firestore().collection("status").get();


        const status = snapshot.docs.map(doc => {
            const data = doc.data();
            const id = doc.id;
            return { id, ...data };
        });
        console.log('statusUnSeen-----: ', status);

        return status;
    } catch (error) {
        console.error('Error fetching signed up users:', error);
        throw error;
    }

}

export async function fetchStatusSeen() {
    console.log('fetchStatusSeen');

    try {
        //v1 just uncomment
        // const snapshot = await firestore().collection("status").doc(auth()?.currentUser?.phoneNumber).collection('status').where('seen', '==', true).get();

        //v2 just comment
        const snapshot = await firestore().collection("status").where('seen', '==', true).get();

        const status = snapshot.docs.map(doc => {
            const data = doc.data();
            const id = doc.id;
            return { id, ...data };
        });
        console.log('statusSeen-----: ', status);
        return status;
    } catch (error) {
        console.error('Error fetching signed up users:', error);
        throw error;
    }

}

export async function fetchMyStatus() {
    console.log('fetchMyStatus');

    try {
        //v1
        // const snapshot = await firestore().collection("myStatus").doc(auth()?.currentUser?.phoneNumber).collection("myStatus").get();
        const snapshot = await firestore().collection("status").where('phoneNumber', '==', auth()?.currentUser?.phoneNumber).get();

        const myStatus = snapshot.docs.map(doc => {
            const data = doc.data();
            const id = doc.id;
            return { id, ...data };
        });
        console.log('myStatus-----: ', myStatus);
        return myStatus;
    } catch (error) {
        console.error('Error fetching signed up users:', error);
        throw error;
    }

}


export const findTimestampMoreThan24 = async (timestamp) => {
    // Current time in milliseconds
    const currentTime = Date.now();

    // Time difference in hours
    const timeDifferenceInHours = (currentTime - timestamp) / (1000 * 60 * 60);

    console.log('timeDifferenceInHours:', timeDifferenceInHours);

    return timeDifferenceInHours;
};

export const removeStatusDataBasedOnTime = async (ref, id) => {
    try {
        ref.doc(id).delete();
    } catch (e) {
        // remove error
    }

    console.log('removeStatusDataBasedOnTime done.')
}

export const removeAllStatusDataMoreThan24 = async () => {

    try {
        //v1
        // const snapshot = await firestore().collection("status").doc(auth()?.currentUser?.phoneNumber).collection('status').get();
        const snapshot = await firestore().collection("status").get();

        snapshot.docs.map(async doc => {
            const data = doc.data();
            const id = doc.id;
            let tempTime24 = await findTimestampMoreThan24(data.timestamp);
            console.log('tempTime24: ---------->', tempTime24);

            if (tempTime24 > 24) {
                //v1
                // removeStatusDataBasedOnTime(firestore().collection("status").doc(auth()?.currentUser?.phoneNumber).collection('status'), id);
                removeStatusDataBasedOnTime(firestore().collection("status"), id);
                console.log('removeAllStatusDataMoreThan24 done.')
            }

        });


    } catch (e) {
        // remove error
    }


}

export const statusView = (statusSeen) => {
    // Ensure that statusSeen is an array
    if (Array.isArray(statusSeen)) {
        // Use reduce to count the number of true values
        const trueCount = statusSeen.reduce((count, statusObj) => {
            // Check if the statusObj has a true value
            const hasTrueValue = Object.values(statusObj)[0] === true;

            // Increment count if true value is found
            return count + (hasTrueValue ? 1 : 0);
        }, 0);

        return trueCount;
    }
};



// navigation
// import { useNavigation } from '@react-navigation/native';

// export const navigation = () => {
//     const navigationa = '';

//     return navigationa = useNavigation();
// }


